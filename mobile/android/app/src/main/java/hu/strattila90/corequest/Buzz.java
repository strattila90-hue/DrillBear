package hu.strattila90.corequest;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.os.Build;
import android.os.PowerManager;
import android.os.VibrationAttributes;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;
import android.provider.Settings;
import android.view.HapticFeedbackConstants;
import android.view.View;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * v8.50: rezgés megnevezett céllal. A cél nélküli rövid rezgést az Android érintési visszajelzésnek veszi, és eldobja,
 * ha a telefonon az érintés rezgése ki van kapcsolva; a játék rezgése (média) ettől független.
 * play({ms, amp, way}): way 1 = játék (média), 2 = ébresztő módja (kímélő módban is szól), 3 = a rendszer saját érintésjelzése.
 * info(): csak olvas – mi tilthatja a rezgést; a játék a Beállítások próbájánál írja ki (js/appshell.js) és teszi a naplóba.
 */
@CapacitorPlugin(name = "Buzz")
public class Buzz extends Plugin {
    private static final int MAX_MS = 1000;
    private Vibrator vib;

    @Override
    @SuppressWarnings("deprecation")
    public void load() {
        Context c = getContext();
        if (Build.VERSION.SDK_INT >= 31) {
            VibratorManager m = (VibratorManager) c.getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
            vib = m != null ? m.getDefaultVibrator() : null;
        } else {
            vib = (Vibrator) c.getSystemService(Context.VIBRATOR_SERVICE);
        }
    }

    @PluginMethod
    public void play(PluginCall call) {
        int ms = Math.max(1, Math.min(MAX_MS, call.getInt("ms", 50)));
        int amp = Math.max(1, Math.min(255, call.getInt("amp", 255)));
        int way = call.getInt("way", 1);
        try {
            if (way == 3) touch(ms);
            else buzz(ms, amp, way == 2);
            call.resolve();
        } catch (Exception e) {
            call.reject("buzz: " + e.getMessage());
        }
    }

    @SuppressWarnings("deprecation")
    private void buzz(int ms, int amp, boolean alarm) {
        if (vib == null || !vib.hasVibrator()) throw new IllegalStateException("no vibrator");
        if (Build.VERSION.SDK_INT < 26) {
            vib.vibrate(ms);
            return;
        }
        VibrationEffect e = VibrationEffect.createOneShot(ms, vib.hasAmplitudeControl() ? amp : VibrationEffect.DEFAULT_AMPLITUDE);
        if (Build.VERSION.SDK_INT >= 33) {
            vib.vibrate(e, VibrationAttributes.createForUsage(alarm ? VibrationAttributes.USAGE_ALARM : VibrationAttributes.USAGE_MEDIA));
        } else {
            vib.vibrate(e, new AudioAttributes.Builder()
                .setUsage(alarm ? AudioAttributes.USAGE_ALARM : AudioAttributes.USAGE_GAME)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
        }
    }

    private void touch(int ms) {
        final View v = getBridge().getWebView();
        final int k = ms >= 50 ? HapticFeedbackConstants.LONG_PRESS : HapticFeedbackConstants.VIRTUAL_KEY;
        v.post(() -> {
            v.setHapticFeedbackEnabled(true);
            v.performHapticFeedback(k);
        });
    }

    private int sys(String key) {
        try {
            return Settings.System.getInt(getContext().getContentResolver(), key, -1);
        } catch (Exception e) {
            return -1;
        }
    }

    @PluginMethod
    public void info(PluginCall call) {
        JSObject r = new JSObject();
        try {
            Context c = getContext();
            PowerManager pm = (PowerManager) c.getSystemService(Context.POWER_SERVICE);
            AudioManager am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
            r.put("has", vib != null && vib.hasVibrator());
            r.put("amp", Build.VERSION.SDK_INT >= 26 && vib != null && vib.hasAmplitudeControl());
            r.put("save", pm != null && pm.isPowerSaveMode());
            r.put("ring", am != null ? am.getRingerMode() : -1); // 0 néma, 1 rezgő, 2 hangos
            r.put("touch", sys(Settings.System.HAPTIC_FEEDBACK_ENABLED));
            r.put("on", sys("vibrate_on")); // a rezgés főkapcsolója (Android 13+); -1: nem olvasható
            r.put("api", Build.VERSION.SDK_INT);
            call.resolve(r);
        } catch (Exception e) {
            call.reject("buzz: " + e.getMessage());
        }
    }
}
