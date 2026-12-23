package hu.strattila90.corequest;

import com.getcapacitor.BridgeActivity;

/** A GitHubról letölthető app többlete: az app (APK) önálló frissítése. */
final class Extras {
    private Extras() {}

    static void register(BridgeActivity a) {
        a.registerPlugin(ApkUpdater.class);
    }
}
