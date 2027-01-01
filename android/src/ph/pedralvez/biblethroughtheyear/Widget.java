package ph.pedralvez.biblethroughtheyear;
import android.appwidget.*;
import android.content.*;
import android.widget.RemoteViews;
/** Home Screen widget: today's two readings. Tapping one opens it. */
public class Widget extends AppWidgetProvider {
  static RemoteViews view(Context c){
    RemoteViews v=new RemoteViews(c.getPackageName(),R.layout.widget); int[] box={R.id.m,R.id.e},txt={R.id.mt,R.id.et},st={R.id.ms,R.id.es}; String[] k={"m","e"};
    for(int i=0;i<2;i++){ v.setTextViewText(txt[i],Reading.today(c,k[i])); v.setTextViewText(st[i],Reading.done(c,k[i])?"\u2713 Done":"Tap to read"); v.setOnClickPendingIntent(box[i],Note.open(c,k[i],20+i)); }
    return v;
  }
  static void draw(Context c){ AppWidgetManager m=AppWidgetManager.getInstance(c); if(m==null) return; ComponentName n=new ComponentName(c,Widget.class); if(m.getAppWidgetIds(n).length>0) m.updateAppWidget(n,view(c)); }
  @Override public void onUpdate(Context c,AppWidgetManager m,int[] ids){ m.updateAppWidget(ids,view(c)); Alarm.set(c); }
}
