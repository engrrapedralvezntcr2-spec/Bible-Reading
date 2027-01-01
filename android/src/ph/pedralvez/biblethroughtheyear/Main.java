package ph.pedralvez.biblethroughtheyear;
import android.app.Activity;
import android.content.*;
import android.content.res.Configuration;
import android.net.Uri;
import android.speech.tts.*;
import android.util.Base64;
import java.util.Locale;
import android.os.Bundle;
import android.webkit.*;
import java.io.*;
public class Main extends Activity {
  static final String HOST="bible-year-7e8f1.web.app",SITE="https://"+HOST+"/";
  WebView w; Updater up; SharedPreferences prefs; volatile boolean busy; long last;
  TextToSpeech voice; volatile boolean voiceReady; ValueCallback<Uri[]> picking;
  void send(Intent i){ try{ startActivity(Intent.createChooser(i,"Share")); }catch(ActivityNotFoundException e){} }
  // The phone's light or dark setting is passed to the page as data-theme.
  void theme(Configuration c){
    boolean d=(c.uiMode&Configuration.UI_MODE_NIGHT_MASK)==Configuration.UI_MODE_NIGHT_YES;
    w.evaluateJavascript("document.documentElement.dataset.theme='"+(d?"dark":"light")+"'",null);
  }
  void ui(Runnable r){ runOnUiThread(r); }
  public class Clip { @JavascriptInterface public void copy(String s){
    ((ClipboardManager)getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("Progress code",s)); } }
  public class Bridge {
    @JavascriptInterface public int version(){ return 3; }
    @JavascriptInterface public void share(final String t){ ui(new Runnable(){ public void run(){ send(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT,t)); }}); }
    @JavascriptInterface public void shareImage(String b64,final String t){
      try{ Updater.put(new File(getCacheDir(),"verse.png"),Base64.decode(b64,Base64.DEFAULT)); }catch(IOException e){ return; }
      ui(new Runnable(){ public void run(){ Uri u=Uri.parse("content://"+getPackageName()+".share/verse-"+System.currentTimeMillis()+".png");
        Intent i=new Intent(Intent.ACTION_SEND).setType("image/png").putExtra(Intent.EXTRA_STREAM,u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION); i.setClipData(ClipData.newRawUri(t,u)); send(i); }});
    }
    /** Reads one verse aloud. Answers "no" when the phone has no voice for that language. */
    @JavascriptInterface public String say(String id,String text,String lang,double rate){
      for(int i=0;i<50&&!voiceReady;i++) try{ Thread.sleep(100); }catch(InterruptedException e){ return "no"; }
      if(!voiceReady||voice.setLanguage(Locale.forLanguageTag(lang))<TextToSpeech.LANG_AVAILABLE) return "no";
      voice.setSpeechRate((float)rate); return voice.speak(text,TextToSpeech.QUEUE_FLUSH,null,id)==TextToSpeech.SUCCESS?"ok":"no";
    }
    @JavascriptInterface public void hush(){ if(voiceReady) voice.stop(); }
    @JavascriptInterface public String ready(){ return up.ready; }
    @JavascriptInterface public void apply(){ ui(new Runnable(){ public void run(){ up.swap(); w.clearCache(true); w.loadUrl(SITE); }}); }
    // Build 1 kept progress under file://. This carries it to the new address once.
    @JavascriptInterface public void moved(String s){ prefs.edit().putBoolean("moved",true).putString("old","{}".equals(s)?"":s).commit(); ui(new Runnable(){ public void run(){ w.loadUrl(SITE); }}); }
    @JavascriptInterface public String old(){ return prefs.getString("old",""); }
    @JavascriptInterface public void clearOld(){ prefs.edit().remove("old").commit(); }
  }
  static String mime(String n){ return n.endsWith(".html")?"text/html":n.endsWith(".js")?"text/javascript":n.endsWith(".css")?"text/css":n.endsWith(".png")?"image/png":"application/json"; }
  @Override public void onCreate(Bundle b){
    super.onCreate(b);
    prefs=getSharedPreferences("app",MODE_PRIVATE);
    up=new Updater(getFilesDir(),new Updater.Bundle(){ public InputStream open(String n) throws IOException { return getAssets().open(n); }},SITE);
    up.swap();
    w=new WebView(this);
    WebSettings s=w.getSettings();
    s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setTextZoom(100);
    w.addJavascriptInterface(new Clip(),"AndroidClip");
    w.addJavascriptInterface(new Bridge(),"BibleApp");
    w.setWebViewClient(new WebViewClient(){
      @Override public void onPageFinished(WebView v,String u){ theme(getResources().getConfiguration()); }
      @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
        Uri u=r.getUrl(); if(!HOST.equals(u.getHost())||u.getPath()==null) return null;
        String n=u.getPath().length()<2?"index.html":u.getPath().substring(1);
        if(n.equals("version.json")) return null; // always asked from the website
        try{ return new WebResourceResponse(mime(n),n.endsWith(".png")?null:"utf-8",up.open(n)); }catch(IOException e){ return null; }
      }
      // Android 7 and newer call this. The SDK used to build is older, so it has no @Override.
      public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){
        Uri u=r.getUrl(); if(HOST.equals(u.getHost())||"file".equals(u.getScheme())) return false;
        if("https".equals(u.getScheme())) try{ startActivity(new Intent(Intent.ACTION_VIEW,u)); }catch(ActivityNotFoundException e){}
        return true;
      }
    });
    // Lets notes add photos and audio.
    w.setWebChromeClient(new WebChromeClient(){ @Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams p){
      if(picking!=null) picking.onReceiveValue(null); picking=cb;
      try{ startActivityForResult(p.createIntent().putExtra(Intent.EXTRA_ALLOW_MULTIPLE,p.getMode()==FileChooserParams.MODE_OPEN_MULTIPLE),1); return true; }catch(ActivityNotFoundException e){ picking=null; return false; }
    }});
    voice=new TextToSpeech(this,new TextToSpeech.OnInitListener(){ public void onInit(int s){ voiceReady=s==TextToSpeech.SUCCESS; }});
    voice.setOnUtteranceProgressListener(new UtteranceProgressListener(){
      public void onStart(String id){} public void onError(String id){ onDone(id); }
      public void onDone(final String id){ ui(new Runnable(){ public void run(){ w.evaluateJavascript("dispatchEvent(new CustomEvent('bible-said',{detail:"+Integer.parseInt(id)+"}))",null); }}); }
    });
    setContentView(w);
    w.loadUrl(prefs.getBoolean("moved",false)?SITE:"file:///android_asset/migrate.html");
  }
  @Override public void onActivityResult(int code,int result,Intent d){
    if(code!=1||picking==null) return; Uri[] out=null;
    if(result==RESULT_OK&&d!=null){ ClipData c=d.getClipData(); if(c!=null){ out=new Uri[c.getItemCount()]; for(int i=0;i<out.length;i++) out[i]=c.getItemAt(i).getUri(); } else if(d.getData()!=null) out=new Uri[]{d.getData()}; }
    picking.onReceiveValue(out); picking=null;
  }
  @Override public void onDestroy(){ if(voice!=null) voice.shutdown(); w.destroy(); super.onDestroy(); }
  void look(){
    if(busy||System.currentTimeMillis()-last<600000) return; busy=true; last=System.currentTimeMillis();
    new Thread(){ public void run(){
      try{ if(up.check()) ui(new Runnable(){ public void run(){ w.evaluateJavascript("dispatchEvent(new Event('bible-update'))",null); }}); }catch(Exception e){} finally { busy=false; }
    }}.start();
  }
  @Override public void onConfigurationChanged(Configuration c){ super.onConfigurationChanged(c); theme(c); }
  @Override public void onPause(){ super.onPause(); w.onPause(); }
  @Override public void onResume(){ super.onResume(); w.onResume(); look(); }
  @Override public void onBackPressed(){
    w.evaluateJavascript("window.goBack?goBack():false",new ValueCallback<String>(){ public void onReceiveValue(String r){ if(!"true".equals(r)) finish(); }});
  }
}
