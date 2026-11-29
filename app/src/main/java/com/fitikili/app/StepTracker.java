package com.fitikili.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Handler;
import android.os.Looper;

import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Collections;
import java.util.Date;
import java.util.Iterator;
import java.util.Locale;

/**
 * Telefonun adım sensörü (TYPE_STEP_COUNTER) açılıştan beri toplam adımı verir.
 * Günlük adım = şimdiki değer - gün başındaki değer. Gün başı değeri gece 23:59 alarmıyla yakalanır.
 */
public class StepTracker {
    static final String PREF = "fit_steps", ACT = "com.fitikili.app.STEP";

    static String day() { return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date()); }

    static boolean enabled(Context c) { return c.getSharedPreferences(PREF, 0).getBoolean("on", false); }

    static void setEnabled(Context c, boolean on) {
        c.getSharedPreferences(PREF, 0).edit().putBoolean("on", on).apply();
        if (on) scheduleNightly(c); else cancelNightly(c);
    }

    static boolean available(Context c) {
        try {
            SensorManager sm = (SensorManager) c.getSystemService(Context.SENSOR_SERVICE);
            return sm != null && sm.getDefaultSensor(Sensor.TYPE_STEP_COUNTER) != null;
        } catch (Exception e) { return false; }
    }

    /** Sensörden gelen toplam değeri işler, bugünün adımını döndürür. */
    static synchronized int update(Context c, long v) {
        try {
            SharedPreferences sp = c.getSharedPreferences(PREF, 0);
            String d = sp.getString("date", ""), today = day();
            long base = sp.getLong("base", v), last = sp.getLong("last", v);
            JSONObject hist;
            try { hist = new JSONObject(sp.getString("hist", "{}")); } catch (Exception e) { hist = new JSONObject(); }
            if (d.isEmpty()) { d = today; base = v; last = v; }
            if (v < last) { base = v - (last - base); last = v; }          // telefon yeniden başlamış, sayaç sıfırlanmış
            if (!d.equals(today)) { hist.put(d, Math.max(0, last - base)); base = last; d = today; }
            last = v;
            int steps = (int) Math.max(0, v - base);
            hist.put(today, steps);
            if (hist.length() > 45) {                                      // en eski günleri at
                ArrayList<String> keys = new ArrayList<String>();
                for (Iterator<String> it = hist.keys(); it.hasNext(); ) keys.add(it.next());
                Collections.sort(keys);
                for (int i = 0; i < keys.size() - 45; i++) hist.remove(keys.get(i));
            }
            sp.edit().putString("date", d).putLong("base", base).putLong("last", last).putString("hist", hist.toString()).apply();
            return steps;
        } catch (Exception e) { return 0; }
    }

    static String json(Context c) {
        try {
            JSONObject o = new JSONObject();
            o.put("today", day());
            o.put("days", new JSONObject(c.getSharedPreferences(PREF, 0).getString("hist", "{}")));
            return o.toString();
        } catch (Exception e) { return "{\"days\":{}}"; }
    }

    /** Sensörü bir kez okur (arka planda, alarm tetiklendiğinde). */
    static void readOnce(final Context c, final Runnable done) {
        try {
            final SensorManager sm = (SensorManager) c.getSystemService(Context.SENSOR_SERVICE);
            final Sensor s = sm == null ? null : sm.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
            if (s == null) { done.run(); return; }
            final Handler h = new Handler(Looper.getMainLooper());
            final boolean[] fin = {false};
            final SensorEventListener l = new SensorEventListener() {
                public void onSensorChanged(SensorEvent e) {
                    if (fin[0]) return;
                    fin[0] = true;
                    update(c, (long) e.values[0]);
                    sm.unregisterListener(this);
                    done.run();
                }
                public void onAccuracyChanged(Sensor sensor, int a) { }
            };
            sm.registerListener(l, s, SensorManager.SENSOR_DELAY_NORMAL);
            h.postDelayed(new Runnable() {
                public void run() {
                    if (fin[0]) return;
                    fin[0] = true;
                    sm.unregisterListener(l);
                    done.run();
                }
            }, 4000);
        } catch (Exception e) { done.run(); }
    }

    static PendingIntent pending(Context c) {
        Intent i = new Intent(c, ReminderReceiver.class);
        i.setAction(ACT);
        return PendingIntent.getBroadcast(c, 900, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void scheduleNightly(Context c) {
        try {
            Calendar t = Calendar.getInstance();
            t.set(Calendar.HOUR_OF_DAY, 23); t.set(Calendar.MINUTE, 59); t.set(Calendar.SECOND, 0); t.set(Calendar.MILLISECOND, 0);
            if (t.getTimeInMillis() <= System.currentTimeMillis() + 30000) t.add(Calendar.DAY_OF_YEAR, 1);
            ((AlarmManager) c.getSystemService(Context.ALARM_SERVICE)).setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t.getTimeInMillis(), pending(c));
        } catch (Exception e) { }
    }

    static void cancelNightly(Context c) {
        try { ((AlarmManager) c.getSystemService(Context.ALARM_SERVICE)).cancel(pending(c)); } catch (Exception e) { }
    }
}
