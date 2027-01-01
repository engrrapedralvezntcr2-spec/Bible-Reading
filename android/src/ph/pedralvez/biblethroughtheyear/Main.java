package ph.pedralvez.biblethroughtheyear;
import android.app.Activity;
import android.content.*;
import android.content.res.Configuration;
import android.os.Bundle;
import android.webkit.*;
public class Main extends Activity {
  WebView w;
  // The phone's light or dark setting is passed to the page as data-theme.
  void theme(Configuration c){
    boolean d=(c.uiMode&Configuration.UI_MODE_NIGHT_MASK)==Configuration.UI_MODE_NIGHT_YES;
    w.evaluateJavascript("document.documentElement.dataset.theme='"+(d?"dark":"light")+"'",null);
  }
  public class Clip { @JavascriptInterface public void copy(String s){
    ((ClipboardManager)getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("Progress code",s)); } }
  @Override public void onCreate(Bundle b){
    super.onCreate(b);
    w=new WebView(this);
    WebSettings s=w.getSettings();
    s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setTextZoom(100);
    w.addJavascriptInterface(new Clip(),"AndroidClip");
    w.setWebViewClient(new WebViewClient(){ @Override public void onPageFinished(WebView v,String u){ theme(getResources().getConfiguration()); }});
    setContentView(w);
    w.loadUrl("file:///android_asset/index.html");
  }
  @Override public void onConfigurationChanged(Configuration c){ super.onConfigurationChanged(c); theme(c); }
  @Override public void onPause(){ super.onPause(); w.onPause(); }
  @Override public void onResume(){ super.onResume(); w.onResume(); }
  @Override public void onBackPressed(){
    w.evaluateJavascript("window.goBack?goBack():false",new ValueCallback<String>(){ public void onReceiveValue(String r){ if(!"true".equals(r)) finish(); }});
  }
}
