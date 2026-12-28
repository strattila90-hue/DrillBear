package hu.strattila90.corequest;

import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;

import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;

/**
 * Az app (APK) önálló frissítése a GitHub-kiadásból. Csak https-ről tölt.
 * - install: letöltés, majd az Android telepítője; a felhasználó hagyja jóvá.
 * - fetch + commit (Android 12-től): letöltés a háttérben, majd csendes telepítés, amikor az app a háttérben van.
 *   Ha a rendszer mégis jóváhagyást kérne, a csendes telepítés elmarad, és a játék kérdez rá (install).
 * A letöltés szakadás után onnan folytatódik, ahol abbamaradt; a kész fájl SHA-256 összegét ellenőrzi, ha a játék megadta.
 * Ha az „ismeretlen forrásból telepítés” nincs engedélyezve az appnak, az install a beállítás oldalát nyitja meg.
 */
@CapacitorPlugin(name = "ApkUpdater")
public class ApkUpdater extends Plugin {
    private static final String FILE = "update.apk", TRIED = "tried", PART_KEY = "part";
    private static final int TRIES = 4; // egy letöltésen belül ennyiszer próbálja folytatni
    private static final long SPARE = 20L << 20; // ennyi szabad hely maradjon a letöltött fájl mellett
    private static final long HIDE_MS = 4000; // ennyit vár a háttérbe kerülés után: egy gyors visszalépés ne zárja be a játékot
    private final Object lock = new Object(); // egyszerre egy letöltés vagy telepítés dolgozik a fájllal
    private volatile boolean visible = true;

    @Override
    protected void handleOnStart() {
        visible = true;
    }

    @Override
    protected void handleOnStop() {
        visible = false;
    }

    private SharedPreferences prefs() {
        return getContext().getSharedPreferences("apkupdater", Context.MODE_PRIVATE);
    }

    private File apk() {
        return new File(getContext().getCacheDir(), FILE);
    }

    private static long code(PackageInfo p) {
        return Build.VERSION.SDK_INT >= 28 ? p.getLongVersionCode() : p.versionCode;
    }

    private long installed() throws Exception {
        return code(getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), 0));
    }

    /** A letöltött APK sorszáma; 0, ha nincs, sérült, vagy másik app. */
    private long ready() {
        File f = apk();
        if (!f.exists()) return 0;
        PackageInfo p = getContext().getPackageManager().getPackageArchiveInfo(f.getPath(), 0);
        return p != null && getContext().getPackageName().equals(p.packageName) ? code(p) : 0;
    }

    private boolean canInstall() {
        return Build.VERSION.SDK_INT < 26 || getContext().getPackageManager().canRequestPackageInstalls();
    }

    @PluginMethod
    public void info(PluginCall call) {
        try {
            PackageInfo pi = getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), 0);
            JSObject r = new JSObject();
            r.put("versionCode", code(pi));
            r.put("versionName", pi.versionName);
            r.put("canInstall", canInstall());
            r.put("silent", Build.VERSION.SDK_INT >= 31 && canInstall());
            r.put("free", getContext().getCacheDir().getUsableSpace()); // szabad hely (bájt)
            r.put("tried", prefs().getLong(TRIED, 0)); // ezt a sorszámot már megpróbálta csendben telepíteni
            call.resolve(r);
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }

    @PluginMethod
    public void install(PluginCall call) {
        final String url = call.getString("url");
        if (url == null || !url.startsWith("https://")) {
            call.reject("bad url");
            return;
        }
        if (!canInstall()) {
            Intent s = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getContext().getPackageName()));
            s.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(s);
            call.reject("permission", "PERMISSION");
            return;
        }
        new Thread(() -> {
            try {
                synchronized (lock) {
                    download(url, call.getString("sum", ""));
                }
                Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", apk());
                Intent i = new Intent(Intent.ACTION_VIEW);
                i.setDataAndType(uri, "application/vnd.android.package-archive");
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(i);
                call.resolve();
            } catch (Exception e) {
                call.reject(String.valueOf(e.getMessage()));
            }
        }).start();
    }

    /** Letöltés a háttérben; a haladást a „progress” esemény jelzi. Ha a kért (vagy újabb) sorszám már megvan, nem tölt újra. */
    @PluginMethod
    public void fetch(PluginCall call) {
        final String url = call.getString("url");
        final long want = call.getInt("code", 0);
        if (url == null || !url.startsWith("https://")) {
            call.reject("bad url");
            return;
        }
        new Thread(() -> {
            try {
                long c;
                synchronized (lock) {
                    c = ready();
                    if (c == 0 || c < want) {
                        download(url, call.getString("sum", ""));
                        c = ready();
                    }
                }
                if (c == 0 || c < want) throw new Exception("bad package");
                JSObject r = new JSObject();
                r.put("versionCode", c);
                call.resolve(r);
            } catch (Exception e) {
                call.reject(String.valueOf(e.getMessage()));
            }
        }).start();
    }

    /** Csendes telepítés, ha az app a háttérben marad. Sikernél a rendszer lezárja és lecseréli az appot; egyébként {ok:false, why}. */
    @PluginMethod
    public void commit(PluginCall call) {
        if (Build.VERSION.SDK_INT < 31 || !canInstall()) {
            no(call, "unsupported");
            return;
        }
        new Handler(Looper.getMainLooper()).postDelayed(() -> {
            if (visible) no(call, "visible");
            else new Thread(() -> silent(call)).start();
        }, HIDE_MS);
    }

    private static void no(PluginCall call, String why) {
        JSObject r = new JSObject();
        r.put("ok", false);
        r.put("why", why);
        call.resolve(r);
    }

    private void silent(PluginCall call) {
        if (Build.VERSION.SDK_INT < 31) {
            no(call, "unsupported");
            return;
        }
        final Context x = getContext();
        final PackageInstaller pi = x.getPackageManager().getPackageInstaller();
        int id = -1;
        BroadcastReceiver rc = null;
        try {
            synchronized (lock) {
                long c = ready();
                if (c <= installed()) {
                    no(call, "nothing");
                    return;
                }
                PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
                p.setAppPackageName(x.getPackageName());
                p.setSize(apk().length());
                p.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
                id = pi.createSession(p);
                final int sid = id;
                final String action = x.getPackageName() + ".APK_STATUS";
                rc = new BroadcastReceiver() {
                    @Override
                    public void onReceive(Context c, Intent i) {
                        if (i.getIntExtra(PackageInstaller.EXTRA_SESSION_ID, -1) != sid) return;
                        int st = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
                        if (st == PackageInstaller.STATUS_PENDING_USER_ACTION) drop(pi, sid);
                        unregister(this);
                        no(call, "status " + st);
                    }
                };
                try (PackageInstaller.Session s = pi.openSession(id)) {
                    try (InputStream in = new FileInputStream(apk()); OutputStream out = s.openWrite(FILE, 0, apk().length())) {
                        copy(in, out, 0, 0);
                        s.fsync(out);
                    }
                    if (visible) { // közben visszajött a játékos
                        s.abandon();
                        no(call, "visible");
                        return;
                    }
                    ContextCompat.registerReceiver(x, rc, new IntentFilter(action), ContextCompat.RECEIVER_NOT_EXPORTED);
                    prefs().edit().putLong(TRIED, c).commit();
                    // a rendszer írja bele az eredményt, ezért módosítható; csak ennek az appnak szól
                    PendingIntent done = PendingIntent.getBroadcast(x, sid, new Intent(action).setPackage(x.getPackageName()),
                        PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_MUTABLE);
                    s.commit(done.getIntentSender());
                }
            }
        } catch (Exception e) {
            if (id >= 0) drop(pi, id);
            if (rc != null) unregister(rc);
            no(call, String.valueOf(e.getMessage()));
        }
    }

    private static void drop(PackageInstaller pi, int id) {
        try {
            pi.abandonSession(id);
        } catch (Exception ignored) {
        }
    }

    private void unregister(BroadcastReceiver r) {
        try {
            getContext().unregisterReceiver(r);
        } catch (Exception ignored) {
        }
    }

    /** Az APK letöltése; csak teljes, ép fájl kerül a helyére. Szakadásnál folytatja; a félkész fájl a következő indításra is megmarad. */
    private void download(String url, String sum) throws Exception {
        File part = new File(getContext().getCacheDir(), FILE + ".part");
        String key = url + "#" + sum;
        if (!key.equals(prefs().getString(PART_KEY, ""))) { // másik kiadás félkész fájlja
            if (part.exists() && !part.delete()) throw new Exception("cannot store the file");
            prefs().edit().putString(PART_KEY, key).commit();
        }
        for (int n = 1; ; n++) {
            try {
                pull(url, part);
                break;
            } catch (IOException e) {
                if (n >= TRIES) throw e;
                Thread.sleep(2000L * n);
            }
        }
        if (!sum.isEmpty() && !sum.equalsIgnoreCase(sha256(part))) {
            part.delete();
            throw new Exception("bad checksum");
        }
        File f = apk();
        if (f.exists() && !f.delete() || !part.renameTo(f)) throw new Exception("cannot store the file");
    }

    /** Egy letöltési kísérlet a félkész fájl végétől. A hálózati hiba IOException: azt a hívó folytatja; a többi végleges. */
    private void pull(String url, File part) throws Exception {
        HttpURLConnection c = null;
        long from = part.exists() ? part.length() : 0;
        try {
            URL u = new URL(url);
            int code;
            for (int hop = 0; ; hop++) {
                c = (HttpURLConnection) u.openConnection();
                c.setInstanceFollowRedirects(false);
                c.setConnectTimeout(15000);
                c.setReadTimeout(30000);
                c.setRequestProperty("Accept-Encoding", "identity");
                if (from > 0) c.setRequestProperty("Range", "bytes=" + from + "-");
                code = c.getResponseCode();
                if (code >= 300 && code < 400 && hop < 6) {
                    URL next = new URL(u, c.getHeaderField("Location"));
                    c.disconnect();
                    if (!"https".equals(next.getProtocol())) throw new Exception("insecure redirect");
                    u = next;
                    continue;
                }
                break;
            }
            if (code == 416) { // a félkész fájl nem illik a kiszolgálón lévőhöz (vagy már teljes): elölről
                part.delete();
                throw new IOException("incomplete download");
            }
            if (code >= 500) throw new IOException("HTTP " + code);
            if (code != 200 && code != 206) throw new Exception("HTTP " + code);
            if (code == 200) from = 0; // a kiszolgáló nem folytat: a teljes fájl jön
            long len = c.getContentLengthLong(), total = len > 0 ? from + len : 0;
            if (len > 0 && part.getParentFile().getUsableSpace() < len + SPARE) throw new Exception("no space");
            try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(part, from > 0)) {
                copy(in, out, from, total);
            }
            if (total > 0 && part.length() != total) throw new IOException("incomplete download");
        } finally {
            if (c != null) c.disconnect();
        }
    }

    private static String sha256(File f) throws Exception {
        MessageDigest d = MessageDigest.getInstance("SHA-256");
        try (InputStream in = new FileInputStream(f)) {
            byte[] b = new byte[65536];
            int n;
            while ((n = in.read(b)) > 0) d.update(b, 0, n);
        }
        StringBuilder s = new StringBuilder();
        for (byte x : d.digest()) s.append(String.format("%02x", x & 0xff));
        return s.toString();
    }

    /** Másolás; ha total > 0, közben jelzi a haladást a játéknak (done: a már meglévő rész). */
    private void copy(InputStream in, OutputStream out, long done, long total) throws Exception {
        byte[] b = new byte[65536];
        long last = done;
        int n;
        while ((n = in.read(b)) > 0) {
            out.write(b, 0, n);
            done += n;
            if (total > 0 && done - last > total / 100) {
                last = done;
                JSObject p = new JSObject();
                p.put("p", (double) done / total);
                notifyListeners("progress", p);
            }
        }
    }
}
