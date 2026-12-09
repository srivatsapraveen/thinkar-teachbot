_cp = _app.curr_page;

//$.getScript('/fe/rubix/lib/js/v4/xSpeech.js?4');

// Initialize page
_cp.init = function () {
  if (_app.isMobileUI) _cp.views.page = './fe/app/00/mod01/diagnostic/xAudioRec-mob.htm';
  else _cp.views.page = './fe/app/00/mod01/diagnostic/xAudioRec-web.htm';
  _cp.render_page(_cp.views.page, '');

  _cp.load();

}


_cp.load = function () {	
	// ─── DOM refs ─────────────────────────────────────────────────────────────────
	const badgeMode         = document.getElementById('badge-mode');
	const phaseRecord       = document.getElementById('phase-record');
	const phaseReview       = document.getElementById('phase-review');
	const phaseResult       = document.getElementById('phase-result');
	const phaseLoading      = document.getElementById('phase-loading');
	const alertArea         = document.getElementById('alert-area');

	const btnRecord         = document.getElementById('btn-record');
	const recordHint        = document.getElementById('record-hint');
	const recordingControls = document.getElementById('recording-controls');
	const btnStopRecord     = document.getElementById('btn-stop-record');
	const recTimer          = document.getElementById('rec-timer');

	const audioPlayer       = document.getElementById('audio-player');
	const btnSend           = document.getElementById('btn-send');
	const btnDiscard        = document.getElementById('btn-discard');

	const transcriptBox     = document.getElementById('transcript-box');
	const resultBadge       = document.getElementById('result-source-badge');
	const btnCopy           = document.getElementById('btn-copy');
	const btnNew            = document.getElementById('btn-new');

	const langSelect        = document.getElementById('lang-select');
	const serverUrl         = document.getElementById('server-url');

	// ─── Language map ─────────────────────────────────────────────────────────────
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
	  'pa-in': 'Punjabi (India)',
	  'or-in': 'Odia (India)',
	  'as-in': 'Assamese (India)',
	};

	// ─── State ────────────────────────────────────────────────────────────────────
	let mediaRecorder       = null;
	let audioChunks         = [];
	let audioBlob           = null;
	let nativeRecognition   = null;
	let nativeTranscript    = '';
	let nativeFinished      = false;  // true once onend fires (success or error)
	let nativeFailed        = false;  // true if onerror fired or onend with no results
	let timerInterval       = null;
	let elapsedSeconds      = 0;
	let micStream           = null;

	// Waveform
	let audioCtx            = null;
	let analyser            = null;
	let waveAnimFrame       = null;

	// ─── Browser capability ───────────────────────────────────────────────────────
	// No UA sniffing — just check the API exists; runtime behaviour decides the rest.
	const hasNativeSR = !!(window.SpeechRecognition || window.webkitSpeechRecognition);

	// Always start grey — colour is set at runtime once STT succeeds or fails
	badgeMode.style.background = '#6c757d';
	badgeMode.title            = hasNativeSR ? 'Detecting…' : 'No browser STT — will use server';

	// ─── Phase switching ──────────────────────────────────────────────────────────
	function showPhase(name) {
	  phaseRecord.classList.add('d-none');
	  phaseReview.classList.add('d-none');
	  phaseResult.classList.add('d-none');
	  phaseLoading.classList.add('d-none');
	  alertArea.innerHTML = '';
	  document.getElementById('phase-' + name).classList.remove('d-none');
	}

	// ─── Alert helper ─────────────────────────────────────────────────────────────
	function showAlert(msg, type = 'danger') {
	  alertArea.innerHTML = `
		<div class="alert alert-${type} alert-dismissible py-2 small mb-0" role="alert">
		  ${msg}
		  <button type="button" class="btn-close btn-sm" data-bs-dismiss="alert"></button>
		</div>`;
	}

	// ─── Timer ────────────────────────────────────────────────────────────────────
	function startTimer() {
	  elapsedSeconds = 0;
	  recTimer.textContent = '0:00';
	  timerInterval = setInterval(() => {
		elapsedSeconds++;
		const m = Math.floor(elapsedSeconds / 60);
		const s = String(elapsedSeconds % 60).padStart(2, '0');
		recTimer.textContent = `${m}:${s}`;
	  }, 1000);
	}

	function stopTimer() {
	  clearInterval(timerInterval);
	  timerInterval = null;
	}

	// ─── Badge helpers ────────────────────────────────────────────────────────────
	function markSTTFailed(reason) {
	  badgeMode.style.background = '#ffc107'; // Bootstrap warning amber
	  badgeMode.title            = reason || 'Server-side Whisper (fallback)';
	}

	function markSTTActive() {
	  badgeMode.style.background = '#198754'; // Bootstrap success green
	  badgeMode.title            = 'Browser STT active';
	}

	// ─── Native browser STT (runs silently in parallel with MediaRecorder) ────────
	function startNativeSR() {
	  if (!hasNativeSR) return;

	  nativeTranscript = '';
	  nativeFinished   = false;
	  nativeFailed     = false;

	  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
	  nativeRecognition = new SR();
	  nativeRecognition.continuous     = true;
	  nativeRecognition.interimResults = false; // finals only — we just need the text
	  nativeRecognition.lang           = langSelect.value || 'en-IN';

	  nativeRecognition.onresult = (e) => {
		// First result proves STT is actually working — go green now
		markSTTActive();
		for (let i = e.resultIndex; i < e.results.length; i++) {
		  if (e.results[i].isFinal) {
			nativeTranscript += (nativeTranscript ? ' ' : '') + e.results[i][0].transcript;
		  }
		}
	  };

	  nativeRecognition.onend = () => {
		// onend with no transcript means recognition ran but captured nothing → fallback
		if (!nativeTranscript.trim()) {
		  nativeFailed = true;
		  markSTTFailed('No results from browser STT');
		}
		nativeFinished = true;
	  };

	  nativeRecognition.onerror = (e) => {
		console.warn('Native STT error:', e.error);
		nativeFailed   = true;
		nativeFinished = true;
		markSTTFailed(e.error);
	  };

	  try { nativeRecognition.start(); } catch (e) {
		console.warn('Native STT could not start:', e);
		nativeFailed   = true;
		nativeFinished = true;
		markSTTFailed('STT unavailable');
	  }
	}

	function stopNativeSR() {
	  if (nativeRecognition) {
		try { nativeRecognition.stop(); } catch (_) {}
		// Don't null it yet — let onend fire to finalise nativeFinished / nativeFailed
	  }
	}

	// ─── Waveform ─────────────────────────────────────────────────────────────────
	function startWaveform(stream) {
	  const canvas = document.getElementById('waveform');
	  const ctx    = canvas.getContext('2d');

	  const resize = () => { canvas.width = canvas.offsetWidth; };
	  resize();

	  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
	  analyser = audioCtx.createAnalyser();
	  analyser.fftSize               = 256;
	  analyser.smoothingTimeConstant = 0.6;

	  const source = audioCtx.createMediaStreamSource(stream);
	  source.connect(analyser);

	  const bufferLen = analyser.frequencyBinCount; // 128
	  const dataArray = new Uint8Array(bufferLen);

	  const BAR_COUNT = 40;  // number of bars shown
	  const GAP       = 2;   // px gap between bars
	  const IDLE_H    = 3;   // px height when silent
	  const THRESHOLD = 10;  // amplitude below which we treat as silence

	  function draw() {
		waveAnimFrame = requestAnimationFrame(draw);
		analyser.getByteFrequencyData(dataArray);

		const W = canvas.width;
		const H = canvas.height;

		ctx.clearRect(0, 0, W, H);

		let sum = 0;
		for (let i = 0; i < bufferLen; i++) sum += dataArray[i];
		const avg    = sum / bufferLen;
		const silent = avg < THRESHOLD;

		const barW    = (W - GAP * (BAR_COUNT - 1)) / BAR_COUNT;
		const step    = Math.floor(bufferLen / BAR_COUNT);
		const centerY = H / 2;

		for (let i = 0; i < BAR_COUNT; i++) {
		  const binVal = dataArray[i * step] || 0;
		  const norm   = binVal / 255;

		  const maxH = H * 0.85;
		  const barH = silent ? IDLE_H : Math.max(IDLE_H, norm * maxH);

		  const x = i * (barW + GAP);
		  const y = centerY - barH / 2;

		  ctx.fillStyle = silent ? '#adb5bd' : `rgba(220,53,69,${0.4 + norm * 0.6})`;
		  ctx.beginPath();
		  ctx.roundRect(x, y, barW, barH, 2);
		  ctx.fill();
		}
	  }

	  draw();
	}

	function stopWaveform() {
	  if (waveAnimFrame) { cancelAnimationFrame(waveAnimFrame); waveAnimFrame = null; }
	  if (audioCtx)      { audioCtx.close(); audioCtx = null; analyser = null; }

	  const canvas = document.getElementById('waveform');
	  canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
	}

	// ─── MediaRecorder ────────────────────────────────────────────────────────────
	async function startRecording() {
	  try {
		micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
	  } catch (e) {
		showAlert('<i class="bi bi-mic-mute-fill me-1"></i>Microphone access denied.');
		return;
	  }

	  const mimeType =
		MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' :
		MediaRecorder.isTypeSupported('audio/webm')             ? 'audio/webm' : '';

	  mediaRecorder = new MediaRecorder(micStream, mimeType ? { mimeType } : {});
	  audioChunks   = [];

	  mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) audioChunks.push(e.data); };

	  mediaRecorder.onstart = () => {
		btnRecord.disabled = true;
		recordHint.classList.add('d-none');
		recordingControls.classList.remove('d-none');
		startTimer();
		startNativeSR();
		startWaveform(micStream);
	  };

	  mediaRecorder.onstop = () => {
		stopTimer();
		stopWaveform();
		micStream.getTracks().forEach(t => t.stop());

		audioBlob = new Blob(audioChunks, { type: mediaRecorder.mimeType || 'audio/webm' });
		audioPlayer.src = URL.createObjectURL(audioBlob);

		btnRecord.disabled = false;
		recordHint.classList.remove('d-none');
		recordingControls.classList.add('d-none');

		showPhase('review');
	  };

	  mediaRecorder.start();
	}

	function stopRecording() {
	  stopNativeSR();
	  stopWaveform();
	  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
		mediaRecorder.stop();
	  }
	}

	// ─── Send / transcribe ────────────────────────────────────────────────────────
	async function sendForTranscription() {
	  showPhase('loading');

	  // Wait briefly for nativeSR onend to fire if it hasn't yet
	  if (hasNativeSR && !nativeFinished) {
		await new Promise(r => setTimeout(r, 600));
	  }

	  // Path A: browser STT ran and produced a transcript → use it directly
	  if (hasNativeSR && !nativeFailed && nativeTranscript.trim()) {
		showResult(nativeTranscript.trim(), 'Browser STT', 'success');
		return;
	  }

	  // Path B: native STT failed or returned nothing → fall back to Whisper server

	  const formData = new FormData();
	  formData.append('audio', audioBlob, 'recording.webm');

	  const lang    = langSelect.value ? langSelect.value.split('-')[0] : '';
	  const baseUrl = serverUrl.value.replace(/\/$/, '');
	  const url     = `${baseUrl}/transcribe${lang ? `?language=${lang}` : ''}`;

	  try {
		const res = await fetch(url, { method: 'POST', body: formData });
		if (!res.ok) {
		  const err = await res.json().catch(() => ({ detail: res.statusText }));
		  throw new Error(err.detail || res.statusText);
		}
		const data  = await res.json();
		const label = `Whisper server${data.language ? ' · ' + data.language : ''}`;
		showResult(data.text, label, 'primary');
	  } catch (e) {
		showPhase('review');
		showAlert(`<i class="bi bi-exclamation-triangle-fill me-1"></i>Server error: ${e.message}`);
	  }
	}

	function showResult(text, sourceLabel, badgeColor) {
	  transcriptBox.textContent = text;
	  resultBadge.className     = `badge bg-${badgeColor} ms-auto`;
	  resultBadge.textContent   = sourceLabel;
	  showPhase('result');
	}

	// ─── Copy ─────────────────────────────────────────────────────────────────────
	btnCopy.addEventListener('click', async () => {
	  try {
		await navigator.clipboard.writeText(transcriptBox.textContent);
		btnCopy.innerHTML = '<i class="bi bi-check2 me-1"></i>Copied!';
		setTimeout(() => { btnCopy.innerHTML = '<i class="bi bi-clipboard me-1"></i>Copy'; }, 1800);
	  } catch (_) {
		showAlert('Could not copy to clipboard.');
	  }
	});

	// ─── Button wiring ────────────────────────────────────────────────────────────
	btnRecord.addEventListener('click', startRecording);
	btnStopRecord.addEventListener('click', stopRecording);

	btnDiscard.addEventListener('click', () => {
	  audioPlayer.src  = '';
	  audioBlob        = null;
	  nativeTranscript = '';
	  nativeFailed     = false;
	  showPhase('record');
	});

	btnSend.addEventListener('click', sendForTranscription);

	btnNew.addEventListener('click', () => {
	  audioPlayer.src           = '';
	  audioBlob                 = null;
	  nativeTranscript          = '';
	  nativeFailed              = false;
	  transcriptBox.textContent = '';
	  showPhase('record');
	});
	
}

_cp.init();
