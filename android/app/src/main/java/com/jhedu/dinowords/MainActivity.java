package com.jhedu.dinowords;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.net.Uri;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.webkit.WebViewAssetLoader;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Locale;

/** 공룡 말놀이: 앱 안에 담긴 웹 화면을 보여 주고, 기기 음성으로 한국어·영어를 읽어 줘요. */
public class MainActivity extends Activity {
    private static final String START = "https://appassets.androidplatform.net/assets/www/index.html";
    private WebView web;
    private TextToSpeech tts;
    private boolean ttsReady = false;
    private boolean locked = false;
    private Voice koVoice, enVoice;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        tts = new TextToSpeech(this, status -> {
            ttsReady = status == TextToSpeech.SUCCESS;
            if (ttsReady) { koVoice = bestVoice("ko"); enVoice = bestVoice("en"); }
        });

        // https 주소로 앱 안의 파일을 보여 줘요(모듈 스크립트가 file:// 에서는 막히기 때문)
        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                return loader.shouldInterceptRequest(req.getUrl());
            }
        });
        web.addJavascriptInterface(new Bridge(), "AndroidTTS");
        web.addJavascriptInterface(new AppBridge(), "AndroidApp");
        setContentView(web);
        hideBars();
        if (state != null) web.restoreState(state); else web.loadUrl(START);
    }

    /** 웹 화면에서 부르는 음성: [{text, lang:'ko'|'en'}] 를 차례로 읽어요. */
    private class Bridge {
        @JavascriptInterface
        public void speak(String json) {
            if (!ttsReady) return;
            try {
                JSONArray list = new JSONArray(json);
                for (int i = 0; i < list.length(); i++) {
                    JSONObject o = list.getJSONObject(i);
                    boolean en = "en".equals(o.optString("lang"));
                    Voice v = en ? enVoice : koVoice;
                    if (v != null) tts.setVoice(v); else tts.setLanguage(en ? Locale.US : Locale.KOREAN);
                    tts.setSpeechRate(en ? 0.8f : 0.88f);
                    tts.setPitch(en ? 1.1f : 1.05f);
                    tts.speak(o.optString("text"), i == 0 ? TextToSpeech.QUEUE_FLUSH : TextToSpeech.QUEUE_ADD, null, "u" + i);
                }
            } catch (Exception ignored) { }
        }

        @JavascriptInterface
        public void stop() { if (ttsReady) tts.stop(); }
    }

    /** 기기에 깔린 목소리 중 가장 좋은 것: 인터넷 없이 되는 고품질 음성을 먼저 골라요. */
    private Voice bestVoice(String lang) {
        Voice best = null;
        try {
            for (Voice v : tts.getVoices()) {
                if (v.getLocale() == null || !lang.equals(v.getLocale().getLanguage())) continue;
                if (v.getFeatures() != null && v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) continue;
                if (lang.equals("en") && !"US".equals(v.getLocale().getCountry())) continue;
                if (best == null) { best = v; continue; }
                int score = v.getQuality() - (v.isNetworkConnectionRequired() ? 150 : 0);
                int bestScore = best.getQuality() - (best.isNetworkConnectionRequired() ? 150 : 0);
                if (score > bestScore) best = v;
            }
        } catch (Exception ignored) { }
        return best;
    }

    /** 아이 잠금: 화면 고정(앱 밖으로 나가지 못하게) */
    private class AppBridge {
        @JavascriptInterface
        public void setLocked(boolean on) {
            runOnUiThread(() -> {
                locked = on;
                try { if (on) startLockTask(); else stopLockTask(); } catch (Exception ignored) { }
            });
        }
    }

    private void hideBars() {
        if (android.os.Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.systemBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) hideBars();
    }

    // 뒤로 가기: 앱 안 이전 화면으로, 첫 화면이면 앱 닫기
    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else if (!locked) super.onBackPressed(); // 잠금 중엔 앱이 닫히지 않아요
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (ttsReady) tts.stop();
        web.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        if (tts != null) tts.shutdown();
        web.destroy();
        super.onDestroy();
    }
}
