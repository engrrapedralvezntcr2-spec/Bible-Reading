package ph.pedralvez.biblethroughtheyear;
import android.content.*;
import android.database.*;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;
/** Hands the one verse picture being shared to the app the person picked. Read only, and only when Android grants it. */
public class Share extends ContentProvider {
  File f(){ return new File(getContext().getCacheDir(),"verse.png"); }
  @Override public boolean onCreate(){ return true; }
  @Override public String getType(Uri u){ return "image/png"; }
  @Override public ParcelFileDescriptor openFile(Uri u,String mode) throws FileNotFoundException { return ParcelFileDescriptor.open(f(),ParcelFileDescriptor.MODE_READ_ONLY); }
  @Override public Cursor query(Uri u,String[] p,String s,String[] a,String o){ MatrixCursor c=new MatrixCursor(new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE}); c.addRow(new Object[]{"verse.png",f().length()}); return c; }
  @Override public Uri insert(Uri u,ContentValues v){ return null; }
  @Override public int delete(Uri u,String s,String[] a){ return 0; }
  @Override public int update(Uri u,ContentValues v,String s,String[] a){ return 0; }
}
