_cp = _app.curr_page;

// Initialize page
_cp.init = function () {
  _cp.views.page = './fe/app/24004/mod00/diagnostic/diagnostic_dtl.htm';
  _cp.api.item = '/be/app/24004/api/mod00/diagnostic/';
  if (_cp.params !== '') {
    _app.get(_cp.api.item + _cp.params, function (item_data) {
      _cp.render_page(_cp.views.page, item_data);
      _cp.load();
    });
  } else {
    _cp.render_page(_cp.views.page, '');
    _cp.load();
  }
};

// Load page elements and events
_cp.load = function () {
  languageSelect = document.getElementById("language");
  speakSelect = document.getElementById("speak");
  speechResult = document.getElementById("speechResult");
  speakBox = document.getElementById("speakBox");

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) return;
  recognition = new SpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = false;

  langMap = {
    "en": "en-IN", "kn": "kn-IN", "hi": "hi-IN", "ta": "ta-IN",
    "te": "te-IN", "gu": "gu-IN", "mr": "mr-IN", "bn": "bn-IN", "ml": "ml-IN"
  };

  recognition.lang = "en-IN";
  recognition.onresult = _cp.on.Result;
  recognition.onerror = _cp.on.Error;

  // Bind events
  _app.bind_event('#btnSpeak', 'click', _cp.on.Speak);
  _app.bind_event('#btnStop', 'click', _cp.on.Stop);
  _app.bind_event('#btnClear', 'click', _cp.on.Clear);
  _app.bind_event('#btnPlay', 'click', _cp.on.Play);

  _cp.on.set_voice(speakSelect);
  languageSelect.addEventListener("change", _cp.on.LanguageChange);

  // Show system info initially
  _cp.showSystemInfo();
};

// Populate Speak select
_cp.on.set_voice = function (obj, lang) {
  obj.innerHTML = '';
  const voices = [
    { lang: 'en-IN', name: 'Microsoft Neerja Online (Natural) - English (India) (Preview)' },
    { lang: 'hi-IN', name: 'Microsoft Madhur Online (Natural) - Hindi (India)' },
    { lang: 'kn-IN', name: 'Microsoft Gagan Online (Natural) - Kannada (India)' },
    { lang: 'ta-IN', name: 'Microsoft Pallavi Online (Natural) - Tamil (India)' },
    { lang: 'te-IN', name: 'Microsoft Shruti Online (Natural) - Telugu (India)' },
    { lang: 'gu-IN', name: 'Microsoft Dhwani Online (Natural) - Gujarati (India)' },
    { lang: 'mr-IN', name: 'Microsoft Aditi Online (Natural) - Marathi (India)' },
    { lang: 'bn-IN', name: 'Microsoft Abhijeet Online (Natural) - Bengali (India)' },
    { lang: 'ml-IN', name: 'Microsoft Kavya Online (Natural) - Malayalam (India)' }
  ];
  voices.forEach(v => {
    if (typeof lang === 'undefined' || v.lang === lang) {
      const option = document.createElement('option');
      option.value = v.name;
      option.text = v.name;
      obj.appendChild(option);
    }
  });
};

// Language Change
_cp.on.LanguageChange = function (e) {
  const langKey = e.target.value;
  if (langKey && langMap[langKey]) {
    recognition.lang = langMap[langKey];
    _cp.on.set_voice(speakSelect, langMap[langKey]);
  } else {
    recognition.lang = "en-IN";
    _cp.on.set_voice(speakSelect);
  }
  _cp.showSystemInfo();
};

// Start Recognition
_cp.on.Speak = function (e) {
  e.preventDefault();
  if (!languageSelect.value) {
    _app.msg("Please select a language first");
    return;
  }
  recognition.start();
};

// Stop Recognition
_cp.on.Stop = function (e) {
  e.preventDefault();
  recognition.stop();
};

// Recognition Result
_cp.on.Result = function (event) {
  const transcript = event.results[event.results.length - 1][0].transcript;
  speechResult.value += (speechResult.value ? "\n" : "") + transcript;
  if (speakBox) {
    speakBox.value += (speakBox.value ? "\n" : "") + transcript;
  }
};

// Recognition Error
_cp.on.Error = function (event) {
  console.error("Speech recognition error:", event.error);
  _app.msg("Error: " + event.error);
};

// Clear Speech Output
_cp.on.Clear = function (e) {
  e.preventDefault();
  speechResult.value = "";
  if (speakBox) speakBox.value = "";
};

// Play Speech from Speech Output
_cp.on.Play = function (e) {
  e.preventDefault();
  const textToSpeak = speechResult.value.trim();
  if (!textToSpeak) {
    _app.msg("Please speak something first");
    return;
  }
  const lang = languageSelect.value;
  const voiceName = speakSelect.value;
  const msg = new SpeechSynthesisUtterance(textToSpeak);
  msg.lang = langMap[lang] || "en-IN";
  const voices = speechSynthesis.getVoices();
  const selectedVoice = voices.find(v => v.name === voiceName);
  if (selectedVoice) msg.voice = selectedVoice;
  speechSynthesis.speak(msg);
};

// System Info Display (Digi PIN removed)
// System Info Display (Speak Voices + Window Status removed)
_cp.showSystemInfo = async function () {
  document.getElementById("infoSpeech").textContent = recognition ? "Available" : "Not supported";
  document.getElementById("infoSynthesis").textContent = ('speechSynthesis' in window) ? "Available" : "Not supported";
  document.getElementById("infoOS").textContent = navigator.platform || "-";
  document.getElementById("infoBrowser").textContent = navigator.userAgent;

  if (navigator.connection) {
    const conn = navigator.connection;
    document.getElementById("infoNetwork").textContent = (conn.downlink || "?") + " Mbps, " + (conn.effectiveType || "unknown");
  } else {
    document.getElementById("infoNetwork").textContent = "Not available";
  }

  // Geolocation + IP fallback + Last Updated
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      async pos => {
        const { latitude, longitude } = pos.coords;
        let address = "";
        try {
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const data = await response.json();
          address = data.display_name || "";
        } catch (err) {
          console.warn("Reverse geocoding failed:", err);
        }
        document.getElementById("infoGeo").textContent = address
          ? `${address} (Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)})`
          : `Approx: Lat: ${latitude.toFixed(2)}, Lng: ${longitude.toFixed(2)}`;
        document.getElementById("infoLastDate").textContent = new Date().toLocaleString();
      },
      async err => {
        console.warn("Geolocation failed:", err);
        try {
          const ipRes = await fetch('https://api.ipify.org?format=json');
          const ipData = await ipRes.json();
          const ip = ipData.ip;

          const locRes = await fetch(`https://ipapi.co/${ip}/json/`);
          const locData = await locRes.json();
          const approxLocation = locData.city ? `${locData.city}, ${locData.region}, ${locData.country_name}` : `IP: ${ip}`;

          document.getElementById("infoGeo").textContent = `Location off, Approx: ${approxLocation}`;
          document.getElementById("infoLastDate").textContent = new Date().toLocaleString();
        } catch (ipErr) {
          console.warn("IP fetch or location failed:", ipErr);
          document.getElementById("infoGeo").textContent = "Location off, IP not available";
          document.getElementById("infoLastDate").textContent = new Date().toLocaleString();
        }
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );
  } else {
    document.getElementById("infoGeo").textContent = "Geolocation not supported";
    document.getElementById("infoLastDate").textContent = new Date().toLocaleString();
  }

  document.getElementById("infoSize").textContent = window.innerWidth + " x " + window.innerHeight;
};

// Update info on tab switch or resize
document.addEventListener("visibilitychange", _cp.showSystemInfo);
window.addEventListener("resize", _cp.showSystemInfo);


// Init page
_cp.init();
