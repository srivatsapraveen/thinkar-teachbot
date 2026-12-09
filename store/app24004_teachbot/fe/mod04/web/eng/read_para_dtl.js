_cp = _app.curr_page;

// ✅ Global variables
var text = [];
var currentIndex = 0;
var autocorrectedWords = 0;
var utterance = null;
var recognition = null;
var ongoingTranscript = '';
var spokenText = null;
var endOfText = false;

var recognizedWords = [];
var finalTranscript = '';
var lastTranscript = '';
var autocorrectCount = 0;
var totalFinalSegments = 0;


_cp.init = function () {
	_cp.views.page = './fe/app/24004/mod04/web/eng/read_para_dtl.htm';
	_cp.api.item = '/be/app/24004/api/mod04/eng/';

	if (_cp.params !== '') {
		_app.get('/fe/app/24004/lib/data/json/eng_paras.json', function (item_data) {
			_cp.render_page(_cp.views.page, '');
			// const section = item_data.sections.find(item => item._id === _cp.params);
			// _app.log(section?.section_desc);
			// _cp.para = "Together we stand, strong and tall,Helping each other, we never fall. Cheering aloud, we shout and sing, Teamwork can overcome anything. Win or lose, we always share, Our bond of trust is always there. With each hand joined, the goal is near, Team spirit fills the air with cheer. Together we shine, our hearts as one, For in our team, the joy’s begun!";
			// document.getElementById("text").innerText = _cp.para;
			_cp.render_page(_cp.views.page, '');
				speechSynthesis.getVoices(); // Force-load voices
			_cp.load();
		});
	} else {
		_cp.render_page(_cp.views.page, '');
		_cp.load();
	}
};

_cp.load = function () {
	_app.bind_event('#btnClose', 'click', _cp.on.Close);
	_app.bind_event('#btnSpeak', 'click', _cp.on.Speak);
	_app.bind_event('#btnRead', 'click', _cp.on.Read);


	_app.bind_event('#listen', 'click', _cp.on.Listen);
	_app.bind_event('#pause', 'click', _cp.on.Pause);

	_app.bind_event('#readpara', 'click', _cp.on.ReadAloud);
	_app.bind_event('#submit', 'click', _cp.on.Submit);
	_cp.on.updateVoiceOptions();

	para_htm=''
	para_txt=''
	if (_app.curr_ses.user.chapter_id == '01'){
		para_txt='<speak>Together we stand, strong and tall,Helping each other, we never fall. Cheering aloud, we shout and sing, Teamwork can overcome anything. Win or lose, we always share, Our bond of trust is always there. With each hand joined, the goal is near, Team spirit fills the air with cheer. Together we shine, our hearts as one, For in our team, the joy’s begun!</speak>';
		para_htm=`<div class="Am aiL Al editable LW-avf tS-tW tS-tY" style="direction:ltr;min-height:288px;" id=":rk" hidefocus="true" aria-label="Message Body" writingsuggestions="false" g_editable="false" role="textbox" aria-multiline="true" contenteditable="false" tabindex="1" itacorner="6,7:1,1,0,0" spellcheck="false" aria-owns=":ty" aria-controls=":ty" aria-expanded="false">
			<div>
				Together we stand, strong and tall,
			</div>
			<div>
				Helping each other, we never fall.
			</div>
			<div>
				Cheering aloud, we shout and sing,&nbsp;
			</div>
			<div>
				Teamwork can overcome anything.&nbsp;
			</div>
			<div>
				Win or lose, we always share,&nbsp;
			</div>
			<div>
				Our bond of trust is always there.
			</div>
			<div>
				With each hand joined, the goal is near,&nbsp;
			</div>
			<div>
				Team spirit fills the air with cheer.&nbsp;
			</div>
			<div>
				Together we shine, our hearts as one,&nbsp;
			</div>
			<div>
				For in our team, the joy’s begun!
			</div>
		</div>
		`;
	}else{
		para_txt='Chinna, a bright fourth grader, loved his pet goat, Tara. One day, he wanted to buy tinkling bells but realized he had lost his money, making him upset. His mother, Kamala, comforted him and gave him money to buy the bells. Later, a fruit seller mistakenly gave Chinna extra change. Though tempted to keep it, Kamala taught him the importance of honesty, and he returned it. The fruit seller praised him, and Kamala, proud of his good deed, bought the bells for him. Chinna happily tied them around Tara’s neck, cherishing his new treasure.'
		para_htm='Chinna, a bright fourth grader, loved his pet goat, Tara. One day, he wanted to buy tinkling bells but realized he had lost his money, making him upset. His mother, Kamala, comforted him and gave him money to buy the bells. Later, a fruit seller mistakenly gave Chinna extra change. Though tempted to keep it, Kamala taught him the importance of honesty, and he returned it. The fruit seller praised him, and Kamala, proud of his good deed, bought the bells for him. Chinna happily tied them around Tara’s neck, cherishing his new treasure.'
	}


	const textParam = _cp.para || para_htm
	const textElement = document.getElementById('text');
	if (textElement) {
		// textElement.innerText = textParam;
		_cp.render_view(para_htm, '', 'text');

	}
	// ✅ Save to global `text` array
	// text = textParam.trim().split(' ');
	text = Array.from(document.getElementById('text').innerText.trim().match(/\S+/g) || []);
	// text=para_txt
	spokenText = document.getElementById('spokenText');
};

_cp.on.Read = function(){
	_app.nav_page('store.read_para_dtl');
	return false;
}
_cp.on.Speak = function(){
	_app.nav_page('store.speak_answer_dtl');
	return false;
}

_cp.on.Close = function(){
	_cp.on.reset_speech(); //Stop talking
	_cp.on.stop_listening(); //Stop listening
	_app.nav_page('store.eng_chapter_lst','')
	return false;
}

_cp.on.go = function(to){
	params={'c_id':_app.curr_ses.user.chapter_id,'content':to}
	_app.nav_page('store.eng_chapter_dtl',params)
}

_cp.on.updateVoiceOptions = function () {
	const languageSelect = document.getElementById('languageSelect');
	const selectedLanguage = languageSelect.value;
	const voiceSelect = document.getElementById('voiceSelect');
	voiceSelect.innerHTML = '<option value="" selected disabled>Select Voice</option>';
	function addVoices() {
		const voices = speechSynthesis.getVoices().filter(voice => voice.lang === selectedLanguage);
		voices.forEach(voice => {
			const option = document.createElement('option');
			option.value = voice.name;
			option.text = voice.name;
			voiceSelect.appendChild(option);
		});
	}
	addVoices();
	speechSynthesis.onvoiceschanged = () => addVoices();
};

// _cp.on.highlightCurrentWord = function (index) {
	// let highlightedText = '';
	// text.forEach((word, i) => {
		// highlightedText += i === index ? `<span class="highlighted">${word}</span> ` : `${word} `;
	// });
	// document.getElementById('text').innerHTML = highlightedText.trim();
// };


_cp.on.highlightCurrentWord = function (index) {
	const container = document.getElementById('text');
	if (!container) return;

	let fullText = container.innerText.trim();
	let words = fullText.match(/\S+/g);
	if (!words || index >= words.length) return;

	let targetWord = words[index];

	let wordIndex = 0;

	const walkDOM = (node) => {
		if (node.nodeType === 3) {
			let parts = node.textContent.split(/(\s+)/); // preserve spaces
			let newNodes = [];

			for (let part of parts) {
				if (/\S/.test(part)) {
					if (wordIndex === index) {
						let span = document.createElement('span');
						span.className = 'highlighted';
						span.textContent = part;
						newNodes.push(span);
					} else {
						newNodes.push(document.createTextNode(part));
					}
					wordIndex++;
				} else {
					newNodes.push(document.createTextNode(part));
				}
			}

			for (let newNode of newNodes) {
				node.parentNode.insertBefore(newNode, node);
			}
			node.parentNode.removeChild(node);
		} else if (node.nodeType === 1) {
			[...node.childNodes].forEach(walkDOM);
		}
	};

	const clearHighlights = (node) => {
		if (node.nodeType === 1) {
			if (node.classList?.contains('highlighted')) {
				const textNode = document.createTextNode(node.innerText);
				node.parentNode.replaceChild(textNode, node);
			} else {
				[...node.childNodes].forEach(clearHighlights);
			}
		}
	};

	clearHighlights(container);
	walkDOM(container);
};


// _cp.on.highlightRecognizedWords = function () {
	// let highlightedText = '';
	// text.forEach((word) => {
		// if (recognizedWords.includes(word.toLowerCase())) {
			// highlightedText += `<span class="highlighted">${word}</span> `;
		// } else {
			// highlightedText += `${word} `;
		// }
	// });
	// document.getElementById('text').innerHTML = highlightedText.trim();
// };

// _cp.on.highlightRecognizedWords = function () {
	// const container = document.getElementById('text');
	// if (!container) return;

	// const walkDOM = (node) => {
		// if (node.nodeType === 3) {
			// let parts = node.textContent.split(/(\s+)/);
			// let newNodes = [];

			// for (let part of parts) {
				// if (/\S/.test(part)) {
					// if (recognizedWords.includes(part.toLowerCase())) {
						// const span = document.createElement('span');
						// span.className = 'highlighted';
						// span.textContent = part;
						// newNodes.push(span);
					// } else {
						// newNodes.push(document.createTextNode(part));
					// }
				// } else {
					// newNodes.push(document.createTextNode(part));
				// }
			// }

			// for (let newNode of newNodes) {
				// node.parentNode.insertBefore(newNode, node);
			// }
			// node.parentNode.removeChild(node);
		// } else if (node.nodeType === 1) {
			// [...node.childNodes].forEach(walkDOM);
		// }
	// };

	// const clearHighlights = (node) => {
		// if (node.nodeType === 1) {
			// if (node.classList?.contains('highlighted')) {
				// const textNode = document.createTextNode(node.innerText);
				// node.parentNode.replaceChild(textNode, node);
			// } else {
				// [...node.childNodes].forEach(clearHighlights);
			// }
		// }
	// };

	// clearHighlights(container);
	// walkDOM(container);
// };

_cp.on.highlightRecognizedWords = function () {
	const container = document.getElementById('text');
	if (!container) return;

	const windowSize = 2;
	const textNodes = [];
	const text = [];
	let wordIndex = 0;

	// Step 1: Walk DOM and extract word positions
	const walkDOM = (node) => {
		if (node.nodeType === 3) {
			const parts = node.textContent.split(/(\s+)/);
			for (let i = 0; i < parts.length; i++) {
				const part = parts[i];
				if (/\S/.test(part)) {
					text.push(part);
					textNodes.push({ node, index: wordIndex, word: part, offset: i, parts });
					wordIndex++;
				}
			}
		} else if (node.nodeType === 1) {
			[...node.childNodes].forEach(walkDOM);
		}
	};

	walkDOM(container);

	// Step 2: Context-aware matching
	const usedTextIndices = new Set();
	const textNormalized = text.map(normalizeWord);
	const recognizedNormalized = recognizedWords.map(normalizeWord);

	recognizedNormalized.forEach((recWord, recIdx) => {
		let bestMatchIdx = -1;
		let bestContextScore = -1;

		for (let textIdx = 0; textIdx < text.length; textIdx++) {
			if (usedTextIndices.has(textIdx)) continue;
			if (textNormalized[textIdx] !== recWord) continue;

			let contextScore = 0;
			for (let offset = -windowSize; offset <= windowSize; offset++) {
				if (offset === 0) continue;
				const recContextIdx = recIdx + offset;
				const textContextIdx = textIdx + offset;
				if (
					recContextIdx >= 0 && recContextIdx < recognizedNormalized.length &&
					textContextIdx >= 0 && textContextIdx < textNormalized.length &&
					recognizedNormalized[recContextIdx] === textNormalized[textContextIdx]
				) {
					contextScore++;
				}
			}

			if (contextScore > bestContextScore) {
				bestContextScore = contextScore;
				bestMatchIdx = textIdx;
			}
		}

		if (bestMatchIdx !== -1 && bestContextScore > 0) {
			usedTextIndices.add(bestMatchIdx);
		}
	});

	// Step 3: Replace text nodes with fragments containing <span> for matches
		for (let i = textNodes.length - 1; i >= 0; i--) {
			const { node, index, parts } = textNodes[i];

			// Build a fragment for each text node
			const frag = document.createDocumentFragment();

			for (let j = 0; j < parts.length; j++) {
				const part = parts[j];
				if (/\S/.test(part)) {
					const globalIdx = index - parts.filter((p, k) => k < j && /\S/.test(p)).length;
					if (usedTextIndices.has(globalIdx)) {
						const span = document.createElement('span');
						span.className = 'highlighted';
						span.textContent = part;
						frag.appendChild(span);
					} else {
						frag.appendChild(document.createTextNode(part));
					}
				} else {
					frag.appendChild(document.createTextNode(part));
				}
			}

			// ✅ Only replace if the node still has a parent
			if (node.parentNode) {
				node.parentNode.replaceChild(frag, node);
			}
		}

};

// Helper function to normalize words
function normalizeWord(word) {
	return word.replace(/[.,!?;:()"'`]/g, '').toLowerCase();
}



_cp.on.resetScores = function () {
	document.getElementById('score').innerHTML = '';
};

_cp.on.Listen = function () {
	_cp.on.resetScores();

	const languageSelect = document.getElementById('languageSelect');
	const voiceSelect = document.getElementById('voiceSelect');
	const selectedLanguage = languageSelect?.value;
	const selectedVoice = voiceSelect?.value;

	if (!selectedLanguage || !selectedVoice) {
		alert('Please select both a language and a voice.');
		console.warn('Missing language or voice selection.');
		return;
	}

	// Stop/resume if already speaking
	if (utterance && speechSynthesis.speaking) {
		speechSynthesis.resume();
		console.log("Speech resumed.");
		return;
	}

	if (currentIndex >= text.length) {
		alert('End of text reached.');
		endOfText = true;
		return;
	}
	
	if (endOfText=true) {
		currentIndex = 0; 
	}

	// Create new utterance
	
	utterance = new SpeechSynthesisUtterance(text.slice(currentIndex).join(' '));
	//utterance = new SpeechSynthesisUtterance(para_txt.slice(currentIndex));
	utterance.lang = selectedLanguage;

	// Load the correct voice
	const availableVoices = speechSynthesis.getVoices();
	const selectedVoiceObj = availableVoices.find(voice => voice.name === selectedVoice);

	if (!selectedVoiceObj) {
		alert("Selected voice not found.");
		console.error("Voice not found in loaded voices:", selectedVoice);
		return;
	}

	utterance.voice = selectedVoiceObj;

	utterance.onstart = function () {
		console.log("Speech started.");
		spokenText.innerText = '';
		currentIndex = 0;
		_cp.on.highlightCurrentWord(currentIndex);
	};

	utterance.onboundary = function (event) {
	if (event.name === 'word' || event.charIndex !== undefined) {
		const charIndex = event.charIndex;
		let runningCharCount = 0;
		for (let i = 0; i < text.length; i++) {
			runningCharCount += text[i].length + 1; // +1 for space
			if (charIndex < runningCharCount) {
				currentIndex = i;
				_cp.on.highlightCurrentWord(i);
				break;
			}
		}
	}
	};


	utterance.onerror = function (event) {
		console.error("Speech error:", event.error);
		//alert("An error occurred while speaking. Try selecting a different voice.");
	};

	speechSynthesis.speak(utterance);
};


_cp.on.Pause = function () {
	if (speechSynthesis.speaking) {
		speechSynthesis.pause();
	}
};

_cp.on.ReadAloud22 = function () {
	const languageSelect = document.getElementById('languageSelect');
	const selectedLanguage = languageSelect.value;

	if (recognition) recognition.stop();

	recognizedWords = [];
	finalTranscript = '';
	lastTranscript = '';

	recognition = new (webkitSpeechRecognition || SpeechRecognition)();
	recognition.lang = selectedLanguage;
	recognition.interimResults = true;
	recognition.continuous = true;

	recognition.onstart = function () {
		spokenText.innerText = 'Listening...';
	};

	// recognition.onresult = function (event) {
		// let interimTranscript = '';
		// for (let i = event.resultIndex; i < event.results.length; i++) {
			// const transcript = event.results[i][0].transcript.trim();
			// if (event.results[i].isFinal) {
				// recognizedWords.push(...transcript.split(' '));
				// finalTranscript += ' ' + transcript;
			// } else {
				// interimTranscript += ' ' + transcript;
			// }
		// }
		// spokenText.innerText = finalTranscript.trim() + interimTranscript;
		// _cp.on.highlightRecognizedWords();
	// };
	recognition.onresult = function (event) {
	let interimTranscript = '';
	for (let i = event.resultIndex; i < event.results.length; i++) {
		const transcript = event.results[i][0].transcript.trim();
		if (event.results[i].isFinal) {
			recognizedWords.push(...transcript.split(' '));
			finalTranscript += ' ' + transcript;
		} else {
			interimTranscript += ' ' + transcript;
		}
	}

	// Show interim + final transcript in another box (preserving main HTML)
	if (spokenText) {
		spokenText.innerText = finalTranscript.trim() + interimTranscript;
	}

	// Highlight within original HTML content
	_cp.on.highlightRecognizedWords();
	};


	recognition.onspeechend = function () {
		recognition.stop();
	};

	recognition.onend = function () {
		_cp.on.Submit();
	};

	recognition.start();
};

_cp.on.ReadAloud = function () {
	const languageSelect = document.getElementById('languageSelect');
	const selectedLanguage = languageSelect.value;

	if (recognition) recognition.stop();

	recognizedWords = [];
	finalTranscript = '';
	lastTranscript = '';
	autocorrectCount = 0; // ✅ Reset at the start

	recognition = new (webkitSpeechRecognition || SpeechRecognition)();
	recognition.lang = selectedLanguage;
	recognition.interimResults = true;
	recognition.continuous = true;

	recognition.onstart = function () {
		spokenText.innerText = 'Listening...';
	};

	// function hasSignificantChange(oldText, newText) {
		// const oldWords = oldText.trim().split(/\s+/);
		// const newWords = newText.trim().split(/\s+/);
		// if (newWords.length < oldWords.length) return false;

		// let diffCount = 0;
		// for (let i = 0; i < oldWords.length; i++) {
			// if (oldWords[i] !== newWords[i]) diffCount++;
		// }

		// return diffCount > 2;
	// }
	
	function hasSignificantChange(oldText, newText) {
		if (!oldText || !newText) return false;

		const oldWords = oldText.trim().split(/\s+/);
		const newWords = newText.trim().split(/\s+/);

		let diffCount = 0;
		const len = Math.min(oldWords.length, newWords.length);
		for (let i = 0; i < len; i++) {
			if (oldWords[i] !== newWords[i]) diffCount++;
		}

		// If more than 1 word differs in first 4, assume significant
		return diffCount >= 2 && len >= 4;
	}

	recognition.onresult = function (event) {
	let interimTranscript = '';

		for (let i = event.resultIndex; i < event.results.length; i++) {
			const transcript = event.results[i][0].transcript.trim();

			if (event.results[i].isFinal) {
				recognizedWords.push(...transcript.split(' '));
				finalTranscript += ' ' + transcript;

				// 🔍 Check for autocorrect between last interim and this final
				if (lastTranscript && hasSignificantChange(lastTranscript, transcript)) {
					autocorrectCount++;
					console.log('🔁 Autocorrect Detected');
				}
				lastTranscript = ''; // reset after final
			} else {
				interimTranscript = transcript; // only take the latest interim
				lastTranscript = transcript; // store for comparison with final
			}
		}

		if (spokenText) {
			spokenText.innerText = finalTranscript.trim() + ' ' + interimTranscript;
		}

		_cp.on.highlightRecognizedWords();
	};


	recognition.onspeechend = function () {
		recognition.stop();
	};

	recognition.onend = function () {
		console.log("Final autocorrect count:", autocorrectCount);
		_cp.on.Submit();
	};

	recognition.start();
};




_cp.on.Submit = function () {
	if (recognition) recognition.stop();

	let recognitionScore = 0;
	let pronunciationScore = 0;
	let clarityScore = 0;

	const in_text = document.getElementById('text').innerText.toLowerCase().replace(/[.,]/g, '');
	const out_text = document.getElementById('spokenText').innerText.toLowerCase().replace(/[.,]/g, '');
	const diff_len = levenshtein_compare(in_text, out_text);
	recognitionScore = ((in_text.length - diff_len) / in_text.length) * 100;

	let correctWords = 0;
	//reftext = out_text.trim().split(' ');
	//const referenceStems = reftext.map(word => stemmer(word.toLowerCase()));
	
	const recognizedStems = recognizedWords.map(word => stemmer(word.toLowerCase()));
	recognizedStems.forEach((stem) => {
		const [similarWords, similarScores] = find_similar(stem, 0.90);
		if (similarWords.length > 0 && similarScores[0] >= 0.90) correctWords++;
	});

	pronunciationScore = recognizedWords.length > 0
		? (correctWords / recognizedWords.length) * 100
		: 0;

	// ✅ Final Clarity Score Logic
	clarityScore = recognizedWords.length > 0
		? 100 - ((autocorrectCount / recognizedWords.length) * 100)
		: 0;

	document.getElementById('score').innerHTML = `
		Recognition Score: ${recognitionScore.toFixed(2)}% <br/>
		Pronunciation Score: ${pronunciationScore.toFixed(2)}% <br/>
		Clarity Score: ${clarityScore.toFixed(2)}%
	`;
};



_cp.on.Submit2 = function () {
	if (recognition) recognition.stop();

	let recognitionScore = 0;
	let pronunciationScore = 0;
	let clarityScore = 0;

	const in_text = document.getElementById('text').innerText.toLowerCase().replace(/[.,]/g, '');
	const out_text = document.getElementById('spokenText').innerText.toLowerCase().replace(/[.,]/g, '');
	const diff_len = levenshtein_compare(in_text, out_text);
	recognitionScore = ((in_text.length - diff_len) / in_text.length) * 100;

	let correctWords = 0;
	const referenceStems = text.map(word => stemmer(word.toLowerCase()));
	const recognizedStems = recognizedWords.map(word => stemmer(word.toLowerCase()));
	recognizedStems.forEach((stem) => {
		const [similarWords, similarScores] = find_similar(stem, 0.85);
		if (similarWords.length > 0 && similarScores[0] >= 0.85) correctWords++;
	});
	pronunciationScore = (correctWords / recognizedWords.length) * 100;
	// clarityScore = 100 - ((autocorrectedWords / recognizedWords.length) * 100);
	clarityScore = recognizedWords.length > 0
		? 100 - ((autocorrectCount / recognizedWords.length) * 100)
		: 0;
	document.getElementById('score').innerHTML = `
		Recognition Score: ${recognitionScore.toFixed(2)}% <br/>
		Pronunciation Score: ${pronunciationScore.toFixed(2)}% <br/>
		Clarity Score: ${clarityScore.toFixed(2)}%
	`;
};

function levenshtein_compare(s1, s2) {
	const len1 = s1.length;
	const len2 = s2.length;
	const matrix = Array.from({ length: len1 + 1 }, () => Array(len2 + 1).fill(0));
	for (let i = 0; i <= len1; i++) matrix[i][0] = i;
	for (let j = 0; j <= len2; j++) matrix[0][j] = j;

	for (let i = 1; i <= len1; i++) {
		for (let j = 1; j <= len2; j++) {
			const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
			matrix[i][j] = Math.min(
				matrix[i - 1][j] + 1,
				matrix[i][j - 1] + 1,
				matrix[i - 1][j - 1] + cost
			);
		}
	}
	return matrix[len1][len2];
}


scrs = [
"/fe/app/24004/lib/js/v2/kmp.js",
"/fe/app/24004/lib/js/v2/stemmer.js",
"/fe/app/24004/lib/js/v2/spell_checker.js",
"/fe/app/24004/lib/js/v2/word_list.js",
"/fe/app/24004/lib/js/v2/listen.js",
"/fe/app/24004/lib/js/v2/speak.js"
]

loadExtScripts(scrs, 0, function(){
	// alert('All scripts loaded');
	set_valid_word_list(english_word_list);
	// loadcam();
});


function loadExtScripts(scrs, index, callback) {
    if (index >= scrs.length) {
        callback();
        return;
    }

    let script = document.createElement('script');
    script.src = scrs[index];
    script.onload = function () {
        loadExtScripts(scrs, index + 1, callback);
    };
    script.onerror = function () {
        console.error('Failed to load script:', scrs[index]);
    };
    document.head.appendChild(script);
}

// Initialize the page
_cp.init();
