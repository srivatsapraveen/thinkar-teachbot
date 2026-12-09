if (!customElements.get('x-read-view')) {
  class xReadView extends HTMLElement {
    constructor() {
      super();
      this.lang = 'en-IN';
      this.recognition = null;
      this.isRecognizing = false;
      this.isPaused = false;
    }

    connectedCallback() {
      this.innerHTML = `
        <!-- Toolbar -->
        <div class="bg-light p-2 d-flex gap-2 align-items-center border rounded">
          <button id="btn-start" class="btn btn-sm btn-success">
            <i class="bi bi-mic-fill"></i> Start
          </button>
          <button id="btn-pause" class="btn btn-sm btn-warning d-none">
            <i class="bi bi-pause-fill"></i> Pause
          </button>
          <button id="btn-continue" class="btn btn-sm btn-primary d-none">
            <i class="bi bi-play-circle"></i> Continue
          </button>
          <button id="btn-restart" class="btn btn-sm btn-secondary d-none">
            <i class="bi bi-arrow-repeat"></i> Restart
          </button>
          <button id="btn-finish" class="btn btn-sm btn-danger d-none">
            <i class="bi bi-stop-fill"></i> Submit
          </button>

          <div class="ms-auto d-flex gap-2 align-items-center">
            <select id="lang-select" class="form-select form-select-sm w-auto" style="display:none"></select>
            <span id="status-badge" class="badge bg-secondary">Idle</span>
          </div>
        </div>

        <!-- Recognized area -->
        <div id="speech-card" class="border rounded p-2 mt-2 bg-light" style="max-height:4.5em; overflow-y:auto;">
          <div id="recognized-interim" class="small text-primary fst-italic"></div>

          <div id="recognized-final" class="small text-muted" style="line-height:1.5em; max-height:4.5em; overflow-y:auto;">
            Click on Start and start reading. When you are done, click on Submit and get your reading score
          </div>
        </div>

		<div id="eval-text" class="border rounded p-2 mt-2 d-none" style="max-height:350px; overflow-y:auto;">          
		
		</div>

        <!-- Markdown content -->
        <div id="content-card" class="border rounded p-2 mt-2" style="max-height:300px; overflow-y:auto;">
          <h6>Original content</h6>
          <div id="content"><em>Loading…</em></div>
        </div>
      `;

      // Elements
      this.$ = {
        btnStart: this.querySelector("#btn-start"),
        btnPause: this.querySelector("#btn-pause"),
        btnContinue: this.querySelector("#btn-continue"),
        btnRestart: this.querySelector("#btn-restart"),
        btnFinish: this.querySelector("#btn-finish"),
        langSelect: this.querySelector("#lang-select"),
        statusBadge: this.querySelector("#status-badge"),
        content: this.querySelector("#content"),
        contentCard: this.querySelector("#content-card"),
        speechCard: this.querySelector("#speech-card"),
        recognizedFinalEl: this.querySelector("#recognized-final"),
        recognizedInterimEl: this.querySelector("#recognized-interim"),
	    evalText: this.querySelector("#eval-text")

        //scoreBar: this.querySelector("#score-bar"),
        //scoring: this.querySelector("#scoring"),
		
		//scores : this.querySelector("#scores"),
        //scoreRecognition: this.querySelector("#score-recognition"),
        //scorePronunciation: this.querySelector("#score-pronunciation"),
        //scoreClarity: this.querySelector("#score-clarity"),
      };

      // Indian languages only
      const indianLangMap = {
        "en-IN": "English (India)",
        "hi-IN": "Hindi",
        "bn-IN": "Bengali",
        "ta-IN": "Tamil",
        "te-IN": "Telugu",
        "gu-IN": "Gujarati",
        "kn-IN": "Kannada",
        "ml-IN": "Malayalam",
        "mr-IN": "Marathi",
        "pa-IN": "Punjabi",
        "ur-IN": "Urdu"
      };
      const sortedLangs = Object.keys(indianLangMap).sort((a,b)=>a==="en-IN"?-1:b==="en-IN"?1:indianLangMap[a].localeCompare(indianLangMap[b]));
      this.$.langSelect.innerHTML = sortedLangs
        .map(l=>`<option value="${l}" ${l==="en-IN"?"selected":""}>${indianLangMap[l]}</option>`)
        .join("");
      this.$.langSelect.addEventListener("change",()=>{ this.lang=this.$.langSelect.value; if(this.recognition) this.recognition.lang=this.lang; });

      // Load markdown
      const url = this.getAttribute("src");
      if (url) {
        this._loadMarkdown(url);
      } else {
        this.$.content.textContent = "No markdown URL provided";
      }

      // Wire onfinish attribute to call a global handler (e.g., doSomething)
      const onfinishAttr = this.getAttribute("onfinish");
	  console.log("[xReadView] connectedCallback called, onfinishAttr =", onfinishAttr);
      //if (onfinishAttr && typeof window[onfinishAttr] === "function") {
	  if (onfinishAttr) {
		this.addEventListener("finish", () => {
		  console.log("[xReadView] finish event listener triggered");
		  try {
			console.log("[xReadView] Executing onfinishAttr code:", onfinishAttr);
			// Wrap the attribute string as a function body
			new Function(onfinishAttr)();
		  } catch (err) {
			console.error("Error executing onfinish:", err);
		  }
		});

		/*
        this.addEventListener("finish", () => {
          try { window[onfinishAttr](); } catch {}
        });
		*/
      }
	  else{
		console.log("[xReadView] No onfinish attribute found");  
	  }

      // Setup SpeechRecognition
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) {
        this.$.statusBadge.className="badge bg-danger";
        this.$.statusBadge.textContent="Not supported";
        this.$.btnStart.disabled=true;
        return;
      }
      this.recognition = new SR();
      this._configureRecognition();

      // Button handlers
      this.$.btnStart.addEventListener("click",()=>this._startRecognition());
      this.$.btnPause.addEventListener("click",()=>{
        this.isPaused=true;
        this._stopRecognition(false);
        this._setMode("paused");
      });
      this.$.btnContinue.addEventListener("click",()=>{
        if(this.isPaused){
          this.isPaused=false;
          this._startRecognition(true);
        }
      });
      this.$.btnRestart.addEventListener("click",()=>{
        // Cancel and immediately restart fresh
        this._stopRecognition(true);
        this._setMode("listening");
        this._startRecognition(false);
      });
      this.$.btnFinish.addEventListener("click",()=>{
		console.log("[xReadView] btnFinish click called.");
        this.isPaused=false;
        this._stopRecognition(true);
        this._setMode("idle");
        // Dispatch finish event
        this.dispatchEvent(new Event("finish"));
      });

      // Initial mode
      this._setMode("idle");
    }

    async _loadMarkdown(url) {
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const md = await res.text();
        const html = (window.marked && typeof window.marked.parse === "function")
          ? window.marked.parse(md)
          : this._escapeToPre(md);
        this.$.content.innerHTML = html;
      } catch (err) {
        this.$.content.innerHTML = `<div class="alert alert-warning">Failed to load markdown: ${err.message}</div>`;
      }
    }

    _escapeToPre(text) {
      const esc = text.replace(/[&<>]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;" }[c]));
      return `<pre>${esc}</pre>`;
    }

    _configureRecognition() {
      const r=this.recognition;
      r.lang=this.lang||'en-IN';
      r.interimResults=true;
      r.continuous = !_cp.isMobileDevice; // mobile often doesn't support continuous

      r.onstart=()=>{ this.isRecognizing=true; this._setMode("listening"); };
      r.onresult=(e)=>{
        let interim='',final='';
        for(let i=e.resultIndex;i<e.results.length;i++){
          const res=e.results[i],text=res[0].transcript;
          if(res.isFinal) final+=text; else interim+=text;
        }
        if(final) this._appendRecognizedLine(final,true);
        if(interim) this._appendRecognizedLine(interim,false);
      };
      r.onerror=()=>{ this.isRecognizing=false; this._setMode(this.isPaused?"paused":"idle"); };
      r.onend=()=>{ this.isRecognizing=false; this._setMode(this.isPaused?"paused":"idle"); };
    }

    _startRecognition(append=false){
	  this.$.evalText.classList.add("d-none");

      if(!append){
        this.$.recognizedFinalEl.textContent=""; 
        this.$.recognizedInterimEl.textContent="";
      }
      if(!this.recognition) return;
      this.recognition.lang=this.lang||'en-IN';

      try{
        this.recognition.start();
      }catch{
        try{ this.recognition.stop(); }catch{}
        setTimeout(()=>{ try{ this.recognition.start(); }catch{} },200);
      }
    }

    _stopRecognition(clear=true){
      if(this.recognition){
        try{ this.recognition.stop(); }catch{}
      }
      if(clear){
        //this.$.recognizedFinalEl.textContent="Speak to practice reading and get your reading score";
		this.$.recognizedFinalEl.textContent="";
        this.$.recognizedInterimEl.textContent="";
      }
    }

    _setMode(mode){
      const {btnStart,btnPause,btnContinue,btnRestart,btnFinish,statusBadge}=this.$;
      [btnStart,btnPause,btnContinue,btnRestart,btnFinish].forEach(b=>b.classList.add("d-none"));

      if(mode==="idle"){
        btnStart.classList.remove("d-none");
        statusBadge.className="badge bg-secondary";
        statusBadge.textContent="Idle";
      } else if(mode==="listening"){
        btnPause.classList.remove("d-none");
        btnRestart.classList.remove("d-none");
        btnFinish.classList.remove("d-none");
        statusBadge.className="badge bg-success";
        statusBadge.textContent="Listening";
      } else if(mode==="paused"){
        btnContinue.classList.remove("d-none");
        btnRestart.classList.remove("d-none");
        btnFinish.classList.remove("d-none");
        statusBadge.className="badge bg-warning";
        statusBadge.textContent="Paused";
      }
    }

	_appendRecognizedLine(line, isFinal = true) {
	  const target = isFinal ? this.$.recognizedFinalEl : this.$.recognizedInterimEl;
	  const lines = target.textContent.split("\n").filter(Boolean);
	  lines.push(line.trim());

	  // keep all if final, else only last 3
	  const output = isFinal ? lines : lines.slice(-3);

	  target.textContent = output.join("\n");
	  if (isFinal) this.$.recognizedInterimEl.textContent = "...";
	}

    computingScores() {	
	  this.$.btnStart.disabled=true;
	  //this.$.btnStart.classList.add("d-none");
	  this.$.speechCard.classList.add("d-none");
	  this.$.contentCard.classList.add("d-none");
	  this.$.evalText.classList.remove("d-none");
	  this.$.evalText.textContent = "Evaluating responses...";
      //this.$.scoreBar.classList.remove("d-none");
	  //this.$.scoring.classList.remove("d-none");	  
	}
    // Public helper: update scores and show the score bar
    setScores(_jscores) {
	  
	  //this.$.scoreRecognition.textContent = `Recognition Score: ${recognition.toFixed(2)}%`;
      //this.$.scorePronunciation.textContent = `Pronunciation Score: ${pronunciation.toFixed(2)}%`;
      //this.$.scoreClarity.textContent = `Clarity Score: ${clarity.toFixed(2)}%`;

	  //this.$.scoring.classList.add("d-none");	  
      //this.$.scores.classList.remove("d-none");

	  const rec = _jscores['r']
	  const pro = _jscores['p']
	  const cla = _jscores['c']
	  
	  let _html = `
		<div class="container my-3">
		  <div class="alert alert-info">
			<strong>Overall Evaluation:</strong><br>
			Recognition: ${rec}<br>
			Pronunciation: ${pro}<br>
			Clarity: ${cla}
		  </div>
		</div>
	  `;
		
	  this.$.evalText.innerHTML = _html;	  
    }
  }

  customElements.define("x-read-view", xReadView);
}
