package ph.pedralvez.biblethroughtheyear;
import android.app.*;
import android.content.*;
import android.graphics.Color;
import java.lang.reflect.Constructor;
/** Shows notifications. The SDK used to build is older than channels, so those two calls go through reflection. */
class Note {
  static PendingIntent open(Context c,String go,int code){
    return PendingIntent.getActivity(c,code,new Intent(c,Main.class).setAction("open."+go).putExtra("go",go).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
  }
  static boolean allowed(Context c){ try{ return (Boolean)NotificationManager.class.getMethod("areNotificationsEnabled").invoke(c.getSystemService(Context.NOTIFICATION_SERVICE)); }catch(Exception e){ return true; } }
  static void show(Context c,String channel,int id,String title,String text,String go){
    try{
      NotificationManager m=(NotificationManager)c.getSystemService(Context.NOTIFICATION_SERVICE);
      Class<?> k=Class.forName("android.app.NotificationChannel");
      Object ch=k.getConstructor(String.class,CharSequence.class,int.class).newInstance(channel,channel.equals("read")?"Reading reminders":"Groups and announcements",3);
      NotificationManager.class.getMethod("createNotificationChannel",k).invoke(m,ch);
      Constructor<Notification.Builder> b=Notification.Builder.class.getConstructor(Context.class,String.class);
      m.notify(id,b.newInstance(c,channel).setSmallIcon(R.drawable.ic_note).setColor(Color.rgb(196,35,80)).setContentTitle(title).setContentText(text).setStyle(new Notification.BigTextStyle().bigText(text)).setContentIntent(open(c,go,id)).setAutoCancel(true).build());
    }catch(Exception e){ android.util.Log.w("Bible","notify",e); }
  }
}
