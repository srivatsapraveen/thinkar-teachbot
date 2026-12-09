_cp = _app.curr_page;

// Initialize page
_cp.init = function () {
  _cp.views.page = './fe/app/00/mod01/diagnostic/diagnostic_dtl.htm';
  _cp.render_page(_cp.views.page, '');
  _cp.load();
  
  _app.bind_event('#btnDebug','click',_cp.on.showDebug);
  _app.bind_event('#btnSpeech','click',_cp.on.showSpeech);
  _app.bind_event('#btnSystem','click',_cp.on.showSystem);
  
  _cp.on.showSystem();
  /* No backend functionality for now.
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
  */
  
};

_cp.on.showSystem = function () {
	$('#infoSpeech').addClass('d-none');   // hides
	$('#infoSystem').removeClass('d-none'); // shows
	$('#infoDebug').addClass('d-none');   // hides
}

_cp.on.showSpeech = function () {
	$('#infoSystem').addClass('d-none');   // hides
	$('#infoSpeech').removeClass('d-none'); // shows
	$('#infoDebug').addClass('d-none');   // hides
}

_cp.on.showDebug = function () {
	$('#infoSystem').addClass('d-none');   // hides
	$('#infoSpeech').addClass('d-none'); // shows
	$('#infoDebug').removeClass('d-none');   // hides
}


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
    "te": "te-IN", "gu": "gu-IN", "mr": "mr-IN", "bn": "bn-IN", "ml": "ml-IN",
	"as": "as-IN","or": "or-IN","pa": "pa-IN",
  };

  recognition.lang = "en-IN";
  recognition.onresult = _cp.on.Result;
  recognition.onerror = _cp.on.Error;

  // Bind events
  _app.bind_event('#btnSpeak', 'click', _cp.on.Speak);
  _app.bind_event('#btnStop', 'click', _cp.on.Stop);
  _app.bind_event('#btnClear', 'click', _cp.on.Clear);
  _app.bind_event('#btnPlay', 'click', _cp.on.Play);

  //_cp.on.set_voice(speakSelect,'en-IN');
  languageSelect.addEventListener("change", _cp.on.LanguageChange);

  // Show system info initially
  _cp.showSystemInfo();
};

_cp.on.popMyVoices = function(){
	supLang = []
	//const supLang = _cp.on.getlangVoices(_app.curr_ses.app["languages"]);
	supLang = ["en-IN", "kn-IN", "hi-IN","ta-IN","te-IN","gu-IN", "mr-IN", "bn-IN", "ml-IN", "as-IN", "or-IN", "pa-IN",
			"en_IN", "kn_IN", "hi_IN","ta_IN", "te_IN","gu_IN"];
	//supLang = ["en-IN", "kn-IN","ta-IN","hi-IN", "en_IN", "kn_IN","ta_IN","hi_IN"];
	console.log('My voices : ' + my_voices.length);
	if (my_voices.length === 0){		
		voices = synth.getVoices();
		console.log('Loading :' + voices.length);
		$("#speak_lang").empty();
		for (let i = 0; i < voices.length; i++) {
			if (voices[i].lang.includes("IN")) {
			  console.log(voices[i].lang);
			}
			
			if (supLang.includes(voices[i].lang)) {
				//console.log('Filtered : voice : ' + voices[i].name + '|' + voices[i].lang);
				my_voices.push(voices[i]);
				$("#speak").append($("<option />").val(voices[i].name).text(voices[i].name));
			}
		}

		//$('#speak_lang').val('Microsoft Heera - English (India)');
	}
	else{
		//Load from already loaded voices!!!
		$("#speak_lang").empty();
		for (let i = 0; i < my_voices.length; i++) {
			if (supLang.includes(my_voices[i].lang)) {
				console.log('Cached : voice : ' + my_voices[i].name + '|' + my_voices[i].lang);				
				$("#speak").append($("<option />").val(my_voices[i].name).text(my_voices[i].name));
			}
		}		
	}

	$("#speak").val($("#speak option:first").val());	
	console.log('Done');
	speechSynthesis.onvoiceschanged = null;
}

console.log('Synthesising Speech');
var synth = window.speechSynthesis;
speechSynthesis.onvoiceschanged = _cp.on.popMyVoices
var my_voices = [];
//_cp.on.popMyVoices();

// Populate Speak select
_cp.on.set_voice = function (obj, lang) {
  obj.innerHTML = '';
  /*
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
  */
  voices.forEach(v => {
    if (typeof lang === 'undefined' || v.lang === lang) {
      const option = document.createElement('option');
      option.value = v.name;
      option.text = v.name;
      obj.appendChild(option);
    }
  });
  
  $("#speak").val($("#speak option:first").val());	
  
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
	_app.log('listening...');
  const transcript = event.results[event.results.length - 1][0].transcript;
  speechResult.value += (speechResult.value ? "\n" : "") + transcript;
  if (speakBox) {
    speakBox.value += (speakBox.value ? "\n" : "") + transcript;
  }
};

// Recognition Error
_cp.on.Error = function (event) {
  

  if (event.error === "network") {
    // Show error state
    //statusIcon.classList.add("error"); // e.g., red icon
    //statusMessage.textContent = "Network issue, retrying…";
	console.error("Speech recognition error:", event.error);

    // Try restarting recognition
    recognition.stop();
    setTimeout(() => recognition.start(), 1000);
  }
  //_app.msg("Error: " + event.error);
};

// Clear Speech Output
_cp.on.Clear = function (e) {
  e.preventDefault();
  speechResult.value = "";
  if (speakBox) speakBox.value = "";
};

// Play Speech from Speech Output
_cp.on.Play = function (e) {
  _app.log("Playing..")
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
  //if (selectedVoice) msg.voice = selectedVoice;
  //_app.log(msg);
  //speechSynthesis.cancel();
  
  msg.onstart = () => console.log("Speech started");
  msg.onend = () => console.log("Speech ended");
  msg.onerror = (e) => console.error("Speech error:", e);

  speechSynthesis.speak(msg);
};

// System Info Display (Digi PIN removed)
// System Info Display (Speak Voices + Window Status removed)
_cp.showSystemInfo = async function () {
  document.getElementById("infoRecognition").textContent = recognition ? "Available" : "Not supported";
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
//document.addEventListener("visibilitychange", _cp.showSystemInfo);
//window.addEventListener("resize", _cp.showSystemInfo);


// Init page
_cp.init();
