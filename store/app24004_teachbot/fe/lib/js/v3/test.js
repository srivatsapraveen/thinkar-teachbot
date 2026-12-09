if (!customElements.get('x-test-view')) {
  class xTestView extends HTMLElement {
    constructor() {
      super();
      this.recognition = null;
      this.questions = [];
      this.currentIndex = 0;
      this.answers = [];
	  this.q_count = 0;
    }

    async connectedCallback() {
      const url = this.getAttribute("src");
      if (!url) {
        this.innerHTML = `<p class="text-danger">No markdown URL provided</p>`;
        return;
      }

      //const response = await fetch(url);
      //const data = await response.text();	  	  

      this.innerHTML = `
        <div class="qa-bar bg-light p-2 d-flex gap-2 align-items-center border rounded"> 
          <button id="btn-start" class="btn btn-sm btn-success"> <i class="bi bi-play-fill"></i> Start Test</button> 
          <button id="btn-answer" class="btn btn-sm btn-primary d-none"> <i class="bi bi-mic-fill"></i> Answer </button> 
          <button id="btn-clear" class="btn btn-sm btn-warning d-none"> <i class="bi bi-x-circle"></i> Clear </button> 
          <button id="btn-next" class="btn btn-sm btn-info d-none"> <i class="bi bi-arrow-right-circle"></i> Next </button> 
          <button id="btn-submit" class="btn btn-sm btn-danger d-none"> <i class="bi bi-check-circle"></i> Submit </button> 

		  <!-- Right-aligned section -->
		  <div class="d-flex align-items-center gap-2 ms-auto">
			<select id="quiz_len" class="form-select form-select-sm d-none d-md-inline-block" 
					style="width:120px">
			  <option value="3" selected>Small</option>
			  <option value="7">Medium</option>
			  <option value="12">Long</option>
			</select>
			<h6 id="lbl_pos" class="mb-0 mt-1">0 / 3</h6>
		  </div>

        </div>
        <div id="question-card" class="bg-light p-2 mt-2 border rounded d-none">
          <p id="question-text" class="fw-bold"></p>
          <p id="answer-text" class="text-muted fst-italic"></p>
        </div>

        <!-- Markdown content -->
		<div id="content-text" class="border rounded p-2 mt-2" style="max-height:350px; overflow-y:auto;">          
			<h3>Test Instructions</h3>
			
			<p>Click the <strong>Start</strong> button to begin the test.</p>
			
			<p>You will be presented with a set of questions. For each question, you need to <strong>speak your answer</strong>.</p>
			
			<p>There is <strong>no time limit</strong>. Take your time to read the question carefully.</p>
			
			<p>When you are ready, click the <strong>Answer</strong> button and speak your response.</p>
			
			<p>After answering, click the <strong>Next</strong> button to move forward. If you wish to skip a question, simply click <strong>Next</strong>.</p>
			
			<p>On the final question, after answering, click <strong>Submit</strong> to view your scores.</p>
			
			<p><em>Note:</em> You cannot go back to previous questions once you move forward.</p>
		</div>

		<div id="eval-text" class="border rounded p-2 mt-2 d-none" style="max-height:350px; overflow-y:auto;">          
		
		</div>
		
      `;

      const startBtn = this.querySelector("#btn-start");
      const answerBtn = this.querySelector("#btn-answer");
      const clearBtn = this.querySelector("#btn-clear");
      const nextBtn = this.querySelector("#btn-next");
      const submitBtn = this.querySelector("#btn-submit");
      const questionCard = this.querySelector("#question-card");
      const questionText = this.querySelector("#question-text");
      const answerText = this.querySelector("#answer-text");
      const contentText = this.querySelector("#content-text");
      const evalText = this.querySelector("#eval-text");
	  

      const qCount = this.querySelector("#quiz_len");
      const qCountText = this.querySelector("#lbl_pos");

      // Setup speech recognition
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.recognition.lang = "en-IN";
        this.recognition.continuous = false;
        this.recognition.interimResults = false;

        this.recognition.onresult = (event) => {
          const transcript = event.results[0][0].transcript;
          this.answers[this.currentIndex] = transcript;
          answerText.textContent = transcript;
        };
      }

	  this.q_count = qCount.value;
      // Generate dummy questions from markdown (replace with smarter logic)
      const generateQuestions = () => {
		  
        questionCard.classList.remove("d-none");
        questionText.textContent = "Generating Questions...";
		  
		let j_dat = {
			'q_count':this.q_count,
			'q_md_url':url
		}

		_app.post("/be/app/24004/api/mod03/convs/test",JSON.stringify(j_dat),(result) => {
			console.log(result);
			this.questions = result;
			this.answers = new Array(this.questions.length).fill("");
			this.currentIndex = 0;
			showQuestion(this.currentIndex);
		});			

      };

      const showQuestion = (index) => {		  
        questionCard.classList.remove("d-none");
        questionText.textContent = this.questions[index];
		answerText.textContent = "Click Answer and then speak the answer."
		qCountText.textContent = (this.currentIndex + 1) + " / " + this.questions.length
        answerBtn.classList.remove("d-none");
        clearBtn.classList.remove("d-none");
		startBtn.classList.add("d-none");
		answerBtn.disabled = false;

        if (index < this.questions.length - 1) {
          nextBtn.classList.remove("d-none");
          submitBtn.classList.add("d-none");
        } else {
          nextBtn.classList.add("d-none");
          submitBtn.classList.remove("d-none");
        }
      };

	  qCount.addEventListener("change", () => {
		qCountText.textContent = "0 / " + qCount.value;		  
	  });

      startBtn.addEventListener("click", () => {
		contentText.classList.add("d-none");
		generateQuestions();
		//this.q_count = qCount.value;
        //this.questions = generateQuestions(this.q_count); // n=3 for demo
		//console.log(this.questions);
        //this.answers = new Array(this.questions.length).fill("");
        //this.currentIndex = 0;
        //showQuestion(this.currentIndex);
      });

      answerBtn.addEventListener("click", () => {
        if (this.recognition) this.recognition.start();
		answerBtn.disabled = true;
      });

      clearBtn.addEventListener("click", () => {
        this.answers[this.currentIndex] = "";
		answerText.textContent = "Click Answer and then speak the answer."
		answerBtn.disabled = false;
      });

      nextBtn.addEventListener("click", () => {
        if (this.currentIndex < this.questions.length - 1) {
          this.currentIndex++;
          showQuestion(this.currentIndex);
		  qCountText.textContent = (this.currentIndex + 1) + ' / ' + this.q_count
        }
      });

      submitBtn.addEventListener("click", () => {

		questionCard.classList.add("d-none");
		evalText.classList.remove("d-none");
		evalText.textContent = "Evaluating responses...";

		const answers_json = this.questions.map((q, i) => ({
		  q: q,
		  a: this.answers[i]
		}));

		_app.post("/be/app/24004/api/mod03/convs/eval",JSON.stringify(answers_json),(data) => {
			console.log(data);

			let _html = `
			<div class="container my-3">
			  <div class="alert alert-info">
				<strong>Overall Evaluation:</strong><br>
				Grammar: ${data.summary.overall_grammar}<br>
				Accuracy: ${data.summary.overall_accuracy}
			  </div>
			  ${data.evaluations.map((ev, idx) => `
				<div class="card mb-3">
				  <div class="card-header fw-bold">
					Question ${idx + 1}
				  </div>
				  <div class="card-body">
					<p class="mb-2"><span class="fw-bold">Q:</span> ${ev.question}</p>
					<p class="mb-2"><span class="fw-bold">A:</span> ${ev.answer}</p>
					<p class="mb-2"><span class="badge bg-primary">Grammar: ${ev.grammar}</span> 
					   <span class="badge bg-success">Accuracy: ${ev.accuracy}</span></p>
					<div class="mb-2">
					  <p class="fw-bold mb-1">Mistakes:</p>
					  <ul class="list-group list-group-flush">
						${ev.mistakes.map(m => `<li class="list-group-item">${m}</li>`).join("")}
					  </ul>
					</div>
					<div>
					  <p class="fw-bold mb-1">Suggestions:</p>
					  <ul class="list-group list-group-flush">
						${ev.suggestions.map(s => `<li class="list-group-item">${s}</li>`).join("")}
					  </ul>
					</div>
				  </div>
				</div>
			  `).join("")}
			</div>
			`;
			
			evalText.innerHTML = _html;
			//contentText.textContent	= "Answers submitted:\n" + this.answers.map((a,i)=>`${this.questions[i]} -> ${a}`).join("\n")	
		});			
		
      });
    }
  }
  customElements.define("x-test-view", xTestView);
}
