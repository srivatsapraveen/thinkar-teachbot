_cp = _app.curr_page

_cp.init = function(){
	_cp.views.page = './fe/app/24004/mod04/web/eng/speak_answer_dtl.htm';
	_cp.api.item = '/be/app/24004/api/mod04/eng/';
	
	
	//If params then it is in EDIT mode. Else Add mode.
	if (_cp.params !== ''){
		_app.get(_cp.api.item + _cp.params, function(item_data){
			_cp.render_page(_cp.views.page,item_data);
			_cp.load();					
		});
	}
	else{
		_cp.render_page(_cp.views.page,'');		
		_cp.load();		
	}
	
}

var recognition = null;
_cp.load = function(){
	if (_app.curr_ses.user.chapter_id=='01'){
		_cp.questions = [
		"What happens when you join hands with your team?",
		"Why is helping each other important?",
		"Have you ever lost a game? How did you feel?"];
	}else{
		_cp.questions = [
		"Why was Chinna upset?",
		"How did Kamala help Chinna feel better?",
		"What did the fruit seller do by mistake?",
		"How did Chinna manage to buy the bells from Chacha in the end?"];
	}
	
	
	para=''
	if (_app.curr_ses.user.chapter_id == '01'){
		para=`<div class="Am aiL Al editable LW-avf tS-tW tS-tY" style="direction:ltr;min-height:288px;" id=":rk" hidefocus="true" aria-label="Message Body" writingsuggestions="false" g_editable="false" role="textbox" aria-multiline="true" contenteditable="false" tabindex="1" itacorner="6,7:1,1,0,0" spellcheck="false" aria-owns=":ty" aria-controls=":ty" aria-expanded="false">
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
		para='Chinna, a bright fourth grader, loved his pet goat, Tara. One day, he wanted to buy tinkling bells but realized he had lost his money, making him upset. His mother, Kamala, comforted him and gave him money to buy the bells. Later, a fruit seller mistakenly gave Chinna extra change. Though tempted to keep it, Kamala taught him the importance of honesty, and he returned it. The fruit seller praised him, and Kamala, proud of his good deed, bought the bells for him. Chinna happily tied them around Tara’s neck, cherishing his new treasure.'
	}


	const textParam = _cp.para || para
	const textElement = document.getElementById('lesson_text');
	if (textElement) {
		textElement.innerText = textParam;
		_cp.render_view(para, '', 'lesson_text');
	}
	
	// const initialQ = document.getElementById('botQuestion').innerText;
    // _cp.on.speakText(initialQ);
	
    _app.bind_event('#btnClose','click',_cp.on.Close);
    _app.bind_event('#checkGrammar','click',_cp.on.CheckGrammar);    
    _app.bind_event('#newQuestion','click',_cp.on.NewQuestion);    
    _app.bind_event('#speak','click',_cp.on.SpeakAns);    
    _app.bind_event('#read','click',_cp.on.speakText);    
   
}

//////////////////////////////////// Define all the custom events  ////////////////////
_cp.on.Close = function(){
	// _cp.on.reset_speech(); //Stop talking
	// _cp.on.stop_listening(); //Stop listening
	_app.nav_page('store.eng_chapter_lst','')
	return false;
}

_cp.on.Speak = function(){
	_app.nav_page('store.speak_answer_dtl');
	return false;
}

_cp.on.Read = function(){
	_app.nav_page('store.read_para_dtl');
	return false;
}

_cp.on.go = function(to){
	params={'c_id':_app.curr_ses.user.chapter_id,'content':to}
	_app.nav_page('store.eng_chapter_dtl',params)
}





// var _cp.questions = [
    // "Describe your favorite hobby in a few sentences.",
    // "Talk about a place you'd love to visit.",
    // "What do you usually do on weekends?",
    // "Who is someone you admire and why?",
    // "What is your dream job?"
  // ];

_cp.on.speakText = function(text){
	initialQ = document.getElementById('botQuestion').innerText;
    const synth = window.speechSynthesis;
    const utter = new SpeechSynthesisUtterance(initialQ);
    utter.lang = 'en-US';
    synth.cancel(); // Stop any current speech
    synth.speak(utter);
  }


_cp.on.NewQuestion = function(){
	if (recognition) {
    recognition.stop();
    recognition = null;
	}
    _cp.q = _cp.questions[Math.floor(Math.random() * _cp.questions.length)];
    document.getElementById('botQuestion').innerText = _cp.q ;
    document.getElementById('userAnswer').value = "";
    document.getElementById('resultContainer').classList.add('d-none');
    // _cp.on.speakText(_cp.q );
  }


_cp.on.SpeakAns = function(){
    recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
    recognition.lang = 'en-US';
    recognition.interimResults = true;
	recognition.continuous = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const speechResult = event.results[0][0].transcript;
      document.getElementById('userAnswer').value = speechResult;
    };

    recognition.onerror = (event) => {
      alert('Speech error: ' + event.error);
    };

    recognition.start();
  }

_cp.on.CheckGrammar = function(){
	recognition.stop();
    const resp_text = document.getElementById('userAnswer').value.trim();
	const initialQ = document.getElementById('botQuestion').innerText;
	// const cnotes = document.getElementById('chap_notes').innerText;
	
    if (!resp_text) {
      alert("Please enter or speak your answer first.");
      return;
    }

	let pre_prompt = 'You are a high school english teacher for grade 4 who is teaching the given content.';
	
	txt_prompt = 'Evaluate the given answer to an English question based on the provided chapter notes, ensuring grammatical accuracy, clarity, coherence, and overall quality. Give the feedback in brief bullet points with not more than 100 words using simple words for a grade 4 student and also include an overall score for the response on a scale of 1 to 10. Also give an alternative response in less then 25 words that has a score of 10.';
	//txt_prompt += 'chapter notes : ' + cnotes;
	txt_prompt += 'Question : ' + initialQ;
	txt_prompt += 'Answer : ' + resp_text;
	
	_app.log(txt_prompt);
	let j_dat = {
		pre_prompt: pre_prompt,
		q: txt_prompt,
	};

	_app.post("/be/app/24004/api/mod04/convs/askGPTen", JSON.stringify(j_dat), function (result) {
		_app.log(result);
		document.getElementById('feedbackText').innerText = result;
		document.getElementById('resultContainer').classList.remove('d-none');
	});

    // Simulated feedback (replace this with real grammar check API)
	/*
    let feedback = "Nice try! But check your use of tenses and punctuation.";
    let rating = Math.floor(Math.random() * 3) + 7; // 7–9

    if (text.length < 10) {
      feedback = "Try writing a bit more to express your thoughts clearly.";
      rating = 5;
    }

    document.getElementById('feedbackText').innerText = feedback;
    //document.getElementById('ratingScore').innerText = rating;
    document.getElementById('resultContainer').classList.remove('d-none');
	*/
  }

// Speak the default question on page load
// window.onload = () => {
    // const initialQ = document.getElementById('botQuestion').innerText;
    // _cp.on.speakText(initialQ);
  // };


 
 

_cp.init();
