package hu.strattila90.corequest;

import android.os.Bundle;
import android.view.WindowManager;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        Extras.register(this); // src/github: az app önálló frissítése; src/play: üres
        registerPlugin(ThermalProbe.class); // v7.20: akkumulátor-hő és hőállapot a naplóba (melegedés mérése)
        super.onCreate(savedInstanceState);
        // fúrás közben ne aludjon el a kijelző (a WebView-ban nincs Wake Lock API)
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }
}
