package ph.pedralvez.biblethroughtheyear;
import android.app.job.*;
import android.content.*;
import java.io.*;
import java.net.*;
import java.text.SimpleDateFormat;
import java.util.*;
import org.json.*;
/** About every half hour, asks the database whether the person's groups have something new. Needs no paid push service.
 *  The login key it uses is kept in a private file that is never copied to phone backups. */
public class Watch extends JobService {
  static final String KEY="AIzaSyByEudgedKwpueC6ttTN26FK01itXq9cqQ",DB="https://firestore.googleapis.com/v1/projects/bible-through-the-year/databases/(default)/documents/",LOGIN="https://securetoken.googleapis.com/v1/token?key="+KEY;
  static File file(Context c){ return new File(c.getNoBackupFilesDir(),"groups.json"); }
  static synchronized JSONObject load(Context c){ try{ return new JSONObject(new String(Updater.all(new FileInputStream(file(c))),"UTF-8")); }catch(Exception e){ return null; } }
  static synchronized void save(Context c,JSONObject o){ try{ if(o==null) file(c).delete(); else Updater.put(file(c),o.toString().getBytes("UTF-8")); }catch(IOException e){} }
  static boolean on(Context c){ return Main.prefs(c).getBoolean("remg",false)&&file(c).exists(); }
  static void set(Context c){
    JobScheduler j=(JobScheduler)c.getSystemService(Context.JOB_SCHEDULER_SERVICE); boolean has=false; for(JobInfo i:j.getAllPendingJobs()) if(i.getId()==7) has=true;
    if(!on(c)){ if(has) j.cancel(7); return; }
    if(!has) j.schedule(new JobInfo.Builder(7,new ComponentName(c,Watch.class)).setPeriodic(30*60000L).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPersisted(true).build());
  }
  static String call(String url,String bearer,String body) throws IOException {
    HttpURLConnection h=(HttpURLConnection)new URL(url).openConnection(); h.setConnectTimeout(15000); h.setReadTimeout(20000);
    try{ if(bearer!=null) h.setRequestProperty("Authorization","Bearer "+bearer);
      if(body!=null){ h.setDoOutput(true); h.setRequestProperty("Content-Type","application/x-www-form-urlencoded"); h.getOutputStream().write(body.getBytes("UTF-8")); }
      int r=h.getResponseCode(); if(r!=200) throw new IOException("status "+r); return new String(Updater.all(h.getInputStream()),"UTF-8");
    } finally { h.disconnect(); }
  }
  /** Milliseconds, cut to the whole second. */
  static long time(String s) throws Exception { SimpleDateFormat f=new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss",Locale.US); f.setTimeZone(TimeZone.getTimeZone("UTC")); return f.parse(s.substring(0,19)).getTime(); }
  static void look(Context c) throws Exception {
    JSONObject o=load(c); if(o==null||o.optString("token").isEmpty()) return;
    String id=new JSONObject(call(LOGIN,null,"grant_type=refresh_token&refresh_token="+URLEncoder.encode(o.getString("token"),"UTF-8"))).getString("id_token");
    JSONArray g=o.getJSONArray("list"); List<String> fresh=new ArrayList<String>(); String first=""; Map<String,Long> told=new HashMap<String,Long>();
    for(int i=0;i<g.length();i++){ JSONObject x=g.getJSONObject(i);
      try{ long act=time(new JSONObject(call(DB+"groups/"+x.getString("id")+"?mask.fieldPaths=act",id,null)).getJSONObject("fields").getJSONObject("act").getString("timestampValue"));
        if(act>x.getLong("seen")+1000&&act>x.optLong("told")){ told.put(x.getString("id"),act); fresh.add(x.getString("name")); if(first.isEmpty()) first=x.getString("id"); }
      }catch(IOException e){} // removed from the group, or no signal
    }
    String say=null; long when=0;
    try{ JSONObject f=new JSONObject(call(DB+"app/notice",id,null)).getJSONObject("fields"); when=time(f.getJSONObject("at").getString("timestampValue")); if(when>o.optLong("notice",Long.MAX_VALUE)) say=f.getJSONObject("t").getString("stringValue"); }catch(IOException e){}
    JSONObject now=load(c); if(now==null||!now.optString("token").equals(o.getString("token"))) return; // logged out meanwhile
    JSONArray l=now.getJSONArray("list"); for(int i=0;i<l.length();i++){ Long t=told.get(l.getJSONObject(i).getString("id")); if(t!=null) l.getJSONObject(i).put("told",t); }
    now.put("notice",Math.max(when,now.optLong("notice"))); save(c,now);
    // Names the group only. What was written stays off the lock screen.
    if(fresh.size()==1) Note.show(c,"group",3,fresh.get(0),"There is something new in your group.","g-"+first);
    else if(fresh.size()>1) Note.show(c,"group",3,"New in your groups",android.text.TextUtils.join(", ",fresh),"groups");
    if(say!=null) Note.show(c,"group",4,"Announcement",say.replace("**",""),"today");
  }
  @Override public boolean onStartJob(final JobParameters p){ if(!on(this)) return false; new Thread(){ public void run(){ try{ look(Watch.this); }catch(Exception e){ android.util.Log.w("Bible","groups "+e); } jobFinished(p,false); }}.start(); return true; }
  @Override public boolean onStopJob(JobParameters p){ return false; }
}
