package hu.strattila90.corequest;

import android.os.Bundle;
import android.view.WindowManager;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        Extras.register(this); // src/github: az app önálló frissítése; src/play: üres
        registerPlugin(ThermalProbe.class); // v7.20: akkumulátor-hő és hőállapot a naplóba (melegedés mérése)
        registerPlugin(Buzz.class); // v8.50: rezgés megnevezett céllal (játék), hogy az érintési rezgés kikapcsolása ne némítsa el
        super.onCreate(savedInstanceState);
        // fúrás közben ne aludjon el a kijelző (a WebView-ban nincs Wake Lock API)
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        // Vissza gomb: a játék egy szintet lép vissza (js/backnav.js); a főmenüből második nyomásra a háttérbe kerül
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (getBridge() == null || getBridge().getWebView() == null) {
                    moveTaskToBack(true);
                    return;
                }
                getBridge().getWebView().evaluateJavascript(
                    "(window.NAT&&NAT.sysBack)?NAT.sysBack():'exit'",
                    r -> { if ("\"exit\"".equals(r)) moveTaskToBack(true); });
            }
        });
    }
}
