package hu.strattila90.corequest;

import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.os.BatteryManager;
import android.os.Build;
import android.os.PowerManager;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * v7.20 H1 (docs/TERV_asvany_meleg_mentes.md 2.): a melegedés méréséhez az akkumulátor hőmérséklete (0,1 °C), töltöttsége,
 * töltés alatt van-e, és az Android hőállapota (PowerManager.getCurrentThermalStatus, Android 10+; régebbin -1).
 * Csak olvas: engedély nem kell (a ACTION_BATTERY_CHANGED tartós üzenet, regisztrált fogadó nélkül lekérdezve).
 * A játék (js/heat.js) percenként egyszer kéri; a napló (js/dlog.js) állapotképe írja ki.
 */
@CapacitorPlugin(name = "ThermalProbe")
public class ThermalProbe extends Plugin {

    @PluginMethod
    public void read(PluginCall call) {
        JSObject r = new JSObject();
        try {
            Context c = getContext();
            Intent b = c.registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
            int t = b != null ? b.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, Integer.MIN_VALUE) : Integer.MIN_VALUE;
            int lv = b != null ? b.getIntExtra(BatteryManager.EXTRA_LEVEL, -1) : -1;
            int sc = b != null ? b.getIntExtra(BatteryManager.EXTRA_SCALE, -1) : -1;
            int pl = b != null ? b.getIntExtra(BatteryManager.EXTRA_PLUGGED, 0) : 0;
            r.put("temp", t == Integer.MIN_VALUE ? -1000 : t / 10.0);
            r.put("level", lv >= 0 && sc > 0 ? Math.round(lv * 100f / sc) : -1);
            r.put("plugged", pl != 0);
            int st = -1;
            if (Build.VERSION.SDK_INT >= 29) {
                PowerManager pm = (PowerManager) c.getSystemService(Context.POWER_SERVICE);
                if (pm != null) st = pm.getCurrentThermalStatus();
            }
            r.put("status", st);
            call.resolve(r);
        } catch (Exception e) {
            call.reject("thermal: " + e.getMessage());
        }
    }
}
