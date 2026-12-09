//Bengali - bn-IN, Gujarati - gu-IN, Kannada - kn-IN, Malayalam - ml-IN, Marathi - mr-IN, Tamil - ta-IN, Telugu - te-IN, Urdu - ur-IN, Hindi - hi-IN
//Bengali - bn-IN, Gujarati - gu-IN, Kannada - kn-IN, Malayalam - ml-IN, Marathi - mr-IN, Tamil - ta-IN, Telugu - te-IN, Urdu - ur-IN, Hindi - hi-IN

_cp.on.getlangOptions = function(langCodes, defaultValue) {
	
  if (langCodes === undefined || langCodes.length === 0) 
	langCodes = ['en','kn','hi','ta','te','gu','mr','bn','ml']
  else
	langCodes = langCodes.map(item => item.lang_id);
	
  let langMap;	
  if (_cp.browser === 'CHROME') {
	  langMap = {
		en: { label: "English-India", value: "en-IN" },
		kn: { label: "Kannada-India", value: "kn-IN" },
		hi: { label: "Hindi-India", value: "hi-IN" }
	  };
	  
  }
  else {	
	  langMap = {
		en: { label: "English-India", value: "en-IN" },
		kn: { label: "Kannada-India", value: "kn-IN" },
		hi: { label: "Hindi-India", value: "hi-IN" },
		ta: { label: "Tamil-India", value: "ta-IN" },
		te: { label: "Telugu-India", value: "te-IN" },
		gu: { label: "Gujarati-India", value: "gu-IN" },
		mr: { label: "Marathi-India", value: "mr-IN" },
		bn: { label: "Bengali-India", value: "bn-IN" },
		ml: { label: "Malayalam-India", value: "ml-IN" }
	  };
  }
  
  let languageOptions = "";

  _app.log('circle langs are : ',langCodes);
  langCodes.forEach((code) => {
    if (langMap[code]) {
      const { value, label } = langMap[code];

      // Check if defaultValue matches the code
      const selectedAttr = code === defaultValue ? " selected" : "";

      languageOptions += `<option value="${value}" ${selectedAttr}>${label}</option>`;
    }
  });

  return languageOptions;
};


var synth = window.speechSynthesis;
speechSynthesis.onvoiceschanged = _cp.on.popVoices
//var speech_textEN = ''; var speech_textKN = '';
var my_voices = [];


_cp.on.getlangVoices = function(langCodes){
  if (langCodes === undefined || langCodes.length === 0) 
	langCodes = ['en','kn','hi','ta','te','gu','mr','bn','ml']
  else
	langCodes = langCodes.map(item => item.lang_id);

  const supLang = [];

  langCodes.forEach(code => {
    supLang.push(`${code}-IN`);
    supLang.push(`${code}_IN`);
  });

  return supLang;
  
}

_cp.on.popVoices = function(){
	const supLang = _cp.on.getlangVoices(_app.curr_ses.app["languages"]);
	//supLang = ["en-IN", "kn-IN", "hi-IN","ta-IN","te-IN","gu-IN", "en_IN", "kn_IN", "hi_IN","ta_IN", "te_IN","gu_IN"];
	//supLang = ["en-IN", "kn-IN","ta-IN","hi-IN", "en_IN", "kn_IN","ta_IN","hi_IN"];
	console.log('My voices : ' + my_voices.length);
	if (my_voices.length === 0){		
		voices = synth.getVoices();
		console.log('Loading :' + voices.length);
		$("#speak_lang").empty();
		for (let i = 0; i < voices.length; i++) {
			if (supLang.includes(voices[i].lang)) {
				console.log('Filtered : voice : ' + voices[i].name + '|' + voices[i].lang);
				my_voices.push(voices[i]);
				$("#speak_lang").append($("<option />").val(voices[i].name).text(voices[i].name));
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
				$("#speak_lang").append($("<option />").val(my_voices[i].name).text(my_voices[i].name));
			}
		}		
	}
	
	console.log('Done');
	speechSynthesis.onvoiceschanged = null;
}

_cp.on.filter_voices = function(){
	var sel_lang = $('#listen_lang').val()

	if (_cp.browser === 'CHROME') sel_lang = 'hi-IN'
		
	$("#speak_lang").empty();
	for (let i = 0; i < my_voices.length; i++) {
		if (my_voices[i].lang === sel_lang) {
			console.log('Cached : voice : ' + my_voices[i].name + '|' + my_voices[i].lang);				
			$("#speak_lang").append($("<option />").val(my_voices[i].name).text(my_voices[i].name));
		}
	}			
}

_cp.on.set_voice = function(obj,lang){
	_cp.on.filter_voices();
	//$('#speak_lang').val('Microsoft Heera - English (India)');
	//if (lang == 'en-IN') sel_voice = 'Microsoft Neerja Indic Online (Natural) - English (India)'
	if (lang == 'en-IN') sel_voice = 'Microsoft Neerja Online (Natural) - English (India)'	
	if (lang == 'hi-IN') sel_voice = 'Microsoft मधुर Online (Natural) - Hindi (India)'
	if (lang == 'kn-IN') sel_voice = 'Microsoft ಗಗನ್ Online (Natural) - Kannada (India)'
	if (lang == 'ta-IN') sel_voice = 'Microsoft வள்ளுவர் Online (Natural) - Tamil (India)'
	if (lang == 'te-IN') sel_voice = 'Microsoft శ్రుతి Online (Natural) - Telugu (India)'
	if (lang == 'gu-IN') sel_voice = 'Microsoft ધ્વની Online (Natural) - Gujarati (India)'

	if (lang == 'mr-IN') sel_voice = 'Microsoft आरोही Online (Natural) - Marathi (India)'
	if (lang == 'bn-IN') sel_voice = 'Microsoft তানিশা Online (Natural) - Bengali (India)'
	if (lang == 'ml-IN') sel_voice = 'Microsoft ശോഭന Online (Natural) - Malayalam (India)'
	obj.val(sel_voice)
	
	// If the value wasn't found in the select options, fall back to the first option
    if (obj.val() === null || obj.val() === "" || obj.find("option:selected").length === 0) {
        obj.prop("selectedIndex", 0);
    }
}

_cp.on.start_speech = function(){
  //alert('Starting Speech');
  if ($('#btnSpeak').text() === 'Speak'){
	$('#btnSpeak').text('Pause');
	if (synth.speaking) {
		//console.error("speechSynthesis.speaking");
		//return;
		synth.cancel();
	}
	
	let selectedOption = $("#speak_lang").val();
	if (_cp.browser === 'CHROME') selectedOption = 'hi-IN'
	
	var stxt = $('#speak_text').text()
	console.log(stxt);

	const utterThis = new SpeechSynthesisUtterance(stxt);

	utterThis.onend = function (event) {
	  console.log("SpeechSynthesisUtterance.onend");
	  $('#btnSpeak').text('Speak'); 
	};

	utterThis.onerror = function (event) {
	  //console.error("SpeechSynthesisUtterance.onerror");
	  console.error(event.error);
	};
	
	if (!_cp.isMobileDevice){
		var _sel_voice = null;
		console.log('Setting voice for desktop voices');
		for (let i = 0; i < my_voices.length; i++) {
		  if (my_voices[i].name === selectedOption) {
			//utterThis.voice = my_voices[i];
			_sel_voice = my_voices[i];
		  }
		}	

		if (_sel_voice === null ){
			var sel_lang = $('#listen_lang').val()
			if (_cp.browser === 'CHROME') sel_lang = 'hi-IN'

			const voices = speechSynthesis.getVoices().filter(voice => voice.lang === sel_lang);
			if (voices[0] !== undefined) {
				_sel_voice = voices[0]
			}			
		}

		if (_sel_voice === null ) {alert('No voice support');return;}
		utterThis.voice = _sel_voice;
		//
		//console.log(utterThis.voice);
		//utterThis.rate = $('#rate').val();		
	}	

	/*
	for (let i = 0; i < my_voices.length; i++) {
	  if (my_voices[i].name === selectedOption) {
		utterThis.voice = my_voices[i];
	  }
	}	
	*/
	
	utterThis.rate = $('#rate').val();		
	utterThis.volume = 1;

	//alert(utterThis);
	//console.log(utterThis.text);
	synth.speak(utterThis);	
	console.log('Called speak with utterThis.');

  }
  else if ($('#btnSpeak').text() === 'Continue') {
	$('#btnSpeak').text('Pause'); 
	synth.resume();  
  }
  else{
	synth.pause();
	$('#btnSpeak').text('Continue');  
  }
}

_cp.on.reset_speech = function(){
	$('#btnSpeak').text('Speak'); 
	//translate_text();
	if (synth.speaking || synth.paused) {
		//console.error("speechSynthesis.speaking");
		//return;
		synth.cancel();
	}	
}

_cp.on.change_lang = function(){
	speechSynthesis.onvoiceschanged = null;
	_cp.on.reset_speech();	
	_cp.on.translate_text();
}