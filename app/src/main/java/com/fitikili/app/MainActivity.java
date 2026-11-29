package com.fitikili.app;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class MainActivity extends Activity {
    private WebView web;
    private ValueCallback<Uri[]> fileCallback;
    private static final int PICK_FILE = 41, PERM_STEPS = 78;
    private SensorEventListener stepListener;
    private long lastStepPush = 0;

    private boolean stepPermission() {
        return Build.VERSION.SDK_INT < 29 || checkSelfPermission("android.permission.ACTIVITY_RECOGNITION") == android.content.pm.PackageManager.PERMISSION_GRANTED;
    }

    private void pushSteps() {
        if (web == null) return;
        web.evaluateJavascript("window.__steps&&window.__steps(" + StepTracker.json(this) + ")", null);
    }

    /** Uygulama açıkken adım sensörünü dinler; kapalıyken sensör saymaya devam eder, açılınca toplam okunur. */
    private void startSteps() {
        try {
            if (stepListener != null || !StepTracker.enabled(this) || !stepPermission()) return;
            SensorManager sm = (SensorManager) getSystemService(Context.SENSOR_SERVICE);
            Sensor s = sm == null ? null : sm.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
            if (s == null) return;
            stepListener = new SensorEventListener() {
                public void onSensorChanged(SensorEvent e) {
                    StepTracker.update(MainActivity.this, (long) e.values[0]);
                    long now = System.currentTimeMillis();
                    if (now - lastStepPush > 4000) { lastStepPush = now; pushSteps(); }
                }
                public void onAccuracyChanged(Sensor sensor, int a) { }
            };
            sm.registerListener(stepListener, s, SensorManager.SENSOR_DELAY_NORMAL);
        } catch (Exception e) { }
    }

    private void stopSteps() {
        try {
            if (stepListener == null) return;
            ((SensorManager) getSystemService(Context.SENSOR_SERVICE)).unregisterListener(stepListener);
            stepListener = null;
        } catch (Exception e) { }
    }

    @Override
    protected void onResume() {
        super.onResume();
        lastStepPush = 0;
        startSteps();
    }

    @Override
    protected void onPause() {
        super.onPause();
        stopSteps();
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        super.onRequestPermissionsResult(code, perms, res);
        if (code != PERM_STEPS) return;
        boolean ok = res.length > 0 && res[0] == android.content.pm.PackageManager.PERMISSION_GRANTED;
        if (ok) { StepTracker.scheduleNightly(this); startSteps(); } else StepTracker.setEnabled(this, false);
        if (web != null) web.evaluateJavascript("window.__stepsPerm&&window.__stepsPerm(" + ok + ")", null);
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarColor(Color.parseColor("#F8F6FC"));
        getWindow().setNavigationBarColor(Color.parseColor("#FFFFFF"));
        int flags = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
        if (Build.VERSION.SDK_INT >= 26) flags |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
        getWindow().getDecorView().setSystemUiVisibility(flags);

        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#F8F6FC"));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        s.setSupportZoom(false);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setWebViewClient(new WebViewClient());
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                String type = "*/*";
                try {
                    String[] acc = p.getAcceptTypes();
                    if (acc != null && acc.length > 0 && acc[0] != null && acc[0].contains("/")) type = acc[0];
                } catch (Exception e) { }
                i.setType(type);
                try {
                    startActivityForResult(Intent.createChooser(i, type.startsWith("image") ? "Fotoğraf seç" : "Dosya seç"), PICK_FILE);
                } catch (Exception e) {
                    fileCallback = null;
                    return false;
                }
                return true;
            }
        });
        web.addJavascriptInterface(new Bridge(), "Android");
        setContentView(web);
        if (savedInstanceState == null) web.loadUrl("file:///android_asset/index.html");
        else web.restoreState(savedInstanceState);
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        if (req == PICK_FILE && fileCallback != null) {
            Uri[] result = null;
            if (res == RESULT_OK && data != null && data.getData() != null) result = new Uri[]{data.getData()};
            fileCallback.onReceiveValue(result);
            fileCallback = null;
        }
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("(window.__back&&window.__back())?'1':'0'", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String v) {
                if (v == null || !v.contains("1")) moveTaskToBack(true);
            }
        });
    }

    class Bridge {
        @JavascriptInterface
        public void share(String text) {
            Intent i = new Intent(Intent.ACTION_SEND);
            i.setType("text/plain");
            i.putExtra(Intent.EXTRA_SUBJECT, "Fit İkili yedek");
            i.putExtra(Intent.EXTRA_TEXT, text);
            startActivity(Intent.createChooser(i, "Yedeği paylaş / kaydet"));
        }

        @JavascriptInterface
        public void vibrate(int ms) {
            try {
                Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
                if (v == null) return;
                if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createOneShot(ms, VibrationEffect.DEFAULT_AMPLITUDE));
                else v.vibrate(ms);
            } catch (Exception e) { }
        }

        @JavascriptInterface
        public boolean stepsAvailable() {
            return StepTracker.available(getApplicationContext());
        }

        @JavascriptInterface
        public void stepsEnable() {
            runOnUiThread(new Runnable() {
                public void run() {
                    try {
                        StepTracker.setEnabled(MainActivity.this, true);
                        if (stepPermission()) startSteps();
                        else requestPermissions(new String[]{"android.permission.ACTIVITY_RECOGNITION"}, PERM_STEPS);
                    } catch (Exception e) { }
                }
            });
        }

        @JavascriptInterface
        public void stepsDisable() {
            runOnUiThread(new Runnable() {
                public void run() {
                    StepTracker.setEnabled(MainActivity.this, false);
                    stopSteps();
                }
            });
        }

        @JavascriptInterface
        public void stepsRead() {
            runOnUiThread(new Runnable() {
                public void run() {
                    pushSteps();
                    startSteps();
                }
            });
        }

        @JavascriptInterface
        public void setReminders(String json) {
            ReminderReceiver.save(getApplicationContext(), json);
        }

        @JavascriptInterface
        public void askNotify() {
            runOnUiThread(new Runnable() {
                public void run() {
                    try {
                        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != android.content.pm.PackageManager.PERMISSION_GRANTED)
                            requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 77);
                    } catch (Exception e) { }
                }
            });
        }

        @JavascriptInterface
        public void keepAwake(final boolean on) {
            runOnUiThread(new Runnable() {
                public void run() {
                    if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                    else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                }
            });
        }
    }
}
