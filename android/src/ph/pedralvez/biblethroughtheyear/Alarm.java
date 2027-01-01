package ph.pedralvez.biblethroughtheyear;
import android.app.*;
import android.content.*;
import java.util.*;
/** Morning and evening reminders, and a midnight refresh of the widget. Set again after a restart, an update or a clock change. */
public class Alarm extends BroadcastReceiver {
  static PendingIntent at(Context c,String what,int code){ return PendingIntent.getBroadcast(c,code,new Intent(c,Alarm.class).setAction(what),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE); }
  /** The next time the clock shows h:m, always later than now. */
  static long next(long now,int h,int m){ Calendar d=Calendar.getInstance(); d.setTimeInMillis(now); d.set(Calendar.HOUR_OF_DAY,h); d.set(Calendar.MINUTE,m); d.set(Calendar.SECOND,0); d.set(Calendar.MILLISECOND,0); if(d.getTimeInMillis()<=now) d.add(Calendar.DAY_OF_MONTH,1); return d.getTimeInMillis(); }
  static void set(Context c){
    AlarmManager a=(AlarmManager)c.getSystemService(Context.ALARM_SERVICE); SharedPreferences p=Main.prefs(c); long now=System.currentTimeMillis();
    String[] k={"m","e"};
    for(int i=0;i<2;i++){ PendingIntent x=at(c,"remind."+k[i],10+i); String t=p.getString("rem"+k[i],""); a.cancel(x);
      if(t.matches("[0-2][0-9]:[0-5][0-9]")) a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,next(now,Integer.parseInt(t.substring(0,2)),Integer.parseInt(t.substring(3))),x); }
    a.set(AlarmManager.RTC,next(now,0,1),at(c,"midnight",12));
  }
  @Override public void onReceive(Context c,Intent i){
    String w=String.valueOf(i.getAction());
    if(w.startsWith("remind.")){ String t=w.substring(7),r=Reading.today(c,t);
      if(!Main.prefs(c).getString("rem"+t,"").isEmpty()&&!r.isEmpty()&&!Reading.done(c,t)) Note.show(c,"read",t.equals("m")?1:2,t.equals("m")?"Morning reading":"Evening reading",r,t); }
    set(c); Watch.set(c); Widget.draw(c);
  }
}
