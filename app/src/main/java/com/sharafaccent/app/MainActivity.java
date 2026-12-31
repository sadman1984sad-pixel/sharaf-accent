package com.sharafaccent.app;

import android.app.Activity;
import android.os.Bundle;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.content.Intent;
import android.net.Uri;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import java.util.Locale;

public class MainActivity extends Activity {
    private WebView webView;
    private NativeSpeech nativeSpeech;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        webView = new WebView(this);
        webView.setBackgroundColor(0xFF080D27);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(false);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setMediaPlaybackRequiresUserGesture(true);
        nativeSpeech = new NativeSpeech();
        webView.addJavascriptInterface(nativeSpeech, "AndroidTTS");
        webView.setWebChromeClient(new WebChromeClient());
        webView.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if ("http".equals(uri.getScheme()) || "https".equals(uri.getScheme())) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); } catch (Exception ignored) {}
                    return true;
                }
                return false;
            }
        });
        setContentView(webView);
        if (state == null) webView.loadUrl("file:///android_asset/www/index.html");
        else webView.restoreState(state);
    }

    private final class NativeSpeech implements TextToSpeech.OnInitListener {
        private TextToSpeech engine;
        private volatile boolean ready = false;
        private volatile boolean failed = false;

        NativeSpeech() { engine = new TextToSpeech(MainActivity.this, this); }

        @Override public void onInit(int result) {
            ready = result == TextToSpeech.SUCCESS;
            failed = !ready;
            if (ready && engine != null) {
                engine.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                    @Override public void onStart(String utteranceId) { }
                    @Override public void onDone(String utteranceId) {
                        if (utteranceId != null && utteranceId.startsWith("sharaf-radio:")) {
                            try {
                                final int index = Integer.parseInt(utteranceId.substring("sharaf-radio:".length()));
                                if (webView != null) webView.post(() -> webView.evaluateJavascript(
                                    "window.SharafRadioNativeDone && window.SharafRadioNativeDone(" + index + ");", null));
                            } catch (Exception ignored) { }
                        } else if (utteranceId != null && utteranceId.startsWith("sharaf-dialog:")) {
                            try {
                                final int index = Integer.parseInt(utteranceId.substring("sharaf-dialog:".length()));
                                if (webView != null) webView.post(() -> webView.evaluateJavascript(
                                    "window.SharafDialogNativeDone && window.SharafDialogNativeDone(" + index + ");", null));
                            } catch (Exception ignored) { }
                        }
                    }
                    @Override public void onError(String utteranceId) {
                        if (utteranceId != null && utteranceId.startsWith("sharaf-radio:") && webView != null) {
                            webView.post(() -> webView.evaluateJavascript(
                                "window.SharafRadioNativeError && window.SharafRadioNativeError();", null));
                        } else if (utteranceId != null && utteranceId.startsWith("sharaf-dialog:") && webView != null) {
                            webView.post(() -> webView.evaluateJavascript(
                                "window.SharafDialogNativeError && window.SharafDialogNativeError();", null));
                        }
                    }
                });
            }
        }

        @JavascriptInterface public String speak(String text, String languageTag) {
            if (failed || engine == null) return "error";
            if (!ready) return "initializing";
            Locale locale = Locale.forLanguageTag(languageTag == null ? "en-US" : languageTag);
            int availability;
            try { availability = engine.isLanguageAvailable(locale); }
            catch (Exception ex) { return "error"; }
            if (availability == TextToSpeech.LANG_MISSING_DATA) return "language_missing";
            if (availability == TextToSpeech.LANG_NOT_SUPPORTED) return "language_unsupported";
            try {
                int result = engine.setLanguage(locale);
                if (result == TextToSpeech.LANG_MISSING_DATA) return "language_missing";
                if (result == TextToSpeech.LANG_NOT_SUPPORTED) return "language_unsupported";
                int queued = engine.speak(text == null ? "" : text, TextToSpeech.QUEUE_FLUSH, null, "sharaf-accent-tts");
                return queued == TextToSpeech.SUCCESS ? "ready" : "error";
            } catch (Exception ex) { return "error"; }
        }

        @JavascriptInterface public String speakDialogSegment(String text, String languageTag, float speechRate, int segmentIndex) {
            if (failed || engine == null) return "error";
            if (!ready) return "initializing";
            Locale locale = Locale.forLanguageTag(languageTag == null ? "en-US" : languageTag);
            try {
                int availability = engine.isLanguageAvailable(locale);
                if (availability == TextToSpeech.LANG_MISSING_DATA) return "language_missing";
                if (availability == TextToSpeech.LANG_NOT_SUPPORTED) return "language_unsupported";
                int languageResult = engine.setLanguage(locale);
                if (languageResult == TextToSpeech.LANG_MISSING_DATA) return "language_missing";
                if (languageResult == TextToSpeech.LANG_NOT_SUPPORTED) return "language_unsupported";
                engine.setSpeechRate(Math.max(0.65f, Math.min(1.4f, speechRate)));
                int queued = engine.speak(text == null ? "" : text, TextToSpeech.QUEUE_FLUSH, null, "sharaf-dialog:" + segmentIndex);
                return queued == TextToSpeech.SUCCESS ? "ready" : "error";
            } catch (Exception ex) { return "error"; }
        }

        @JavascriptInterface public String speakWithRate(String text, String languageTag, float speechRate) {
            if (failed || engine == null) return "error";
            if (!ready) return "initializing";
            try {
                float safeRate = Math.max(0.65f, Math.min(1.4f, speechRate));
                engine.setSpeechRate(safeRate);
                return speak(text, languageTag);
            } catch (Exception ex) { return "error"; }
        }

        @JavascriptInterface public String speakRadioSegment(String text, String languageTag, float speechRate, int segmentIndex) {
            if (failed || engine == null) return "error";
            if (!ready) return "initializing";
            Locale locale = Locale.forLanguageTag(languageTag == null ? "en-US" : languageTag);
            try {
                int availability = engine.isLanguageAvailable(locale);
                if (availability == TextToSpeech.LANG_MISSING_DATA) return "language_missing";
                if (availability == TextToSpeech.LANG_NOT_SUPPORTED) return "language_unsupported";
                int languageResult = engine.setLanguage(locale);
                if (languageResult == TextToSpeech.LANG_MISSING_DATA) return "language_missing";
                if (languageResult == TextToSpeech.LANG_NOT_SUPPORTED) return "language_unsupported";
                engine.setSpeechRate(Math.max(0.65f, Math.min(1.4f, speechRate)));
                int queued = engine.speak(text == null ? "" : text, TextToSpeech.QUEUE_FLUSH, null, "sharaf-radio:" + segmentIndex);
                return queued == TextToSpeech.SUCCESS ? "ready" : "error";
            } catch (Exception ex) { return "error"; }
        }

        @JavascriptInterface public void stop() {
            if (engine != null) try { engine.stop(); } catch (Exception ignored) {}
        }

        void release() {
            if (engine != null) { engine.stop(); engine.shutdown(); engine = null; }
        }
    }

    @Override protected void onSaveInstanceState(Bundle out) {
        if (webView != null) webView.saveState(out);
        super.onSaveInstanceState(out);
    }

    @Override public void onBackPressed() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }

    @Override protected void onDestroy() {
        if (nativeSpeech != null) nativeSpeech.release();
        if (webView != null) {
            webView.loadUrl("about:blank");
            webView.stopLoading();
            webView.destroy();
        }
        super.onDestroy();
    }
}