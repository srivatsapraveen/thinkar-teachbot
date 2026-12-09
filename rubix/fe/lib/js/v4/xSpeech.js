/**
 * xSpeech
 * A unified wrapper around the Web SpeechSynthesis and SpeechRecognition APIs.
 *
 * Features:
 *  - Text-to-speech (speak, pause, resume, stop, list voices)
 *  - Speech-to-text (start/stop listening, continuous mode, interim results)
 *  - Promise-based speak() that resolves when utterance ends
 *  - Cross-browser interim results (desktop Chrome, Chrome Android, Safari)
 *  - Auto-restart on Chrome Android where continuous mode silently stops
 *  - Automatic cleanup on page navigation (pagehide / beforeunload)
 *  - Singleton guard: constructing a new instance always destroys any prior one
 *  - Event callbacks: onResult, onError, onSpeechStart, onSpeechEnd, onListenStart, onListenEnd
 */
class xSpeech {
  constructor(options = {}) {
    // ── Singleton guard ────────────────────────────────────────────────────
    // If a previous xSpeech instance exists on this window (e.g. the user
    // navigated to a new page that also creates one), destroy it first so
    // there are no orphaned voices or recognition sessions.
    if (window.__xSpeechInstance) {
      window.__xSpeechInstance.destroy();
    }
    window.__xSpeechInstance = this;

    // ── SpeechSynthesis setup ──────────────────────────────────────────────
    if (!window.speechSynthesis) {
      console.warn("xSpeech: SpeechSynthesis is not supported in this browser.");
    }
	else{
	  console.warn("xSpeech: SpeechSynthesis is supported in this browser.");
	}
    this._synth = window.speechSynthesis || null;

    // All voices fetched exactly once from the synth; never call getVoices() again.
    this._allVoices = [];
    // Voices filtered to the active language (e.g. "en-IN").
    this._voices = [];

    this._currentUtterance = null;

    // ── SpeechRecognition setup ────────────────────────────────────────────
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      console.warn("xSpeech: SpeechRecognition is not supported in this browser.");
    }
    this._recognition = SR ? new SR() : null;
    this._isListening = false;

    // Whether the caller wants continuous mode (vs the browser's actual support).
    // On mobile Chrome, continuous=true is often ignored; we simulate it by
    // auto-restarting recognition after each onend until stopListening() is called.
    this._wantsContinuous = false;

    // Accumulated final transcript segments across auto-restarts (continuous mode).
    // Each entry is a finalised string from one recognition session.
    this._sessionFinals = [];

    // ── Options / defaults ─────────────────────────────────────────────────
    // Accept a bare country code (e.g. "IN") or a full tag (e.g. "en-IN").
    // When a bare CC is given, default language becomes "en-<CC>".
    const cc = options.cc ? options.cc.toUpperCase() : null;
    const defaultLang = cc
      ? `en-${cc}`
      : (options.lang || "en-US");

    this._options = {
      // TTS defaults
      lang:      defaultLang,
      pitch:     options.pitch    ?? 1,
      rate:      options.rate     ?? 1,
      volume:    options.volume   ?? 1,
      voiceName: options.voiceName || null,  // e.g. "Google US English"

      // STT defaults
      continuous:      options.continuous      ?? false,
      interimResults:  options.interimResults  ?? false,
      maxAlternatives: options.maxAlternatives ?? 1,
    };

    // ── Callbacks ──────────────────────────────────────────────────────────
    /**
     * onResult(finalText, interimText, event)
     *
     *   finalText   – everything confirmed so far this session (including
     *                 text from previous auto-restart cycles in continuous mode).
     *   interimText – current in-progress hypothesis (empty string when none).
     *   event       – the raw SpeechRecognitionEvent.
     *
     * This unified signature works identically on desktop and mobile Chrome:
     * callers just display finalText + interimText and never have to manage
     * their own accumulation buffers or worry about resultIndex quirks.
     */
    this.onResult      = options.onResult      || null;
    this.onError       = options.onError       || null;
    this.onSpeechStart = options.onSpeechStart || null;
    this.onSpeechEnd   = options.onSpeechEnd   || null;
    this.onListenStart = options.onListenStart || null;
    this.onListenEnd   = options.onListenEnd   || null;

    // ── Page-navigation cleanup ────────────────────────────────────────────
    // Bound once so we can remove the exact same function reference later.
    this._boundDestroy = () => this.destroy();

    // pagehide fires reliably on mobile and in bfcache scenarios;
    // beforeunload covers desktop and hard navigations.
    window.addEventListener("pagehide",     this._boundDestroy);
    window.addEventListener("beforeunload", this._boundDestroy);

    // ── Voice loading ──────────────────────────────────────────────────────
    // Fetch voices once; onvoiceschanged fires when they're ready (Chrome/Edge).
    // Safari/Firefox populate synchronously on the first getVoices() call.
    if (this._synth) {
      this._synth.onvoiceschanged = () => this._fetchVoices();
      this._fetchVoices(); // attempt synchronous population
    }

    // ── Wire up recognition events ─────────────────────────────────────────
    if (this._recognition) {
      this._setupRecognition();
    }
  }

  // ── Private helpers ──────────────────────────────────────────────────────

  /**
   * Called at most until _allVoices is populated, then unregisters the handler.
   * Guarantees _synth.getVoices() is only ever called here.
   */
  _fetchVoices() {
    if (!this._synth) return;
    const list = this._synth.getVoices();
    if (!list || list.length === 0) return; // not ready yet — wait for onvoiceschanged

    this._allVoices = list;
    this._synth.onvoiceschanged = null; // unregister; no further calls needed

    this._applyVoiceFilter();
  }

  /**
   * Normalise a voice/recognition language tag so both "en-IN" and "en_IN"
   * styles match. Returns the tag with hyphens, lower-cased: "en-in".
   */
  _normaliseLang(lang) {
    return lang.replace(/_/g, "-").toLowerCase();
  }

  /**
   * Filter _allVoices to those whose language matches _options.lang,
   * handling the underscore/hyphen inconsistency of some mobile browsers.
   * Also selects the first filtered voice if no voiceName is set.
   */
  _applyVoiceFilter() {
    const target = this._normaliseLang(this._options.lang);
    this._voices = this._allVoices.filter(
      (v) => this._normaliseLang(v.lang) === target
    );

    // Auto-select first available voice for this language if none pinned
    if (!this._options.voiceName && this._voices.length > 0) {
      this._options.voiceName = this._voices[0].name;
    }
  }

  /**
   * Resolve the active voice from the already-filtered list.
   * Falls back to first in filtered list, then null.
   */
  _resolveVoice(overrideName) {
    const name = overrideName || this._options.voiceName;
    if (name) {
      const match = this._voices.find((v) => v.name === name);
      if (match) return match;
    }
    return this._voices[0] || null;
  }

  /**
   * Wire all SpeechRecognition event handlers.
   *
   * Interim-result strategy (cross-browser compatible):
   *
   * Desktop Chrome (continuous):
   *   - event.results is a cumulative list across the whole session.
   *   - Finals accumulate at the front; resultIndex marks where new data starts.
   *   - Interim slots at/after resultIndex are replaced each event.
   *   - Strategy: walk ALL results[0..length-1] every event, rebuild both
   *     strings from scratch — this is safe because finals never change.
   *
   * Chrome Android (non-continuous, auto-restarted to fake continuous):
   *   - Each recognition session resets results to a fresh list (resultIndex=0).
   *   - Finals from previous sessions are already in this._sessionFinals.
   *   - We walk results[0..length-1] within the current session, then prepend
   *     this._sessionFinals to get the full accumulated transcript.
   *
   * Both paths emit: onResult(finalText, interimText, event)
   * where finalText is the complete finalised text and interimText is the
   * current live hypothesis. Callers simply concat them for display.
   */
  _setupRecognition() {
    const rec = this._recognition;

    rec.continuous      = this._options.continuous;
    rec.interimResults  = this._options.interimResults;
    rec.maxAlternatives = this._options.maxAlternatives;
    rec.lang            = this._options.lang;

    rec.onstart = (e) => {
      this._isListening = true;
      this.onListenStart && this.onListenStart(e);
    };

    rec.onend = (e) => {
      // Auto-restart if the caller wanted continuous mode but the browser
      // stopped (common on Android Chrome where continuous is not truly supported).
      if (this._wantsContinuous && this._isListening) {
        // _isListening is still true here — we haven't called stopListening().
        // Restart silently; don't fire onListenEnd/onListenStart again.
        try { rec.start(); } catch (_) { /* ignore "already started" race */ }
        return;
      }

      this._isListening = false;
      this.onListenEnd && this.onListenEnd(e);
    };

    rec.onresult = (e) => {
      // Walk the ENTIRE results list from index 0, not just from resultIndex.
      // This is correct on both desktop (cumulative list) and mobile (per-session
      // list where resultIndex is always 0) Chrome.
      let sessionFinal = "";
      let interim      = "";

      for (let i = 0; i < e.results.length; i++) {
        const text = e.results[i][0].transcript;
        if (e.results[i].isFinal) {
          sessionFinal += text;
        } else {
          interim += text;
        }
      }

      // On mobile, each auto-restart is a fresh session; prepend previously
      // finalised text from earlier sessions.
      const fullFinal = this._sessionFinals.join("") + sessionFinal;

      this.onResult && this.onResult(fullFinal, interim, e);
    };

    rec.onspeechend = () => {
      // On mobile Chrome a session often ends mid-stream while still "listening".
      // Flush any pending recognition so we get a final result before onend fires.
      if (this._isListening) {
        try { rec.stop(); } catch (_) { /* ignore */ }
      }
    };

    rec.onerror = (e) => {
      // "no-speech" and "aborted" are benign in continuous/auto-restart mode.
      const benign = ["no-speech", "aborted"];
      if (this._wantsContinuous && benign.includes(e.error)) return;

      this._isListening    = false;
      this._wantsContinuous = false;
      this.onError && this.onError(e.error, e);
    };
  }

  // ── SpeechSynthesis (TTS) API ────────────────────────────────────────────

  /**
   * Speak the given text.
   * Returns a Promise that resolves when speaking ends, or rejects on error.
   * @param {string} text
   * @param {object} [overrides]  - per-call overrides: { lang, pitch, rate, volume, voiceName }
   */
  speak(text, overrides = {}) {
    if (!this._synth) return Promise.reject(new Error("SpeechSynthesis not supported"));
    if (!text)        return Promise.reject(new Error("No text provided"));

    // Cancel any current speech
    this._synth.cancel();

    const opts      = { ...this._options, ...overrides };
    const utterance = new SpeechSynthesisUtterance(text);

    utterance.lang   = opts.lang;
    utterance.pitch  = opts.pitch;
    utterance.rate   = opts.rate;
    utterance.volume = opts.volume;

    const voice = this._resolveVoice(overrides.voiceName);
    if (voice) utterance.voice = voice;

    this._currentUtterance = utterance;

    return new Promise((resolve, reject) => {
      utterance.onstart = (e) => this.onSpeechStart && this.onSpeechStart(e);
      utterance.onend   = (e) => {
        this.onSpeechEnd && this.onSpeechEnd(e);
        resolve(e);
      };
      utterance.onerror = (e) => {
        this.onError && this.onError(e.error, e);
        reject(e);
      };
      this._synth.speak(utterance);
    });
  }

  /** Pause ongoing speech */
  pause() {
    this._synth && this._synth.pause();
  }

  /** Resume paused speech */
  resume() {
    this._synth && this._synth.resume();
  }

  /** Stop and flush the speech queue */
  stop() {
    this._synth && this._synth.cancel();
  }

  /** Whether the synth is currently speaking */
  get isSpeaking() {
    return this._synth ? this._synth.speaking : false;
  }

  /**
   * Returns voices filtered to the active language.
   * (Use getAllVoices() if you need the full unfiltered list.)
   */
  getVoices() {
    return this._voices;
  }

  /** Returns every voice the browser exposes, regardless of language. */
  getAllVoices() {
    return this._allVoices;
  }

  /** Set a specific voice by name (must be within the filtered list) */
  setVoice(voiceName) {
    this._options.voiceName = voiceName;
  }

  /** Update TTS options at runtime. Changing lang re-runs the voice filter. */
  setTTSOptions({ lang, pitch, rate, volume, voiceName } = {}) {
    if (lang !== undefined) {
      this._options.lang      = lang;
      this._options.voiceName = null; // reset pinned voice; filter will pick new default
      this._applyVoiceFilter();
    }
    if (pitch     !== undefined) this._options.pitch     = pitch;
    if (rate      !== undefined) this._options.rate      = rate;
    if (volume    !== undefined) this._options.volume    = volume;
    if (voiceName !== undefined) this._options.voiceName = voiceName;
  }

  // ── SpeechRecognition (STT) API ──────────────────────────────────────────

  /**
   * Start listening for speech.
   *
   * Fires onResult(finalText, interimText, event) as results arrive.
   *
   *   finalText   – all confirmed text so far (including previous auto-restart
   *                 cycles in continuous mode).
   *   interimText – current live hypothesis (empty string when there is none).
   */
  startListening() {
    if (!this._recognition) return console.warn("xSpeech: SpeechRecognition not supported");
    if (this._isListening)  return;

    // Reset accumulated session state for a fresh start.
    this._sessionFinals   = [];
    this._wantsContinuous = this._options.continuous;

    // Re-apply options in case they changed
    this._recognition.continuous     = this._options.continuous;
    this._recognition.interimResults = this._options.interimResults;
    this._recognition.lang           = this._options.lang;

    this._recognition.start();
  }

  /** Stop listening (and cancel any pending auto-restart) */
  stopListening() {
    if (!this._recognition) return;
    this._wantsContinuous = false; // prevent auto-restart in onend
    this._isListening     = false;
    try { this._recognition.stop(); } catch (_) { /* already stopped */ }
  }

  /** Immediately abort recognition (no final result) */
  abortListening() {
    if (!this._recognition) return;
    this._wantsContinuous = false;
    this._isListening     = false;
    try { this._recognition.abort(); } catch (_) { /* already stopped */ }
  }

  /** Whether currently listening */
  get isListening() {
    return this._isListening;
  }

  /** Update STT options at runtime */
  setSTTOptions({ lang, continuous, interimResults, maxAlternatives } = {}) {
    if (lang            !== undefined) this._options.lang            = lang;
    if (continuous      !== undefined) this._options.continuous      = continuous;
    if (interimResults  !== undefined) this._options.interimResults  = interimResults;
    if (maxAlternatives !== undefined) this._options.maxAlternatives = maxAlternatives;
    // Re-wire recognition with new options
    if (this._recognition) this._setupRecognition();
  }

  // ── Convenience ─────────────────────────────────────────────────────────

  /**
   * Listen for one utterance and return a Promise<string> with the final transcript.
   * Useful for one-shot voice commands.
   */
  listenOnce() {
    return new Promise((resolve, reject) => {
      if (!this._recognition) return reject(new Error("SpeechRecognition not supported"));

      const prevResult = this.onResult;
      const prevError  = this.onError;

      const cleanup = () => {
        this.onResult = prevResult;
        this.onError  = prevError;
      };

      this.onResult = (finalText) => {
        // Resolve on the first non-empty final we receive.
        if (finalText) {
          cleanup();
          this.stopListening();
          resolve(finalText.trim());
        }
      };
      this.onError = (err) => {
        cleanup();
        reject(new Error(err));
      };

      // Force single-shot mode for this call
      const prev = {
        continuous:     this._options.continuous,
        interimResults: this._options.interimResults,
      };
      this.setSTTOptions({ continuous: false, interimResults: false });
      this.startListening();
      // Restore options immediately (startListening already snapshotted them)
      this.setSTTOptions(prev);
    });
  }

  // ── Lifecycle ────────────────────────────────────────────────────────────

  /**
   * destroy()
   *
   * Stops all speech output and recognition, removes page-navigation listeners,
   * nulls internal references, and removes this instance from window.__xSpeechInstance.
   *
   * Called automatically on pagehide / beforeunload, and whenever a new xSpeech
   * instance is constructed (singleton guard). Safe to call manually too.
   */
  destroy() {
    // ── Stop TTS ────────────────────────────────────────────────────────────
    if (this._synth) {
      try { this._synth.cancel(); } catch (_) {}
      // Clear the onvoiceschanged handler in case voices hadn't loaded yet
      this._synth.onvoiceschanged = null;
      this._synth = null;
    }
    this._currentUtterance = null;
    this._allVoices        = [];
    this._voices           = [];

    // ── Stop STT ────────────────────────────────────────────────────────────
    this._wantsContinuous = false; // prevent auto-restart in any in-flight onend
    this._isListening     = false;
    if (this._recognition) {
      // Null out all handlers first so no callbacks fire after destroy
      this._recognition.onstart     = null;
      this._recognition.onend       = null;
      this._recognition.onresult    = null;
      this._recognition.onspeechend = null;
      this._recognition.onerror     = null;
      try { this._recognition.abort(); } catch (_) {}
      this._recognition = null;
    }
    this._sessionFinals = [];

    // ── Remove page-navigation listeners ────────────────────────────────────
    if (this._boundDestroy) {
      window.removeEventListener("pagehide",     this._boundDestroy);
      window.removeEventListener("beforeunload", this._boundDestroy);
      this._boundDestroy = null;
    }

    // ── Clear singleton reference ────────────────────────────────────────────
    if (window.__xSpeechInstance === this) {
      window.__xSpeechInstance = null;
    }
  }
}
