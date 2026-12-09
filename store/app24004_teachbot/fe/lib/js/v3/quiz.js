/*
quiz_on_start
quiz_on_ask
quiz_on_answer
quiz_on_submit
quiz_on_eval
quiz_on_next
*/

_cp.data.score = { total: 0, right: 0, wrong: 0 };

_cp.on.showQuiz = function(){
	//let languageOptions = _cp.on.getlangOptions(_app.curr_ses.app["languages"]);
	let languageOptions = _cp.on.getlangOptions(_app.curr_ses.app["languages"],_app.curr_ses.app.curr_book.book_lang);
	
	qna_url = `
	<div class="row my-2 align-items-center">
	  <div class="col d-flex flex-wrap align-items-center gap-2">
		<button type="button" class="btn btn-sm btn-primary" id="btnStart">Start Quiz</button>
		
		<select id="quiz_len" class="form-select form-select-sm d-none d-md-inline-block" style="width:120px" onchange="_cp.on.setQLen();">
		  <option value="3" selected>Small</option>
		  <option value="7">Medium</option>
		  <option value="12">Long</option>
		</select>
		
		<h6 id="lbl_pos" class="mb-0 mt-1">0 / 3</h6>
	  </div>

	  <div class="col-auto d-flex flex-wrap justify-content-end align-items-center gap-2">
		<select id="listen_lang" class="form-select form-select-sm" style="width:140px">
		  ${languageOptions}
		</select>
		
		<select id="speak_lang" class="form-select form-select-sm d-none d-md-inline-block" style="max-width:100px"></select>
		
		<button type="button" class="btn btn-sm btn-primary" id="btnSpeak">Read</button>
		<button type="button" class="btn btn-sm btn-primary" id="btnNext">Next</button>
	  </div>
	</div>

	<div id="div_quiz" class="border border-secondary border-1 rounded mt-2 p-2" style="min-height:210px; overflow-y: scroll;">

	</div>
	
	<div class="row mt-2">
	  <!-- Column A: div_01 -->
		<div class="d-flex justify-content-between align-items-center mt-2">
		  <div class="d-flex flex-wrap gap-2">
			<button type="button" class="btn btn-sm btn-success" id="btnSubmit">Submit</button>
		  </div>
		  <div>
			<h5 id="lbl_score" class="mb-0 ms-2"></h5>        
		  </div>
		</div>

	  <!-- Column B: div_02 -->
	  <div class="col-12 mt-2" id="div_02">
		<div class="border border-secondary border-1 rounded p-2" style="height:100px; overflow-y: scroll;">
		  <h6 id="speak_ans"></h6>
		  <p id="ans_notes"></p>
		</div>
	  </div>
	</div>

	`

	//$('#content_view_id').html(qna_url);
	_cp.on.render_view(qna_url);
	
	_cp.on.popVoices();
	_cp.on.initSpeech();

	$("#btnStart").unbind().bind('click', function(e) {_cp.on.quiz_on_start();});
	$("#btnSpeak").unbind().bind('click', function(e) {_cp.on.quiz_on_ask();});
	$("#btnNext").unbind().bind('click', function(e) {_cp.on.quiz_on_next();});
	
	//$("#btnListen").unbind().bind('click', function(e) {_cp.on.quiz_on_answer();});
	//$("#btnEdit").unbind().bind('click', function(e) {_cp.on.quiz_on_edit();});
	//$("#btnSelect").unbind().bind('click', function(e) {_cp.on.quiz_on_select();});
	//$("#btnClear").unbind().bind('click', function(e) {_cp.on.quiz_on_clear();});

	$("#btnSubmit").unbind().bind('click', function(e) {_cp.on.quiz_on_submit();});	
	$('#listen_lang').change(function () {_cp.on.switch_quiz_lang();});

	//$("#btnSwitchView").unbind().bind('click', function(e) {_cp.on.switch_view();});
	//$("#final_span").unbind().bind('focus', function(e) {_cp.on.removePlaceholder();});
	//$("#final_span").bind('blur', function(e) {_cp.on.addPlaceholder();});
	
	if (_cp.isMobileDevice){
		document.getElementById('speak_lang').style.display = 'none';
	}
	
	//_cp.on.switch_view();
	_cp.on.quiz_on_init();
	_cp.on.switch_quiz_lang();
	//$('#btnListen').click(function () {listenQnA();});
}

_cp.on.switch_quiz_lang = function(){	
	_cp.on.set_voice($('#speak_lang'),$('#listen_lang').val());	
}

_cp.on.setQLen = function(){
	$('#lbl_pos').text(' 0 / ' + $('#quiz_len').val());
}

e_list = []
q_list = []
q_count = 0;
curr_q = 0;
_cp.on.quiz_on_init = function(){

	_cp.on.stop_listening();
	_cp.on.reset_speech();

	$('#btnStart').prop('disabled', false);
	$('#btnSpeak').prop('disabled', true);
	$('#btnNext').prop('disabled', true);
	$('#btnSubmit').prop('disabled', true);
		
	_cp.on.set_voice($('#speak_lang'),'en-IN');
	
	q_list = []
	q_count = 0;
	curr_q = 0;

	speech_text = []	
}

_cp.on.quiz_on_start = function(){
	q_count = $('#quiz_len').val();
	title = $('#id_title').val();
	topics = $('#id_bot_prompt').val();
	grade = $('#id_grdtitle').val();
	subject = $('#id_subtitle').val();
	
	$('#btnStart').prop('disabled', true);
	$('#div_quiz').html('Generating the questions... please wait..');
	
	j_ses = {
		'school':{'id':'','name':''},
		'hub':{'id':'','name':''},
		'district':{'id':'','name':''},
		'circle':{'id':'','name':''},
		'grade':{'id':'','name':_cp.data.chapter_info["grade_name"]},
		'subject':{'id':'','name':_cp.data.chapter_info["subject_name"]},
		'book':{'id':'','name':_cp.data.chapter_info["book_name"]},
		'chapter':{'id':'','name':_cp.data.chapter_info["title"]},
		'topics':_cp.data.chapter_info["prompt"],
		'book_lang':'en'
	}

	//To the quiz function, send a json with the following params
	q_lang = $('#listen_lang').val();
	
	q_md_url = ''	
	if (_cp.data.chapter_info["markdownurl"] !== '')
		q_md_url = _cp.data.chapter_info["markdownurl"]
	
	j_dat = {
		'j_ses':j_ses,
		'q_lang':q_lang,
		'q_count':q_count,
		'q_md_url':q_md_url
	}
	
	_app.post("/be/app/24004/api/mod03/convs/quiz",JSON.stringify(j_dat),function (result) {
	   console.log(result);	
	   q_list = result;
		_cp.on.quiz_on_ask();
	});			


	/*
    q_text = 'You are a high school teacher for ' + grade + ' in ' + subject + '. Generate' + q_count + ' multiple-choice questions about' + title + ' including topics around ' + topics + ' and give 4 options to choose from. Return the question, options and answer as a single json in the following format [{"question":"What is earth?","options":["Option A. planet.","Option B. star.","Option C. universe.","Option D. atom."],"answer":"Option A. planet."}]'
    pre_prompt = ''
	post_prompt = 'Ensure that the output is a properly validated JSON.'
	
	//At this stage the quiz info is NOT logged. It is done after the answer.
	j_dat = {'log':'F','mode':'QUIZ','pre_prompt': pre_prompt, 'q': q_text, 'post_prompt':post_prompt}
		
	testMode = false;
	if (testMode){		
		e_list= [
			  {
				"question": "What is the process called when a liquid changes into a gas?",
				"options": {
				  "1": "Option A : Evaporation",
				  "2": "Option B : Condensation",
				  "3": "Option C : Freezing",
				  "4": "Option D : Melting"
				},
				"answer": 1,
				"answer_notes": "Condensation is the correct process",
			  },
			  {
				"question": "Which of the following is an example of a renewable resource?",
				"options": {
				  "1": "Option A : Coal",
				  "2": "Option B : Natural gas",
				  "3": "Option C : Solar energy",
				  "4": "Option D : Nuclear energy"
				},
				"answer": 3,
				"answer_notes": "Coal is the correct ans",
			  },
			  {
				"question": "Which of the following is an example of a chemical change?",
				"options": {
				  "1": "Option A : Cutting paper",
				  "2": "Option B : Melting ice",
				  "3": "Option C : Burning wood",
				  "4": "Option D : Dissolving sugar in water"
				},
				"answer": 3,
				"answer_notes": "Burning Wood is the correct ans",
			  }
			]

			lang = 'English'	
			if ($('#listen_lang').val() === 'kn-IN'){lang = 'Kannada'}
			if ($('#listen_lang').val() === 'ta-IN'){lang = 'Tamil'}
			if ($('#listen_lang').val() === 'te-IN'){lang = 'Telugu'}

			if (lang !== 'English'){				
				$.ajax({
				   url: "/be/app/24004/api/mod03/convs/translate-quiz", 
				   type: "POST",
				   dataType: "json",
				   contentType: "application/json; charset=utf-8",
				   data: JSON.stringify(e_list),
				   success: function (result) {
						q_list = result;
						_cp.on.quiz_on_ask();
					},
					error: function (err) {
					// check the err for error details
					}
				}); // ajax call closing								
			}
			else{
				q_list = e_list;
				_cp.on.quiz_on_ask();					
			}

	}
	else{
		_app.post("/be/app/24004/api/mod03/convs/askGPT",JSON.stringify(j_dat),function (result) {
			console.log(result);
			e_list = JSON.parse(result);
			lang = 'en'	
			if ($('#listen_lang').val() === 'hi-IN'){lang = 'hi'}
			if ($('#listen_lang').val() === 'kn-IN'){lang = 'kn'}
			if ($('#listen_lang').val() === 'ta-IN'){lang = 'ta'}
			if ($('#listen_lang').val() === 'te-IN'){lang = 'te'}
			if ($('#listen_lang').val() === 'gu-IN'){lang = 'gu'}

			if ($('#listen_lang').val() === 'mr-IN'){lang = 'mr'}
			if ($('#listen_lang').val() === 'bn-IN'){lang = 'bn'}
			if ($('#listen_lang').val() === 'ml-IN'){lang = 'ml'}

			if (lang !== 'en'){
				_app.log('Translating Quiz to ');
				$.ajax({
				   url: "/be/app/24004/api/mod03/convs/translate-quiz?to_lang=" + lang, 
				   type: "POST",
				   dataType: "json",
				   contentType: "application/json; charset=utf-8",
				   data: JSON.stringify(e_list),
				   success: function (result) {
						q_list = result;
						_cp.on.quiz_on_ask();
					},
					error: function (err) {
					// check the err for error details
					}
				}); // ajax call closing								
			}
			else{
				q_list = e_list;
				_cp.on.quiz_on_ask();					
			}
		});	
	}
	*/
}

_cp.on.quiz_on_ask = function(){
	_cp.data.score.total = q_list.length
	
	$('#lbl_pos').text((curr_q + 1) + ' / ' + q_count);
	$('#final_span').text('')
	$('#speak_ans').html('');
	$('#ans_notes').html('');
	
	let q = q_list[curr_q];

	let _quiz = `
	  <div class="quiz-card">
		<h6>${q.question}</h6>
		<div id="quiz-options">
		  ${Object.keys(q.options).map(key => `
			<div class="form-check">
			  <input class="form-check-input" type="radio" 
					 name="quizOption" id="option${key}" value="${key}">
			  <label class="form-check-label" for="option${key}">
				${q.options[key]}
			  </label>
			</div>
		  `).join('')}
		</div>
		<div id="quiz-feedback" class="mt-2 fw-bold"></div>
	  </div>
	`;

	// Render into your div
	$('#div_quiz').html(_quiz);
	
	speech_text = [
		q_list[curr_q].question,
		q_list[curr_q].options["1"],
		q_list[curr_q].options["2"],
		q_list[curr_q].options["3"],
		q_list[curr_q].options["4"]
	]
	
	for (let j = 0; j < speech_text.length; j++) {
		_app.log('Speaking...' + speech_text[j]);
		_cp.on.speak_text(speech_text[j]);	
	}
	
	$('#btnStart').prop('disabled', true);
	$('#btnSpeak').prop('disabled', false);
	$('#btnNext').prop('disabled', true);

	//$('#btnListen').prop('disabled', false);
	//$('#btnEdit').prop('disabled', false);
	//$('#btnSelect').prop('disabled', false);
	
	$('#btnSubmit').prop('disabled', false);
	//$('#btnClear').prop('disabled', true);
	
}

_cp.on.quiz_on_next = function(){
	_cp.on.reset_speech(); //Stop talking
	if (curr_q < q_count - 1){
		curr_q = curr_q + 1;
		_cp.on.quiz_on_ask();
	}
	else {
		alert('End of Quiz.');
	}
}

_cp.data.eval_texts = {
  en: {none: "You did not answer this question.", right: "Your answer is correct.", wrong: "Your answer is wrong. The correct answer is "},
  kn: {none: "ನೀವು ಈ ಪ್ರಶ್ನೆಗೆ ಉತ್ತರಿಸಲಿಲ್ಲ.", right: "ನಿಮ್ಮ ಉತ್ತರ ಸರಿಯಾಗಿದೆ.", wrong: "ನಿಮ್ಮ ಉತ್ತರ ತಪ್ಪಾಗಿದೆ. ಸರಿಯಾದ ಉತ್ತರ "},
  hi: {none: "आपने इस प्रश्न का उत्तर नहीं दिया।", right: "आपका उत्तर सही है।", wrong: "आपका उत्तर गलत है। सही उत्तर है "},
  ta: {none: "நீங்கள் இந்த கேள்விக்கு பதில் அளிக்கவில்லை.", right: "உங்கள் பதில் சரியாக உள்ளது.", wrong: "உங்கள் பதில் தவறானது. சரியான பதில் "},
  te: {none: "మీరు ఈ ప్రశ్నకు సమాధానం ఇవ్వలేదు.", right: "మీ సమాధానం సరైనది.", wrong: "మీ సమాధానం తప్పు. సరైన సమాధానం "},
  gu: {none: "તમે આ પ્રશ્નનો જવાબ આપ્યો નથી.", right: "તમારો જવાબ સાચો છે.", wrong: "તમારો જવાબ ખોટો છે. સાચો જવાબ છે "},
  mr: {none: "तुम्ही या प्रश्नाचे उत्तर दिले नाही.", right: "तुमचे उत्तर बरोबर आहे.", wrong: "तुमचे उत्तर चुकीचे आहे. बरोबर उत्तर आहे "},
  bn: {none: "আপনি এই প্রশ্নের উত্তর দেননি।", right: "আপনার উত্তর সঠিক।", wrong: "আপনার উত্তর ভুল। সঠিক উত্তর হলো "},
  ml: {none: "നിങ്ങൾ ഈ ചോദ്യത്തിന് ഉത്തരം നൽകിയിട്ടില്ല.", right: "നിങ്ങളുടെ ഉത്തരം ശരിയാണ്.", wrong: "നിങ്ങളുടെ ഉത്തരം തെറ്റാണ്. ശരിയായ ഉത്തരം "}
};

_cp.on.quiz_on_submit = function() {
  _cp.on.reset_speech(); //Stop talking

  // Current quiz object
  let q = q_list[curr_q];

  // Selected language
  let lang = $('#listen_lang').val();
  lang = lang.substring(0, 2);

  // Find the selected radio option
  let selected = $('input[name="quizOption"]:checked').val();

  // If no option selected
  conv_log = {}
  conv_log['conv_id'] = _cp.data.conv_id
  conv_log['type'] = 'QUIZ';
  conv_log['l'] = $('#listen_lang').val();
  conv_log['q'] = q.question
  
  if (!selected) {
    $('#speak_ans').html(_cp.data.eval_texts[lang].none);
	speech_text = [_cp.data.eval_texts[lang].none]
	conv_log['a'] = 'Skipped'
	conv_log['s'] = 0
  }
  else{
	  // Compare with correct answer
	  if (parseInt(selected) === q.answer) {
		_cp.data.score.right++;
		$('#speak_ans').html('✅ ' + _cp.data.eval_texts[lang].right);
		$('#ans_notes').html(q.answer_notes);
		speech_text = [_cp.data.eval_texts[lang].right,q.answer_notes]
		conv_log['a'] = q.options[q.answer]
		conv_log['s'] = 1
	  } else {
		_cp.data.score.wrong++;
		$('#speak_ans').html('❌ ' + _cp.data.eval_texts[lang].wrong + q.options[q.answer]);
		$('#ans_notes').html(q.answer_notes);
		speech_text = [_cp.data.eval_texts[lang].wrong + q.options[q.answer],q.answer_notes]
		conv_log['a'] = q.options[q.answer]
		conv_log['s'] = 0
	  }

	  // Update scoreboard label
	  $('#lbl_score').text(
		'[' + _cp.data.score.right + ' correct,' + _cp.data.score.wrong + ' wrong] ' +
		'Score : ' + _cp.data.score.right + ' / ' + $('#quiz_len').val()
		// 'Score : ' + _cp.data.score.right + ' / ' + _cp.data.score.total
	  );

	_cp.log_conv(conv_log);
  }
  
  for (let j = 0; j < speech_text.length; j++) {
	_app.log('Speaking...' + speech_text[j]);
	_cp.on.speak_text(speech_text[j]);	
  }
    
  $('#btnStart').prop('disabled', true);
  $('#btnSpeak').prop('disabled', true);
  $('#btnNext').prop('disabled', false);
  $('#btnSubmit').prop('disabled', true);
  
};



_cp.on.speak_text = function(txt){

	speechSynthesis.onvoiceschanged = null;

	const selectedOption = $("#speak_lang").val();
	const utterThis = new SpeechSynthesisUtterance(txt);

	utterThis.onend = function (event) {
	  console.log("SpeechSynthesisUtterance.onend");
	};

	utterThis.onerror = function (event) {
	  console.error("SpeechSynthesisUtterance.onerror");
	};
	
	for (let i = 0; i < my_voices.length; i++) {
	  if (my_voices[i].name === selectedOption) {
		utterThis.voice = my_voices[i];
	  }
	}	
	console.log(utterThis.voice);
	synth.speak(utterThis);
}
/*
_cp.on.removePlaceholder = function(){
	_app.log('Removing placeholder');	
	
    if (final_span.textContent.trim() === 'Type your answer here...') {
      final_span.textContent = '';
      final_span.style.color = 'black'; // Change text color to normal
    }
	
}

_cp.on.addPlaceholder = function(){	
	_app.log('Adding placeholder');	
	
	if (final_span.textContent.trim() === '') {
	  final_span.textContent = 'Type your answer here...';
	  final_span.style.color = 'gray'; // Placeholder text color
	}
	
}
*/
  
/*  
_cp.on.quiz_on_edit = function(){	
	$('#final_span').prop('contenteditable', true); //The div is now editable.
	_cp.on.addPlaceholder();
	
	_cp.on.reset_speech(); //Stop talking
	_cp.on.stop_listening(); //Stop listening
	$('#qtext').hide();
	$('#qtalk').show();

	$('#btnStart').prop('disabled', true);
	$('#btnSpeak').prop('disabled', true);
	$('#btnNext').prop('disabled', true);

	$('#btnListen').prop('disabled', true);
	$('#btnEdit').prop('disabled', true);
	$('#btnSelect').prop('disabled', true);

	$('#btnSubmit').prop('disabled', false);	
	$('#btnClear').prop('disabled', false);
	
}

_cp.on.quiz_on_select = function(){	
	$('#final_span').prop('contenteditable', false);
	_cp.on.reset_speech(); //Stop talking
	_cp.on.stop_listening(); //Stop listening

	$('#qtext').show();
	$('#qtalk').hide();

	$('#btnStart').prop('disabled', true);
	$('#btnSpeak').prop('disabled', true);
	$('#btnNext').prop('disabled', true);

	$('#btnListen').prop('disabled', true);
	$('#btnEdit').prop('disabled', true);
	$('#btnSelect').prop('disabled', true);

	$('#btnSubmit').prop('disabled', false);	
	$('#btnClear').prop('disabled', false);
}


_cp.on.quiz_on_answer = function(){
	$('#final_span').prop('contenteditable', false);
	_cp.on.reset_speech(); //Stop talking
	_cp.on.start_listening(); //Start listening

	$('#qtext').hide();
	$('#qtalk').show();
	
	$('#btnStart').prop('disabled', true);
	$('#btnSpeak').prop('disabled', true);
	$('#btnNext').prop('disabled', true);

	$('#btnListen').prop('disabled', true);
	$('#btnEdit').prop('disabled', true);
	$('#btnSelect').prop('disabled', true);
	
	$('#btnSubmit').prop('disabled', false);
	$('#btnClear').prop('disabled', false);
	
}

_cp.on.quiz_on_clear = function(){
	
	_cp.on.stop_listening();
	
	$('#qtext').hide();
	$('#qtalk').show();
	
	final_span.innerHTML = '';
	interim_span.innerHTML = '';
	$('#final_span').text('')
	$('#speak_ans').html('');

	$('#btnListen').prop('disabled', false);
	$('#btnEdit').prop('disabled', false);
	$('#btnSelect').prop('disabled', false);
	
	$('#btnSubmit').prop('disabled', true);
	$('#btnClear').prop('disabled', true);

}
*/

/*
_cp.on.quiz_on_submit2 = function(){
	
	_cp.on.removePlaceholder();
	
	if ($('#qtext').is(":visible")){
		//Set the user selection to the final_answer and send the choice.
		const selectedValue = $('input[name="qopt"]:checked').val(); // Get the value of the selected radio button
		$('#final_span').text(selectedValue === undefined ? '' : selectedValue)
	}
	
	//alert('submitting..');
	_cp.on.stop_listening();	

	lang = 'en'	
	if ($('#listen_lang').val() === 'hi-IN'){lang = 'hi'}
	if ($('#listen_lang').val() === 'kn-IN'){lang = 'kn'}
	if ($('#listen_lang').val() === 'ta-IN'){lang = 'ta'}
	if ($('#listen_lang').val() === 'te-IN'){lang = 'te'}
	if ($('#listen_lang').val() === 'gu-IN'){lang = 'gu'}

	if ($('#listen_lang').val() === 'mr-IN'){lang = 'mr'}
	if ($('#listen_lang').val() === 'bn-IN'){lang = 'bn'}
	if ($('#listen_lang').val() === 'ml-IN'){lang = 'ml'}
	
	if (lang === 'en') {
		user_response_en = $('#final_span').text()
		_cp.on.quiz_eval(user_response_en);
	}
	else {
		//If lang is non-english - Convert user response to english and evalutate.
		user_response = $('#final_span').text()
		j_dat = {from_lang: lang, to_lang: 'en', txt_body : user_response}
		console.log(j_dat);
		
		$.ajax({
		   url: "/be/app/24004/api/mod03/convs/translate", 
		   type: "POST",
		   dataType: "json",
		   contentType: "application/json; charset=utf-8",
		   data: JSON.stringify(j_dat),
		   success: function (result) {
				console.log(result);
				user_response_en = result;
				_cp.on.quiz_eval(user_response_en);
			},
			error: function (err) {
			// check the err for error details
			}
		}); // ajax call closing				
	}

	$('#btnStart').prop('disabled', true);
	$('#btnSpeak').prop('disabled', true);
	$('#btnNext').prop('disabled', false);

	$('#btnListen').prop('disabled', true);
	$('#btnEdit').prop('disabled', true);
	$('#btnSelect').prop('disabled', true);
	
	$('#btnSubmit').prop('disabled', true);
	$('#btnClear').prop('disabled', true);	
}

_cp.on.quiz_eval = function(user_response_en){
    q_text = '"user answer": "' + user_response_en + '"'
    pre_prompt = '"question": "' + e_list[curr_q].question + '",'
	pre_prompt += '"options": "' + e_list[curr_q].options + '",'
	pre_prompt += '"correct answer": "' + e_list[curr_q].answer + '",'
		
	post_prompt = 'If the user answer is similar to the correct answer, mark eval as correct.'
	post_prompt += 'If the user answer is not similar to the correct answer, mark eval as wrong.'
	post_prompt += 'If the user answer is blank, mark eval as wrong.'
	post_prompt += 'Add a one line explanation of the correct answer.'
	post_prompt += '{"eval":"correct","explanation":"A vector has both force and direction."}'
	post_prompt += ' or {"eval":"wrong","explanation":"The correct answer is Option C) both force and direction. This is because a vector has both magnitude and direction."}'
	//post_prompt += ' or {"eval":"wrong","explanation":"ಸರಿಯಾದ ಉತ್ತರವೆಂದರೆ ಆಯ್ಕೆ ಸಿ) ಬಲ ಮತ್ತು ನಿರ್ದೇಶನ ಎರಡೂ. ಏಕೆಂದರೆ ವೆಕ್ಟರ್ ಪರಿಮಾಣ ಮತ್ತು ದಿಕ್ಕು ಎರಡನ್ನೂ ಹೊಂದಿರುತ್ತದೆ"}'
		
    log_text = '{"question": "' + e_list[curr_q].question + '",'
	log_text += '"options": "' + e_list[curr_q].options + '",'
	log_text += '"correct_answer": "' + e_list[curr_q].answer + '",'
    log_text += '"user_answer": "' + $('#final_span').text() + '"}'

    log_json = {"question": e_list[curr_q].question ,
				"options": e_list[curr_q].options ,
				"correct_answer": e_list[curr_q].answer,
				"user_answer": $('#final_span').text()
				}
	
	j_dat = {'log':'T','mode':'QR','pre_prompt': pre_prompt, 'q': q_text,'l':log_json, 'post_prompt':post_prompt,
		'grd_id':$('#id_grd').val(),'grd_name':$('#id_grdtitle').val(),
		'sub_id':$('#id_sub').val(),'sub_name':$('#id_subtitle').val(),
		'chap_id':$('#id').val(),'chap_name':$('#id_title').val()
	}
		
	console.log(j_dat);
	
	testMode = true;
	if (testMode){		
		resp = {"eval": "wrong", "explanation": "The correct answer is A. Evaporation. Evaporation is the process by which a liquid changes into a gas at a temperature below its boiling point."}
		console.log(q_list);
		//q_list = JSON.parse(result);
		_cp.on.quiz_on_ask();
	}
	else{
		_app.post("/be/app/24004/api/mod03/convs/askGPT",JSON.stringify(j_dat),function (result) {
			console.log(result);
			resp = JSON.parse(result);
			_cp.on.quiz_on_eval(resp);
		});	
	}	
}

_cp.on.quiz_on_eval2 = function(r){

	if ($('#final_span').text() === ''){
		r['eval'] = 'wrong'
	}
	
	_eval = r['eval']

	lang = 'en'
	if ($('#listen_lang').val() === 'kn-IN'){lang = 'kn'}
	if ($('#listen_lang').val() === 'hi-IN'){lang = 'hi'}
	if ($('#listen_lang').val() === 'ta-IN'){lang = 'ta'}
	if ($('#listen_lang').val() === 'te-IN'){lang = 'te'}
	if ($('#listen_lang').val() === 'gu-IN'){lang = 'gu'}
	
	if ($('#listen_lang').val() === 'mr-IN'){lang = 'mr'}
	if ($('#listen_lang').val() === 'bn-IN'){lang = 'bn'}
	if ($('#listen_lang').val() === 'ml-IN'){lang = 'ml'}
	
	if (lang === 'kn'){
		if (_eval === 'correct') {_eval = 'ಸರಿಯಾಗಿದೆ'}
		if (_eval === 'wrong') {_eval = 'ತಪ್ಪಾಗಿದೆ'}
		_eval_none = 'ನೀವು ಈ ಪ್ರಶ್ನೆಗೆ ಉತ್ತರಿಸಲಿಲ್ಲ.'
		_eval_note = 'ನಿಮ್ಮ ಉತ್ತರ  '
	}
	if (lang === 'hi'){
		if (_eval === 'correct') {_eval = 'सही'}
		if (_eval === 'wrong') {_eval = 'गलत'}
		_eval_none = 'आपने इस प्रश्न का उत्तर नहीं दिया. '
		_eval_note = 'आपका जवाब है  '
	}
	if (lang === 'ta'){
		if (_eval === 'correct') {_eval = 'சரி'}
		if (_eval === 'wrong') {_eval = 'தவறு'}
		_eval_none = 'இந்தக் கேள்விக்கு நீங்கள் பதிலளிக்கவில்லை. '
		_eval_note = 'உங்கள் பதில்  '
	}
	if (lang === 'te'){
		if (_eval === 'correct') {_eval = 'సరైనది'}
		if (_eval === 'wrong') {_eval = 'తప్పు'}
		_eval_none = 'మీరు ఈ ప్రశ్నకు సమాధానం చెప్పలేదు. '
		_eval_note = 'మీ సమాధానం  '
	}
	if (lang === 'gu'){
		if (_eval === 'correct') {_eval = 'સાચું'}
		if (_eval === 'wrong') {_eval = 'ખોટું'}
		_eval_none = 'તમે આ પ્રશ્નનો જવાબ આપ્યો નથી. '
		_eval_note = 'તમારો જવાબ છે  '
	}

	if (lang === 'bn'){
		if (_eval === 'correct') {_eval = 'સાચું'}
		if (_eval === 'wrong') {_eval = 'ખોટું'}
		_eval_none = 'তুমি এই প্রশ্নের উত্তর দাওনি। ' 
		_eval_note = 'তোমার উত্তর হল  ' 
	}
	if (lang === 'mr'){
		if (_eval === 'correct') {_eval = 'बरोबर'}
		if (_eval === 'wrong') {_eval = 'चुकीचे'}
		_eval_none = 'तुम्ही या प्रश्नाचे उत्तर दिले नाही. '
		_eval_note = 'तुमचे उत्तर आहे  '
	}
	if (lang === 'ml'){
		if (_eval === 'correct') {_eval = 'ശരി'}
		if (_eval === 'wrong') {_eval = 'തെറ്റ്'}
		_eval_none = 'ഈ ചോദ്യത്തിന് നിങ്ങൾ ഉത്തരം നൽകിയില്ല. '
		_eval_note = 'നിങ്ങളുടെ ഉത്തരം  '
	}
		
	if (q_count > 0){
		if (r['eval'] === 'correct') scores['right'] += 1;
		if (r['eval'] === 'wrong') scores['wrong'] += 1;		
		$('#lbl_score').text( '[' + scores['right'] + ' correct,' + scores['wrong'] + ' wrong] Score : ' + scores['right'] + ' / ' + q_count);		
	}

	
	if (lang !== 'en'){
		sys_response_en = r['explanation']
		j_dat = {from_lang: 'en', to_lang: lang, txt_body : sys_response_en}
		console.log(j_dat);
		
		$.ajax({
		   url: "/be/app/24004/api/mod03/convs/translate", 
		   type: "POST",
		   dataType: "json",
		   contentType: "application/json; charset=utf-8",
		   data: JSON.stringify(j_dat),
		   success: function (result) {
				sys_response_kn = result
				$('#speak_ans').html('<h4>' + _eval + '</h4>' + sys_response_kn);
				if ($('#final_span').text() === ''){
					txt = _eval_none + sys_response_kn;
				}
				else {
					txt = _eval_note + _eval + '. ' + sys_response_kn;
				}
				_cp.on.speak_text(txt);
			},
			error: function (err) {
			// check the err for error details
			}
		}); // ajax call closing				
		
	}
	else{
		sys_response_en = r['explanation']
		$('#speak_ans').html('<h4>' + _eval + '</h4>' + sys_response_en);
		if ($('#final_span').text() === ''){
			txt = 'You did not answer this question. ' + sys_response_en;
		}
		else {
			txt = 'Your answer is ' + _eval + '. ' + sys_response_en;
		}
		_cp.on.speak_text(txt);
	}	
}
*/


/*
function startQnA(){
	$('#speak_text').text('');	
	$('#speak_ans').text('');	
	final_span.innerHTML = '';
	interim_span.innerHTML = '';
	
	title = $('#id_title').val();
	all_topics = $('#id_bot_prompt').val().split(',');
	
	//var all_topics = ["rivers", "countries", "mountains", "flora","fauna"]
	if ($('#btnStart').text() === 'Start'){
		curr_topics = all_topics.sort(() => .5 - Math.random());
		$('#btnStart').text('Next');
		getQnA(currQ);
	}
	else {
		if (currQ < 5){
			currQ = currQ + 1;
			getQnA(currQ);		}
		else{
			currQ = 0;
			$('#btnStart').text('Start');
		}			
	}	
}

function getQnA(){
	q_count = 3;
	topics = $('#id_bot_prompt').val();
	grade = $('#id_grdtitle').val();
	subject = $('#id_subtitle').val();

    q_text = 'You are a high school teacher for ' + grade + ' in ' + subject + '. Generate' + q_count + ' multiple -choice questions about' + title + ' including topics around ' + curr_topics[currQ] + ' and give 4 options to choose from. Return the question, options and answer as a json in the following format {"question":"What is earth?","options":["A. planet","B. star","C. universe","D. atom"],"answer":"A. planet"}'
    pre_prompt = ''
	post_prompt = ''
	
	j_dat = { 'pre_prompt': pre_prompt, 'q': q_text, 'post_prompt':post_prompt}
		
	x_postJSON ("/app04/api/student/topics/askGPT",j_dat,function (result) {
		   console.log(result);
		   q = JSON.parse(result);
		   askQnA();
	});

	
	$.ajax({
	   url: "/app04/api/student/topics/answer", 
	   type: "POST",
	   dataType: "json",
	   contentType: "application/json; charset=utf-8",
	   data: JSON.stringify(j_dat),
	   success: function (result) {
		   console.log(result);
		   q = JSON.parse(result);
		   askQnA();
		},
		error: function (err) {
		// check the err for error details
		}
	}); // ajax call closing

	
}

function askQnA(){
	//alert('Asking Next Question');
	speech_textKN = '';
	speech_textEN = q.question;
	for (j = 1;j < 5;j++){
		speech_textEN += '\n' + j + '. ' + q.options[j-1]	
	}
	
	$('#speak_text').text(speech_textEN);	
	speak_text(speech_textEN);
}
function listenQnA(){
  if ($('#btnListen').text() === 'Answer'){
	  $('#btnListen').text('Submit');
	  if (recognizing) {
		recognition.stop();
		//return;
	  }
	  final_transcript = '';
	  //recognition.lang = select_dialect.value;
	  recognition.lang = 'en-IN';
	  recognition.start();
	  ignore_onend = false;
	  final_span.innerHTML = '';
	  interim_span.innerHTML = '';
	  //start_img.src = 'images/mic-slash.gif';
	  //showInfo('allow');
	  start_timestamp = event.timeStamp;	  
  }
  else {
	if (recognizing) {
	  recognition.stop();
	  //return;
	}
	  
	$('#btnListen').text('Answer');
	AnswerQnA();
  }		
}

function AnswerQnA(){
	txt = 'The correct answer is ' + q.answer
	$('#speak_ans').text(txt);	
	speak_text(txt);
}
*/

