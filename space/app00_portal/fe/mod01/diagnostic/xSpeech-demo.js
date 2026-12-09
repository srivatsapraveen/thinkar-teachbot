_cp = _app.curr_page;

//$.getScript('/fe/rubix/lib/js/v4/xSpeech.js?4');

// Initialize page
_cp.init = function () {
  if (_app.isMobileUI) _cp.views.page = './fe/app/00/mod01/diagnostic/xSpeech-mob.htm';
  else _cp.views.page = './fe/app/00/mod01/diagnostic/xSpeech-web.htm';

  _cp.render_page(_cp.views.page, '');

  _cp.load();

}


_cp.load = function () {
	// ─────────────────────────────────────────────────────────────────────────────
	// Browser detection (for the info note only — not used to gate behaviour)
	// ─────────────────────────────────────────────────────────────────────────────
	const ua       = navigator.userAgent;
	const isMobile = /Mobi|Android/i.test(ua);
	const isEdge   = /Edg\//.test(ua);
	const isChrome = /Chrome\//.test(ua) && !isEdge;
	const isSafari = /Safari\//.test(ua) && !isChrome && !isEdge;

	const noteEl = document.getElementById('browserNote');
	if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
	  noteEl.textContent = '⚠ SpeechRecognition is not available in this browser. Try Chrome.';
	} else if (isMobile && (isChrome || isEdge)) {
	  noteEl.innerHTML =
		'<strong>Chrome/Edge Android detected.</strong> ' +
		'Continuous mode is simulated via auto-restart — xSpeech handles this transparently. ' +
		'Each silence triggers a session restart; accumulated text is preserved.';
	} else if (isSafari) {
	  noteEl.innerHTML =
		'<strong>Safari detected.</strong> ' +
		'Interim results may not be supported. Final-only mode is used automatically.';
	} else {
	  noteEl.innerHTML =
		'<strong>Desktop Chrome / Edge detected.</strong> ' +
		'True continuous mode is available. Interim results stream in real time.';
	}

	// ─────────────────────────────────────────────────────────────────────────────
	// Feature flags
	// ─────────────────────────────────────────────────────────────────────────────

	/**
	 * VOICE_SELECT — when false, the voice dropdown is hidden and no voice is
	 * pinned on speak(). The browser picks the best voice for the selected language
	 * automatically. This works more reliably on Chrome (avoids online-only voices)
	 * and on Edge (avoids voice assignment failures).
	 * Set to true to restore manual voice selection.
	 */
	const VOICE_SELECT = false;


	const speech = new xSpeech({
	  cc: "IN",
	  interimResults: true,

	  onSpeechStart: () => setStatus('ttsStatus', 'speaking…', 'active'),
	  onSpeechEnd:   () => setStatus('ttsStatus', 'done', ''),

	  onListenStart: () => {
		setStatus('sttStatus', '<span class="pulse"></span>listening…', 'active');
		document.getElementById('btnListen').disabled     = true;
		document.getElementById('btnStopListen').disabled = false;
	  },

	  onListenEnd: () => {
		setStatus('sttStatus', 'stopped', '');
		document.getElementById('btnListen').disabled     = false;
		document.getElementById('btnStopListen').disabled = true;
	  },

	  onError: (err) => {
		setStatus('ttsStatus', `error: ${err}`, 'error');
		setStatus('sttStatus', `error: ${err}`, 'error');
		document.getElementById('btnListen').disabled     = false;
		document.getElementById('btnStopListen').disabled = true;
	  },

	  /**
	   * onResult(finalText, interimText)
	   *
	   * xSpeech has already done all the cross-browser normalisation:
	   *   - On desktop Chrome: iterates the full cumulative results list each event.
	   *   - On Android Chrome: accumulates finals across auto-restart sessions.
	   *   - On both: interimText is the current live hypothesis or "".
	   *
	   * Here we simply render final + interim into the transcript box.
	   */
	  onResult: (finalText, interimText) => {
		renderTranscript(finalText, interimText);
	  },
	});

	// ─────────────────────────────────────────────────────────────────────────────
	// Helpers
	// ─────────────────────────────────────────────────────────────────────────────

	// Ensure transcript starts empty so the CSS :empty placeholder is visible
	document.getElementById('transcript').innerHTML = '';

	function setStatus(id, html, cls) {
	  const el = document.getElementById(id);
	  el.innerHTML = html;
	  el.className = 'status' + (cls ? ' ' + cls : '');
	}

	function clearTranscript() {
	  const box = document.getElementById('transcript');
	  box.innerHTML = '';
	  box.classList.add('is-empty');
	}

	function renderTranscript(finalText, interimText) {
	  if (!finalText && !interimText) return;

	  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
	  const box = document.getElementById('transcript');
	  box.classList.remove('is-empty');
	  box.innerHTML =
		(finalText   ? `<span class="t-final">${esc(finalText)}</span>`            : '') +
		(interimText ? `<span class="t-interim"> ${esc(interimText)}</span>` : '');
	}

	// ─────────────────────────────────────────────────────────────────────────────
	// Language display name mapping
	// Normalised to hyphen form (kn-IN); covers underscore variants from mobile.
	// ─────────────────────────────────────────────────────────────────────────────
	const LANG_NAMES = {
	  'en-in': 'English (India)',
	  'hi-in': 'Hindi (India)',
	  'ta-in': 'Tamil (India)',
	  'te-in': 'Telugu (India)',
	  'kn-in': 'Kannada (India)',
	  'ml-in': 'Malayalam (India)',
	  'mr-in': 'Marathi (India)',
	  'bn-in': 'Bengali (India)',
	  'gu-in': 'Gujarati (India)',
	};

	/*
	  'pa-in': 'Punjabi (India)',
	  'or-in': 'Odia (India)',
	  'as-in': 'Assamese (India)',
	  'ur-in': 'Urdu (India)',
	  'sd-in': 'Sindhi (India)',
	
	*/
	/** Normalise kn_IN → kn-IN, lower-cased */
	function normLang(code) {
	  return code.replace(/_/g, '-').toLowerCase();
	}

	/** Look up a display name; fall back to the raw code if unmapped */
	function langLabel(code) {
	  return LANG_NAMES[normLang(code)] || code;
	}

	// ─────────────────────────────────────────────────────────────────────────────
	// Language selects — built from voices that have country code IN
	// Only includes languages present in LANG_NAMES (unmapped codes are excluded).
	// When VOICE_SELECT is false, both selects are populated directly from LANG_NAMES.
	// ─────────────────────────────────────────────────────────────────────────────
	function populateLangSelects() {
	  let langs;

	  if (!VOICE_SELECT) {
		// Use LANG_NAMES directly — no dependency on installed voices
		langs = Object.keys(LANG_NAMES).map(k => {
		  // Reconstruct canonical mixed-case form e.g. "en-in" → "en-IN"
		  const parts = k.split('-');
		  return parts[0] + '-' + parts[1].toUpperCase();
		});
	  } else {
		// Filter installed voices to those with country code IN that are mapped
		const allVoices = speech.getAllVoices();
		const seen      = new Set();
		langs           = [];
		allVoices.forEach(v => {
		  const norm = normLang(v.lang);
		  const cc   = norm.split('-')[1];
		  if (cc === 'in' && !seen.has(norm) && LANG_NAMES[norm]) {
			seen.add(norm);
			langs.push(v.lang.replace(/_/g, '-'));
		  }
		});
	  }

	  // Sort: en-IN first, then alphabetically by display name
	  langs.sort((a, b) => {
		if (normLang(a) === 'en-in') return -1;
		if (normLang(b) === 'en-in') return  1;
		return langLabel(a).localeCompare(langLabel(b));
	  });

	  ['ttsLang', 'sttLang'].forEach(id => {
		const sel     = document.getElementById(id);
		const current = sel.value;
		sel.innerHTML = '';
		langs.forEach(code => {
		  const o       = document.createElement('option');
		  o.value       = code;
		  o.textContent = langLabel(code);
		  if (normLang(code) === normLang(current || 'en-IN')) o.selected = true;
		  sel.appendChild(o);
		});
		if (langs.length === 0) {
		  const o = document.createElement('option');
		  o.value = 'en-IN';
		  o.textContent = 'English (India)';
		  sel.appendChild(o);
		}
	  });
	}

	// ─────────────────────────────────────────────────────────────────────────────
	// Preferred default voices — first match for the active language wins.
	// Add more entries here as needed; order determines priority.
	// ─────────────────────────────────────────────────────────────────────────────
	const PREFERRED_VOICES = [
	  'Microsoft Neerja Online (Natural) - English (India)',
	  'Microsoft Heera - English (India)',
	  'Microsoft ಸಪ್ನಾ Online (Natural) - Kannada (India)',
	];

	// ─────────────────────────────────────────────────────────────────────────────
	// Voices — populated after voices are ready
	// ─────────────────────────────────────────────────────────────────────────────
	function populateVoices() {
	  const lang = document.getElementById('ttsLang').value;
	  speech.setTTSOptions({ lang });

	  if (!VOICE_SELECT) return; // voice column is hidden — nothing more to do

	  const voices = speech.getVoices();

	  // Pick default: first PREFERRED_VOICES match available for this language,
	  // otherwise the first voice in the filtered list.
	  const preferred    = PREFERRED_VOICES.find(name => voices.some(v => v.name === name));
	  const defaultVoice = preferred || (voices[0] ? voices[0].name : '');
	  if (defaultVoice) speech.setVoice(defaultVoice);

	  const sel = document.getElementById('voiceSelect');
	  sel.innerHTML = '<option value="">Default</option>';
	  voices.forEach(v => {
		const o = document.createElement('option');
		o.value       = v.name;
		o.textContent = `${v.name} (${v.lang})`;
		if (v.name === defaultVoice) o.selected = true;
		sel.appendChild(o);
	  });
	}

	function onVoicesReady() {
	  populateLangSelects();
	  populateVoices();
	  // Hide voice column if not needed — done here so it's after DOM is ready
	  if (!VOICE_SELECT) {
		document.getElementById('voiceSelectCol').style.display = 'none';
	  }
	}

	// xSpeech owns window.speechSynthesis.onvoiceschanged internally.
	// Poll until _allVoices is populated (resolves in one tick on Firefox/Safari,
	// after onvoiceschanged fires on Chrome — typically <100 ms).
	(function waitForVoices() {
	  if (speech.getAllVoices().length > 0) {
		onVoicesReady();
	  } else {
		setTimeout(waitForVoices, 50);
	  }
	})();

	// Re-filter voices when TTS language changes
	document.getElementById('ttsLang').addEventListener('change', populateVoices);

	// Update STT language when changed
	document.getElementById('sttLang').addEventListener('change', () => {
	  speech.setSTTOptions({ lang: document.getElementById('sttLang').value });
	});

	// ─────────────────────────────────────────────────────────────────────────────
	// Range sliders
	// ─────────────────────────────────────────────────────────────────────────────
	['rate', 'pitch', 'vol'].forEach(id => {
	  const range = document.getElementById(id + 'Range');
	  const label = document.getElementById(id + 'Val');
	  range.addEventListener('input', () =>
		label.textContent = parseFloat(range.value).toFixed(2).replace(/\.?0+$/, '')
	  );
	});

	// ─────────────────────────────────────────────────────────────────────────────
	// TTS buttons
	// ─────────────────────────────────────────────────────────────────────────────
	document.getElementById('btnSpeak').addEventListener('click', () => {
	  speech.speak(document.getElementById('ttsText').value.trim(), {
		voiceName: VOICE_SELECT ? (document.getElementById('voiceSelect').value || null) : null,
		rate:      parseFloat(document.getElementById('rateRange').value),
		pitch:     parseFloat(document.getElementById('pitchRange').value),
		volume:    parseFloat(document.getElementById('volRange').value),
	  }).catch(e => setStatus('ttsStatus', String(e), 'error'));
	});

	document.getElementById('btnPause') .addEventListener('click', () => speech.pause());
	document.getElementById('btnResume').addEventListener('click', () => speech.resume());
	document.getElementById('btnStop')  .addEventListener('click', () => speech.stop());

	// ─────────────────────────────────────────────────────────────────────────────
	// STT buttons
	// ─────────────────────────────────────────────────────────────────────────────
	document.getElementById('btnListen').addEventListener('click', () => {
	  const continuous = document.getElementById('sttMode').value === 'continuous';
	  const interim    = document.getElementById('interimCheck').checked;

	  // On mobile, Android Chrome's auto-restart fires onResult with the full
	  // accumulated finalText each session. Showing interim on top causes the
	  // "hi my hi my name..." duplication pattern — suppress it on mobile.
	  const useInterim = interim && !isMobile;

	  speech.setSTTOptions({ continuous, interimResults: useInterim });
	  // Don't wipe the box here — user may have WSR content they want to keep
	  // until they explicitly clear it.

	  if (!continuous) {
		// listenOnce() — promise resolves with the final transcript
		speech.listenOnce()
		  .then(t  => { renderTranscript(t, ''); setStatus('sttStatus', 'done', ''); })
		  .catch(e => setStatus('sttStatus', `error: ${e.message}`, 'error'));
	  } else {
		speech.startListening();
	  }
	});

	document.getElementById('btnStopListen').addEventListener('click', () => {
	  speech.stopListening();
	});

	document.getElementById('btnClear').addEventListener('click', () => {
	  clearTranscript();
	});

}

_cp.init();
