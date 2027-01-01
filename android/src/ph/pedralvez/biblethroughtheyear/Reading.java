package ph.pedralvez.biblethroughtheyear;
import android.content.Context;
import java.io.*;
import java.util.*;
import org.json.*;
/** Works out today's readings from plan.js, the same way the page does, for reminders and the widget. */
class Reading {
  static JSONObject plan;
  static JSONObject plan(Context c) throws Exception {
    if(plan==null){ String s=new String(Updater.all(Main.updater(c).open("plan.js")),"UTF-8"); plan=new JSONObject(s.substring(s.indexOf('{'),s.lastIndexOf('}')+1)); }
    return plan;
  }
  /** Rows of the 366-day chart for a date. 29 February joins 28 February in ordinary years. */
  static int[] rows(Calendar d){
    int[] len={31,29,31,30,31,30,31,31,30,31,30,31}; int s=d.get(Calendar.DAY_OF_MONTH)-1;
    for(int i=0;i<d.get(Calendar.MONTH);i++) s+=len[i];
    return s==58&&!new GregorianCalendar().isLeapYear(d.get(Calendar.YEAR))?new int[]{58,59}:new int[]{s};
  }
  static String ref(JSONObject p,JSONArray r) throws JSONException {
    int b=r.getInt(0),c=r.getInt(1),e=r.getInt(2); String n=p.getJSONArray("names").getString(b);
    if(p.getJSONArray("len").getJSONArray(b).length()==1) return n;
    if(b==18&&c==e) n="Psalm";
    return n+" "+c+(r.length()>3?":"+r.getInt(3)+"\u2013"+r.getInt(4):e>c?"\u2013"+e:"");
  }
  static String refs(JSONObject p,int[] rows,String t) throws JSONException {
    JSONArray all=p.getJSONArray(t),f=all.getJSONArray(rows[0]); if(rows.length==1) return ref(p,f);
    JSONArray g=all.getJSONArray(rows[1]); if(f.getInt(0)!=g.getInt(0)) return ref(p,f)+", "+ref(p,g);
    if(f.length()>3){ String s=ref(p,g); return ref(p,f)+", "+s.substring(s.lastIndexOf(' ')+1); }
    return p.getJSONArray("names").getString(f.getInt(0))+" "+f.getInt(1)+"\u2013"+g.getInt(2);
  }
  static String today(Context c,String t){ try{ return refs(plan(c),rows(Calendar.getInstance()),t); }catch(Exception e){ return ""; } }
  /** True when the page has told us that today's reading is ticked. */
  static boolean done(Context c,String t){
    try{ JSONObject s=new JSONObject(Main.prefs(c).getString("state","{}")); Calendar d=Calendar.getInstance(); if(s.optInt("y")!=d.get(Calendar.YEAR)) return false;
      String k=","+s.optString("done")+","; for(int r:rows(d)) if(!k.contains(","+r+t+",")) return false; return true;
    }catch(JSONException e){ return false; }
  }
}
