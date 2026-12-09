if (!customElements.get('x-notes-view')) {
  class xNotesView extends HTMLElement {
    constructor() {
      super();
      this.speech = window.speechSynthesis;
      this.utterance = null;
      this.voices = [];
      this.filteredVoices = [];
    }

    async connectedCallback() {
      const url = this.getAttribute("src");
      if (!url) {
        this.innerHTML = `<p class="text-danger">No markdown URL provided</p>`;
        return;
      }

      const response = await fetch(url);
      const data = await response.text();

      this.innerHTML = `
        <div class="media-bar bg-light p-2 d-flex gap-2 align-items-center border rounded"> 
          <button id="btn-play" class="btn btn-sm btn-success"> <i class="bi bi-play-fill"></i> Play </button> 
          <button id="btn-pause" class="btn btn-sm btn-warning d-none"> <i class="bi bi-pause-fill"></i> Pause </button> 
          <button id="btn-continue" class="btn btn-sm btn-primary d-none"> <i class="bi bi-play-circle"></i> Continue </button> 
          <button id="btn-stop" class="btn btn-sm btn-danger d-none"> <i class="bi bi-stop-fill"></i> Stop </button> 
          <div class="ms-auto d-flex gap-2 align-items-center">
            <select id="lang-select" class="form-select form-select-sm w-auto"></select>
            <button id="btn-settings" class="btn btn-sm btn-secondary"> <i class="bi bi-gear-fill"></i> </button>
          </div>
        </div>
        <div id="settings-card" class="bg-light p-2 mt-2 border rounded d-none">
          <label class="d-block mb-2">Voice:
            <select id="voice-select" class="form-select form-select-sm"></select>
          </label>
          <label class="d-block mb-2">Pitch:
            <input id="pitch-range" type="range" min="0" max="2" step="0.1" value="1">
          </label>
          <label class="d-block mb-2">Rate:
            <input id="rate-range" type="range" min="0.5" max="2" step="0.1" value="1">
          </label>
        </div>
		
        <!-- Markdown content -->
        <div class="border rounded p-2 mt-2" style="max-height:350px; overflow-y:auto;">
          <h6>Original content</h6>
          <div id="content">${marked.parse(data)}</div>
        </div>
		
      `;

      const playBtn = this.querySelector("#btn-play");
      const pauseBtn = this.querySelector("#btn-pause");
      const continueBtn = this.querySelector("#btn-continue");
      const stopBtn = this.querySelector("#btn-stop");
      const content = this.querySelector("#content");

      const langSelect = this.querySelector("#lang-select");
      const voiceSelect = this.querySelector("#voice-select");
      const pitchRange = this.querySelector("#pitch-range");
      const rateRange = this.querySelector("#rate-range");
      const settingsBtn = this.querySelector("#btn-settings");
      const settingsCard = this.querySelector("#settings-card");

      // Toggle settings card
      settingsBtn.addEventListener("click", () => {
        settingsCard.classList.toggle("d-none");
      });

      // Friendly names for Indian languages
      const indianLangMap = {
        "en-IN": "English (India)",
        "hi-IN": "Hindi",
        "bn-IN": "Bengali",
        "ta-IN": "Tamil",
        "te-IN": "Telugu",
        "gu-IN": "Gujarati",
        "kn-IN": "Kannada",
        "ml-IN": "Malayalam",
        "mr-IN": "Marathi"
      };
      const indianLangs = Object.keys(indianLangMap);

	  const setVoice = () => {
		var sel_voice = ""; var g = 'F';
		var lang = langSelect.value || "en-IN";
		/*
		if (lang == 'en-IN') sel_voice = 'Microsoft Neerja Online (Natural) - English (India) (Preview) (English (India))'
		if (lang == 'hi-IN') sel_voice = 'Microsoft Madhur Online (Natural) - Hindi (India)'
		if (lang == 'kn-IN') sel_voice = 'Microsoft Gagan Online (Natural) - Kannada (India)'
		if (lang == 'ta-IN') sel_voice = 'Microsoft Pallavi Online (Natural) - Tamil (India)'
		if (lang == 'te-IN') sel_voice = 'Microsoft Shruti Online (Natural) - Telugu (India)'
		if (lang == 'gu-IN') sel_voice = 'Microsoft Dhwani Online (Natural) - Gujarati (India)'

		if (lang == 'mr-IN') sel_voice = 'Microsoft Aarohi Online (Natural) - Marathi (India)'
		if (lang == 'bn-IN') sel_voice = 'Microsoft Dhwani Online (Natural) - Gujarati (India)'
		if (lang == 'ml-IN') sel_voice = 'Microsoft Dhwani Online (Natural) - Gujarati (India)'
		*/

		if (lang == 'en-IN') sel_voice = (g === 'F') ? 'Neerja' : 'Prabhat'
		if (lang == 'hi-IN') sel_voice = (g === 'F') ? 'Swara' : 'Madhur'
		if (lang == 'kn-IN') sel_voice = (g === 'F') ? 'Sapna' : 'Gagan'
		if (lang == 'ta-IN') sel_voice = (g === 'F') ? 'Pallavi': 'Valluvar'
		if (lang == 'te-IN') sel_voice = (g === 'F') ? 'Shruti' : 'Mohan'
		if (lang == 'gu-IN') sel_voice = (g === 'F') ? 'Dhwani' : 'Niranjan'

		if (lang == 'mr-IN') sel_voice = (g === 'F') ? 'Aarohi' : 'Manohar'
		if (lang == 'bn-IN') sel_voice = (g === 'F') ? 'Tanishaa' : 'Bashkar'
		if (lang == 'ml-IN') sel_voice = (g === 'F') ? 'Sobhana' : 'Midhun'
		if (lang == 'ur-IN') sel_voice = (g === 'F') ? 'Gul' : 'Salman'

		//alert(sel_voice);
		// Find the first option whose text contains "Neerja"
		const option = Array.from(voiceSelect.options).find(opt =>
		  opt.text.includes(sel_voice)
		);

		if (option) {
		  // Set the select's value to that option
		  voiceSelect.value = option.value;
		}


	  }
      // Populate languages from available voices (limited to Indian locales)
      const populateLanguages = () => {
        this.voices = this.speech.getVoices();

        const availableIndianLangs = [
          ...new Set(this.voices.map(v => v.lang).filter(l => indianLangs.includes(l)))
        ];

        // Ensure en-IN appears first if available
        availableIndianLangs.sort((a, b) => {
          if (a === "en-IN") return -1;
          if (b === "en-IN") return 1;
          return indianLangMap[a].localeCompare(indianLangMap[b]);
        });

        // Fallback if no Indian langs at all: show en-IN entry but warn in voices
        if (availableIndianLangs.length === 0) {
          availableIndianLangs.push("en-IN");
        }

        langSelect.innerHTML = availableIndianLangs
          .map(l => `<option value="${l}" ${l === "en-IN" ? "selected" : ""}>${indianLangMap[l] || l}</option>`)
          .join("");

        filterVoicesByLanguage(langSelect.value);
      };

      // Filter voices based on selected language
      const filterVoicesByLanguage = (lang) => {
        voiceSelect.innerHTML = "";
        this.filteredVoices = this.voices.filter(v => v.lang === lang);

        if (this.filteredVoices.length === 0) {
          const opt = document.createElement("option");
          opt.value = "";
          opt.textContent = "No voices available for this language";
          voiceSelect.appendChild(opt);
          return;
        }

        this.filteredVoices.forEach((voice, i) => {
          const opt = document.createElement("option");
          opt.value = String(i); // index within filtered list
          opt.textContent = `${voice.name} (${indianLangMap[voice.lang] || voice.lang})`;
          voiceSelect.appendChild(opt);
        });

        // Select the first voice by default
        //voiceSelect.selectedIndex = 0;
		setVoice();

      };

      langSelect.addEventListener("change", () => {
        filterVoicesByLanguage(langSelect.value);
      });

      // Initialize voices and react to changes
      populateLanguages();
      this.speech.onvoiceschanged = populateLanguages;

      const setMode = (mode) => {
        playBtn.classList.add("d-none");
        pauseBtn.classList.add("d-none");
        continueBtn.classList.add("d-none");
        stopBtn.classList.add("d-none");

        switch (mode) {
          case "idle": playBtn.classList.remove("d-none"); break;
          case "playing": pauseBtn.classList.remove("d-none"); stopBtn.classList.remove("d-none"); break;
          case "paused": continueBtn.classList.remove("d-none"); stopBtn.classList.remove("d-none"); break;
        }
      };

      const clearHighlight = () => {
        const highlighted = content.querySelectorAll(".speech-highlight");
        highlighted.forEach(span => {
          span.replaceWith(document.createTextNode(span.textContent));
        });
      };

      const computeWordLength = (plainText, startIndex) => {
        const slice = plainText.slice(startIndex);
        const match = slice.match(/^\S+/);
        return match ? match[0].length : 1;
      };

	function highlightWord(charIndex, charLength, plainText) {
	  clearHighlight();

	  // Build word boundaries from the plain text
	  const words = [];
	  let index = 0;
	  plainText.split(/\s+/).forEach(w => {
		words.push({ start: index, end: index + w.length, word: w });
		index += w.length + 1; // +1 for space
	  });

	  // Find which word contains the charIndex
	  const target = words.find(w => charIndex >= w.start && charIndex < w.end);
	  if (!target) return;

	  const range = document.createRange();
	  let remaining = target.start;
	  const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);

	  let node;
	  while ((node = walker.nextNode())) {
		const txt = node.textContent;
		if (remaining < txt.length) {
		  range.setStart(node, remaining);
		  range.setEnd(node, Math.min(remaining + target.word.length, txt.length));

		  const span = document.createElement("span");
		  span.className = "speech-highlight bg-warning";

		  try {
			range.surroundContents(span);
		  } catch (e) {
			// Fallback if range crosses multiple nodes
			const frag = document.createDocumentFragment();
			frag.appendChild(span);
			range.deleteContents();
			range.insertNode(frag);
		  }

		  span.scrollIntoView({ block: "center", behavior: "smooth" });
		  break;
		} else {
		  remaining -= txt.length;
		}
	  }
	}



      playBtn.addEventListener("click", () => {
        if (this.speech.speaking) this.speech.cancel();
        clearHighlight();

        const text = content.innerText;
        this.utterance = new SpeechSynthesisUtterance(text);

        // Apply settings
        const selectedIndex = parseInt(voiceSelect.value, 10);
        const selectedVoice = Number.isInteger(selectedIndex) ? this.filteredVoices[selectedIndex] : null;
        if (selectedVoice) this.utterance.voice = selectedVoice;

        this.utterance.lang = langSelect.value || "en-IN";
        this.utterance.pitch = parseFloat(pitchRange.value);
        this.utterance.rate = parseFloat(rateRange.value);

        this.utterance.onboundary = (event) => {
          const idx = typeof event.charIndex === "number" ? event.charIndex : 0;
          const len = typeof event.charLength === "number" ? event.charLength : 0;
          highlightWord(idx, len, text);
        };

        this.utterance.onend = () => {
          clearHighlight();
          setMode("idle");
        };

        this.speech.speak(this.utterance);
        setMode("playing");
      });

      pauseBtn.addEventListener("click", () => {
        if (this.speech.speaking && !this.speech.paused) {
          this.speech.pause();
          setMode("paused");
        }
      });

      continueBtn.addEventListener("click", () => {
        if (this.speech.paused) {
          this.speech.resume();
          setMode("playing");
        }
      });

      stopBtn.addEventListener("click", () => {
        if (this.speech.speaking) {
          this.speech.cancel();
          clearHighlight();
          setMode("idle");
        }
      });

      setMode("idle");
    }
  }

  customElements.define("x-notes-view", xNotesView);
}
