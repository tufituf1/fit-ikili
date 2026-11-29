package com.fitikili.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Calendar;

/** Yerel hatırlatmalar: liste SharedPreferences'ta durur, her biri AlarmManager ile kurulur. */
public class ReminderReceiver extends BroadcastReceiver {
    static final String PREF = "fit_rem", KEY = "list", CH = "fit_hatirlatma", ACT = "com.fitikili.app.REMIND";

    @Override
    public void onReceive(Context c, Intent i) {
        try {
            if (StepTracker.ACT.equals(i.getAction())) {                  // gece yarısı öncesi adım okuması
                if (!StepTracker.enabled(c)) return;
                StepTracker.scheduleNightly(c);
                final PendingResult pr = goAsync();
                StepTracker.readOnce(c.getApplicationContext(), new Runnable() { public void run() { try { pr.finish(); } catch (Exception e) { } } });
                return;
            }
            if (!ACT.equals(i.getAction())) {                             // açılış, saat değişimi, güncelleme
                scheduleAll(c);
                if (StepTracker.enabled(c)) StepTracker.scheduleNightly(c);
                return;
            }
            int id = i.getIntExtra("id", -1);
            JSONArray a = load(c);
            for (int k = 0; k < a.length(); k++) {
                JSONObject o = a.getJSONObject(k);
                if (o.optInt("id") == id) { show(c, id, o.optString("title"), o.optString("body")); scheduleOne(c, o); return; }
            }
        } catch (Exception e) { }
    }

    static JSONArray load(Context c) {
        try { return new JSONArray(c.getSharedPreferences(PREF, 0).getString(KEY, "[]")); }
        catch (Exception e) { return new JSONArray(); }
    }

    static PendingIntent pending(Context c, int id) {
        Intent i = new Intent(c, ReminderReceiver.class);
        i.setAction(ACT);
        i.putExtra("id", id);
        return PendingIntent.getBroadcast(c, id, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** Eski alarmları iptal edip yeni listeyi kaydeder ve kurar. */
    static void save(Context c, String json) {
        try {
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            JSONArray old = load(c);
            for (int k = 0; k < old.length(); k++) am.cancel(pending(c, old.getJSONObject(k).optInt("id")));
            new JSONArray(json);   // geçerli mi
            c.getSharedPreferences(PREF, 0).edit().putString(KEY, json).apply();
            scheduleAll(c);
        } catch (Exception e) { }
    }

    static void scheduleAll(Context c) {
        try {
            JSONArray a = load(c);
            for (int k = 0; k < a.length(); k++) scheduleOne(c, a.getJSONObject(k));
        } catch (Exception e) { }
    }

    /** dow: -1 her gün, 0 = pazartesi ... 6 = pazar */
    static void scheduleOne(Context c, JSONObject o) {
        try {
            Calendar now = Calendar.getInstance(), t = Calendar.getInstance();
            t.set(Calendar.HOUR_OF_DAY, o.optInt("h"));
            t.set(Calendar.MINUTE, o.optInt("m"));
            t.set(Calendar.SECOND, 0);
            t.set(Calendar.MILLISECOND, 0);
            int dow = o.optInt("dow", -1);
            int want = dow < 0 ? -1 : (dow + 1) % 7 + 1;   // Calendar: pazar = 1, pazartesi = 2
            for (int k = 0; k < 9; k++) {
                boolean dayOk = want < 0 || t.get(Calendar.DAY_OF_WEEK) == want;
                if (dayOk && t.getTimeInMillis() > now.getTimeInMillis() + 30000) break;
                t.add(Calendar.DAY_OF_YEAR, 1);
            }
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t.getTimeInMillis(), pending(c, o.optInt("id")));
        } catch (Exception e) { }
    }

    static void show(Context c, int id, String title, String body) {
        try {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            Notification.Builder b;
            if (Build.VERSION.SDK_INT >= 26) {
                nm.createNotificationChannel(new NotificationChannel(CH, "Hatırlatmalar", NotificationManager.IMPORTANCE_DEFAULT));
                b = new Notification.Builder(c, CH);
            } else {
                b = new Notification.Builder(c);
            }
            Intent open = new Intent(c, MainActivity.class);
            open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            PendingIntent pi = PendingIntent.getActivity(c, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            b.setSmallIcon(R.drawable.ic_stat).setContentTitle(title).setContentText(body)
                .setStyle(new Notification.BigTextStyle().bigText(body))
                .setColor(0xFF6C4DF5).setAutoCancel(true).setContentIntent(pi);
            // su hatırlatmaları tek bildirimde birikir, diğerleri kendi kimliğiyle gösterilir
            nm.notify(id >= 200 && id < 300 ? 200 : id, b.build());
        } catch (Exception e) { }
    }
}
