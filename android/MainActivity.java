package pl.hybryda.wyprawa;

import android.Manifest;
import android.app.Activity;
import android.os.*;
import android.content.Context;
import android.content.pm.PackageManager;
import android.hardware.*;
import android.location.*;
import android.nfc.NfcAdapter;
import android.webkit.*;
import android.widget.FrameLayout;
import java.io.*;
import java.util.Locale;

public class MainActivity extends Activity implements SensorEventListener, LocationListener {
    WebView view;
    LocationManager gps;
    SensorManager sensors;
    Sensor accel, gyro;
    NfcAdapter nfc;
    Location last;
    boolean active, tracking, listening, reading;
    long motionAt, tagAt;

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        gps=(LocationManager)getSystemService(LOCATION_SERVICE);
        sensors=(SensorManager)getSystemService(SENSOR_SERVICE);
        accel=sensors.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
        gyro=sensors.getDefaultSensor(Sensor.TYPE_GYROSCOPE);
        nfc=NfcAdapter.getDefaultAdapter(this);
        FrameLayout root=new FrameLayout(this);
        root.setBackgroundColor(0xff103738);
        if(Build.VERSION.SDK_INT>=30){
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v,i)->{
                android.graphics.Insets a=i.getInsets(android.view.WindowInsets.Type.systemBars()|android.view.WindowInsets.Type.displayCutout());
                v.setPadding(a.left,a.top,a.right,a.bottom);return i;
            });
        }
        view=new WebView(this);
        root.addView(view);setContentView(root);
        WebSettings settings=view.getSettings();
        settings.setAllowFileAccess(false);settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        view.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return true;}
            @Override public void onPageFinished(WebView w,String url){report();}
        });
        view.addJavascriptInterface(new Phone(),"Trail");
        try{
            String page=asset("index.html").replace("/*CSS*/",asset("style.css"))
                .replace("/*ART*/",asset("art.js")).replace("/*GAME*/",asset("game.js"));
            view.loadDataWithBaseURL("https://dolina.invalid/",page,"text/html","UTF-8",null);
        }catch(IOException ex){throw new IllegalStateException(ex);}
    }
    String asset(String name)throws IOException{
        StringBuilder text=new StringBuilder();
        try(BufferedReader r=new BufferedReader(new InputStreamReader(getAssets().open(name),"UTF-8"))){
            String line;while((line=r.readLine())!=null)text.append(line).append('\n');
        }
        return text.toString();
    }
    void emit(String event,String data){
        if(view!=null)view.evaluateJavascript("window.receive && window.receive('"+event+"',"+data+")",null);
    }
    void report(){
        emit("device","{gps:"+gps.getAllProviders().contains("gps")+",accel:"+(accel!=null)+",gyro:"+(gyro!=null)+",nfc:"+(nfc!=null)+",enabled:"+(nfc!=null&&nfc.isEnabled())+"}");
    }
    final class Phone {
        @JavascriptInterface public void walk(boolean start){runOnUiThread(()->{
            if(!start){stopWalk();return;}
            if(!active)return;
            if(checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION)!=PackageManager.PERMISSION_GRANTED){
                requestPermissions(new String[]{Manifest.permission.ACCESS_COARSE_LOCATION,Manifest.permission.ACCESS_FINE_LOCATION},42);
            }else startWalk();
        });}
        @JavascriptInterface public void sense(boolean start){runOnUiThread(()->{
            sensors.unregisterListener(MainActivity.this);listening=false;
            if(start && active && accel!=null){
                listening=sensors.registerListener(MainActivity.this,accel,SensorManager.SENSOR_DELAY_GAME);
                if(gyro!=null)sensors.registerListener(MainActivity.this,gyro,SensorManager.SENSOR_DELAY_GAME);
            }
        });}
        @JavascriptInterface public void scan(boolean start){runOnUiThread(()->{
            if(nfc==null)return;
            if(!start || !active || !nfc.isEnabled()){stopNfc();report();return;}
            nfc.enableReaderMode(MainActivity.this,tag->runOnUiThread(()->{
                long now=SystemClock.elapsedRealtime();
                if(active&&reading&&now-tagAt>1500){tagAt=now;stopNfc();emit("tag","true");}
            }),NfcAdapter.FLAG_READER_NFC_A|NfcAdapter.FLAG_READER_SKIP_NDEF_CHECK,null);
            reading=true;
        });}
        @JavascriptInterface public void buzz(){runOnUiThread(()->{
            Vibrator v=(Vibrator)getSystemService(VIBRATOR_SERVICE);
            if(active && v!=null && v.hasVibrator())v.vibrate(VibrationEffect.createOneShot(90,VibrationEffect.DEFAULT_AMPLITUDE));
        });}
    }
    @Override public void onRequestPermissionsResult(int code,String[] names,int[] results){
        super.onRequestPermissionsResult(code,names,results);
        if(code==42){
            if(checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION)==PackageManager.PERMISSION_GRANTED){
                if(active)startWalk(); else resumeWalk=true;
            }else emit("walk","'denied'");
        }
    }
    boolean resumeWalk;
    void startWalk(){
        try{
            if(!gps.isProviderEnabled("gps")){emit("walk","'disabled'");return;}
            last=null;gps.requestLocationUpdates("gps",1500,1,this);tracking=true;emit("walk","'search'");
        }catch(SecurityException|IllegalArgumentException ex){emit("walk","'denied'");}
    }
    void stopWalk(){
        if(tracking)gps.removeUpdates(this);
        tracking=false;last=null;emit("walk","'off'");
    }
    @Override public void onLocationChanged(Location here){
        if(!active||!tracking||!here.hasAccuracy()||here.getAccuracy()>16||
            SystemClock.elapsedRealtimeNanos()-here.getElapsedRealtimeNanos()>15000000000L)return;
        float gain=0;
        if(last==null)last=here;
        else{
            double seconds=(here.getElapsedRealtimeNanos()-last.getElapsedRealtimeNanos())/1e9;
            float d=here.distanceTo(last);
            if(seconds>75 || d>120)last=here;
            else if(seconds>0 && d>=Math.max(7,Math.max(here.getAccuracy(),last.getAccuracy()))){
                if(d/seconds<=3.5 && (!here.hasSpeed()||here.getSpeed()>.35))gain=d;
                last=here;
            }
        }
        emit("distance",Integer.toString(Math.round(gain)));
    }
    @Override public void onProviderDisabled(String provider){stopWalk();emit("walk","'disabled'");}
    @Override public void onProviderEnabled(String provider){}
    @Override public void onStatusChanged(String p,int s,Bundle b){}
    float spin;
    @Override public void onSensorChanged(SensorEvent e){
        if(!active||!listening)return;
        float[] a=e.values;
        double v=Math.sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2]);
        if(e.sensor.getType()==Sensor.TYPE_GYROSCOPE){spin=(float)v;return;}
        long now=SystemClock.elapsedRealtime();
        if(now-motionAt>100){
            motionAt=now;
            emit("steady",Boolean.toString(Math.abs(v-9.81)<.85&&spin<.35));
        }
    }
    @Override public void onAccuracyChanged(Sensor s,int value){}
    void stopNfc(){if(reading)nfc.disableReaderMode(this);reading=false;}
    @Override public void onResume(){
        super.onResume();active=true;view.onResume();report();
        if(resumeWalk){resumeWalk=false;startWalk();}
    }
    @Override public void onPause(){
        active=false;stopNfc();sensors.unregisterListener(this);listening=false;
        if(tracking)stopWalk();
        emit("pause","true");view.onPause();super.onPause();
    }
    @Override public void onDestroy(){view.destroy();view=null;super.onDestroy();}
}
