package ph.pedralvez.biblethroughtheyear;
import java.io.*;
import java.net.*;
import java.security.MessageDigest;
import java.util.*;
import java.util.regex.*;
/** Serves the app's files and fetches newer ones. Files come from "live" when updated, else from the APK. */
class Updater {
  interface Bundle { InputStream open(String name) throws IOException; }
  static final Pattern NAME=Pattern.compile("[A-Za-z0-9_-]+(\\.[A-Za-z0-9_-]+)+"), FILE=Pattern.compile("\"([A-Za-z0-9._-]+)\"\\s*:\\s*\"([0-9a-f]{64})\""), VER=Pattern.compile("\"ver\"\\s*:\\s*\"([0-9.]+)\"");
  final File live,next; final Bundle bundle; final String site;
  volatile String ready="";
  Updater(File dir,Bundle b,String site){ live=new File(dir,"live"); next=new File(dir,"next"); bundle=b; this.site=site; }
  static byte[] all(InputStream in) throws IOException {
    try{ ByteArrayOutputStream o=new ByteArrayOutputStream(); byte[] b=new byte[65536]; int n; while((n=in.read(b))>0) o.write(b,0,n); return o.toByteArray(); } finally { in.close(); }
  }
  static void put(File f,byte[] b) throws IOException { FileOutputStream o=new FileOutputStream(f); try{ o.write(b); o.getFD().sync(); } finally { o.close(); } }
  static String sha(byte[] b){ try{ StringBuilder s=new StringBuilder(); for(byte x:MessageDigest.getInstance("SHA-256").digest(b)) s.append(String.format("%02x",x)); return s.toString(); }catch(Exception e){ return ""; } }
  static boolean newer(String a,String b){ String[] x=a.split("\\."),y=b.split("\\."); for(int i=0;i<3;i++){ int d=(i<x.length?Integer.parseInt(x[i]):0)-(i<y.length?Integer.parseInt(y[i]):0); if(d!=0) return d>0; } return false; }
  static String ver(String json){ Matcher m=VER.matcher(json); return m.find()?m.group(1):"0"; }
  static void wipe(File d){ File[] f=d.listFiles(); if(f!=null) for(File x:f) x.delete(); d.delete(); }
  String dirVer(File d){ try{ return ver(new String(all(new FileInputStream(new File(d,"version.json"))),"UTF-8")); }catch(IOException e){ return "0"; } }
  String bundled(){ try{ return ver(new String(all(bundle.open("version.json")),"UTF-8")); }catch(IOException e){ return "0"; } }
  String current(){ String a=dirVer(live),b=bundled(); return newer(a,b)?a:b; }
  /** Called at start and on "Update now": puts a finished download in place, and drops files older than the APK. */
  synchronized void swap(){
    if(newer(dirVer(next),current())){ wipe(live); if(!next.renameTo(live)) wipe(next); }
    if(live.exists()&&!newer(dirVer(live),bundled())) wipe(live);
    ready="";
  }
  synchronized InputStream open(String name) throws IOException {
    if(!NAME.matcher(name).matches()) throw new FileNotFoundException(name);
    File f=new File(live,name); return f.exists()?new FileInputStream(f):bundle.open(name);
  }
  byte[] get(String name) throws IOException {
    HttpURLConnection c=(HttpURLConnection)new URL(site+name+"?t="+System.currentTimeMillis()).openConnection();
    c.setConnectTimeout(15000); c.setReadTimeout(30000); c.setUseCaches(false);
    try{ if(c.getResponseCode()!=200) throw new IOException(name+" "+c.getResponseCode()); return all(c.getInputStream()); } finally { c.disconnect(); }
  }
  /** Returns true when a newer version is downloaded, checked and waiting. version.json is written last, so a cut-off download never counts. */
  boolean check() throws IOException {
    byte[] raw=get("version.json"); String j=new String(raw,"UTF-8"),v=ver(j);
    if(!newer(v,current())) return false;
    if(!newer(v,dirVer(next))){ ready=v; return true; }
    wipe(next); if(!next.mkdirs()) throw new IOException("no space");
    Matcher m=FILE.matcher(j);
    while(m.find()){
      String n=m.group(1),want=m.group(2); byte[] b=null;
      try{ if(sha(all(bundle.open(n))).equals(want)) continue; }catch(IOException e){}
      File old=new File(live,n); if(old.exists()){ b=all(new FileInputStream(old)); if(!sha(b).equals(want)) b=null; }
      if(b==null){ b=get(n); if(!sha(b).equals(want)) throw new IOException(n+" did not arrive whole"); }
      put(new File(next,n),b);
    }
    put(new File(next,"version.json"),raw);
    ready=v; return true;
  }
}
