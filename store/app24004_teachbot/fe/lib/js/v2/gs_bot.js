/*
bot_on_init
bot_on_start
bot_on_ask - end of ask is submit.
bot_on_submit
bot_on_speak - end of speak is start.
bot_on_set
*/

_cp.on.show_adminbot = function(){
	go('v');
	//alert('Showing BOT1');
	
	ask_url = `	
		<div class="my-2">
			<div class="btn-group" role="group" aria-label="Basic example">
			  <button type="button" class="btn btn-primary" style="width:80px" id="btnListen">Ask</button>
			  <button type="button" class="btn btn-primary ms-2" style="width:60px" id="btnSubmit">Submit</button>
			</div>
			<div class="btn-group float-end" role="group" aria-label="Basic example">
			  <select id="listen_lang" class="form-select" style="width:260px">
				<option value="en-IN" selected>English-India</option>
				<option value="kn-IN">Kannada-India</option>
				<option value="hi-IN">Hindi-India</option>
				<option value="ta-IN">Tamil-India</option>
				<option value="te-IN">Telugu-India</option>
				<option value="gu-IN">Gujarati-India</option>
				<option value="mr-IN">Marathi-India</option>
				<option value="bn-IN">Bengali-India</option>
				<option value="ml-IN">Malyalam-India</option>
			  </select>
			  <button type="button" class="btn btn-primary ms-2" id="btnClear">Clear</button>
			  <!--<button type="button" class="btn btn-primary ms-1" id="btnTranslateFrom">Translate</button>-->
			</div>
		</div>

		<div class="border border-dark border-3" style="height:100px;overflow-y: scroll;">
		<figure class="text-left p-2">
		  <blockquote class="blockquote">
              <div id="results">
                <span id="final_span" class="final"></span>
                <span id="interim_span" class="interim"></span>
                <p>
              </div>
		  </blockquote>
		</figure>
		</div>
		
		<div class="border border-dark border-3 mt-4" style="height:100px;overflow-y: scroll;">
			<div id="speak_text" style="font-family: monospace; white-space: pre;"></div>
		</div>

		<div class="my-2">
			<button type="button" class="btn btn-primary ms-1" id="btnSpeak">Speak</button>
			<div class="btn-group float-end" role="group" aria-label="Basic example">
			  <select id="speak_lang" style="max-width:250px" class="form-select">

			  </select>
			  <div id="rate-control" class="mt-2 mx-2">
			    <label for="rate">Rate:</label>
			    <input type="range" min="0.5" max="1.5" value="1" step="0.1" id="rate" />
			  </div>			  
			  <button type="button" class="btn btn-primary ms-1" id="btnReset">Reset</button>
			  <!--<button type="button" class="btn btn-primary float-end ms-1" id="btnTranslate">Translate</button>-->
			</div>
		</div>      
	`

	$('#content_view_id').html(ask_url);
	_cp.on.popVoices();
	_cp.on.initSpeech();

	$("#btnListen").unbind().bind('click', function(e) {_cp.on.bot_on_ask();});

	//$('#btnListen').click(function () {bot_on_ask();});
	
	//$('#btnSubmit').click(function () {submit_speech();});
	$('#btnSubmit').click(function () {_cp.on.bot_on_submit();});
	
	//$('#btnClear').click(function () {clear_speech();});
	$('#btnClear').click(function () {_cp.on.bot_on_start();});

	$('#btnSpeak').click(function () {_cp.on.bot_on_speak();});
	$('#btnReset').click(function () {_cp.on.bot_on_set();});
	
	$('#speak_lang').change(function () {_cp.on.change_lang();});
	$('#listen_lang').change(function () {_cp.on.switch_lang();});
	
	//$("#btnPostFeedback").unbind().bind('click', function(e) {
	//	alert('Thank you for your feedback.');		
	//});		

	_cp.on.bot_on_start();

}

	


_cp.on.show_userbot = function(){
	_cp.on.go('v');
	//alert('Showing BOT1');
	
	ask_url = `
		<div class="row mt-3">	
		  <!-- Image Upload + Preview -->
		  <div class="col-md-4" style="display:none">
			<div class="my-2">
			  <input class="form-control" type="file" id="question_image" accept="image/*">
			</div>
			<div class="mt-2" id="imagePreviewContainer" style="display:none;">
			  <img id="imagePreview" src="" alt="Selected image preview" style="max-width: 100%; max-height: 120px;" class="img-thumbnail" />
			</div>
		  </div>

		
		  <!-- Text Box -->
		  <div class="col-md-12">\
			<div class="my-2">
				<div class="btn-group" role="group" aria-label="Basic example">
				  <button type="button" class="btn btn-primary" id="btnListen">Ask</button>
				  <button type="button" class="btn btn-primary ms-2" id="btnEdit">Edit</button>
				  <button type="button" class="btn btn-success ms-2" id="btnSubmit">Submit</button>
				<div class="form-check ms-2">
				  <input class="form-check-input" type="checkbox" value="" id="chkNotes" checked>
				  <label class="form-check-label" for="checkChecked">
					From Notes
				  </label>
				</div>
				  
				</div>
				<div class="btn-group float-end" role="group" aria-label="Basic example">
				  <select id="listen_lang" class="form-select" style="width:260px">
					<option value="en-IN" selected>English-India</option>
					<option value="kn-IN">Kannada-India</option>
					<option value="hi-IN">Hindi-India</option>
					<option value="ta-IN">Tamil-India</option>
					<option value="te-IN">Telugu-India</option>
					<option value="gu-IN">Gujarati-India</option>
					<option value="mr-IN">Marathi-India</option>
					<option value="bn-IN">Bengali-India</option>
					<option value="ml-IN">Malyalam-India</option>
				  </select>
				  <button type="button" class="btn btn-primary ms-2" id="btnClear">Clear</button>
				  <!--<button type="button" class="btn btn-primary ms-1" id="btnTranslateFrom">Translate</button>-->
				</div>
			</div>		  
			<div class="border border-dark border-3" style="height: 150px;">
			  <figure class="text-left p-2">
				<blockquote class="blockquote mb-0">
				  <div id="results">
					<span id="final_span" class="final"></span>
					<span id="interim_span" class="interim"></span>
				  </div>
				</blockquote>
			  </figure>
			</div>
		  </div>

		</div>

		
		<div id="speak_text" class="p-3 bg-light border rounded mb-2 mt-4" style="white-space: pre-line;"></div>
		<div class="border border-dark border-3 mt-4" style="height:100px;overflow-y: scroll;display:none">
			<figure class="text-left p-2">
			  <blockquote class="blockquote">
				<p id="speak_text_p"></p>
			  </blockquote>
			</figure>
		</div>

		<div class="my-2">
			<button type="button" class="btn btn-primary ms-1" id="btnSpeak">Speak</button>

			<div class="btn-group float-end" role="group" aria-label="Basic example" id="sett">
			  <select id="speak_lang" style="max-width:250px" class="form-select">

			  </select>
			  <div id="rate-control" class="mt-2 mx-2">
			    <label for="rate">Rate:</label>
			    <input type="range" min="0.5" max="1.5" value="1" step="0.1" id="rate" />
			  </div>			  
			  <button type="button" class="btn btn-primary ms-1" id="btnReset">Reset</button>
			  <!--<button type="button" class="btn btn-primary float-end ms-1" id="btnTranslate">Translate</button>-->
			</div>
		</div>      
	`


	$('#content_view_id').html(ask_url);
	_cp.on.popVoices();
	_cp.on.initSpeech();

	$("#btnListen").unbind().bind('click', function(e) {_cp.on.bot_on_ask();});
	$("#btnEdit").unbind().bind('click', function(e) {_cp.on.bot_on_edit();});

	//$('#btnListen').click(function () {bot_on_ask();});
	
	//$('#btnSubmit').click(function () {submit_speech();});
	$('#btnSubmit').click(function () {_cp.on.bot_on_submit();});
	
	//$('#btnClear').click(function () {clear_speech();});
	$('#btnClear').click(function () {_cp.on.bot_on_start();});

	$('#btnSpeak').click(function () {_cp.on.bot_on_speak();});
	$('#btnReset').click(function () {_cp.on.bot_on_set();});
	
	$('#speak_lang').change(function () {_cp.on.change_lang();});
	$('#listen_lang').change(function () {_cp.on.switch_lang();});
	
	document.getElementById('question_image').addEventListener('change', function (event) {
	const file = event.target.files[0];
	const preview = document.getElementById('imagePreview');
	const previewContainer = document.getElementById('imagePreviewContainer');

	if (file && file.type.startsWith('image/')) {
		const reader = new FileReader();
		reader.onload = function (e) {
			preview.src = e.target.result;
			previewContainer.style.display = 'block';
		};
		reader.readAsDataURL(file);
	} else {
		preview.src = '';
		previewContainer.style.display = 'none';
	}
	});
	
	if (isMobile){
		document.getElementById('sett').style.display = 'none';
	}
	
	//setQnAControls('init');
	_cp.on.bot_on_start();
	_cp.on.set_voice($('#speak_lang'),'en-IN');
}

 _cp.on.switch_lang = function(){	
	_cp.on.set_voice($('#speak_lang'),$('#listen_lang').val());	
}

_cp.on.bot_on_start = function(){
	//Clear and reset function
	final_transcript = '';
	_cp.on.stop_listening();
	_cp.on.reset_speech();

	//enable/disable buttons
	$('#btnListen').prop('disabled', false);
	$('#btnEdit').prop('disabled', false);
	$('#listen_lang').prop('disabled', false);

	$('#btnSubmit').prop('disabled', true);
	$('#btnClear').prop('disabled', true);	
	$('#btnSpeak').prop('disabled', true);
	$('#btnReset').prop('disabled', true);
	$('#speak_lang').prop('disabled', false);
	$('#rate').prop('disabled', true);

	//reset text and values
	$('#btnListen').text('Ask');
	final_span.innerHTML = '';
	interim_span.innerHTML = '';
	$('#speak_text').text('');
	$('#listen_text').text('')
	speech_text = []
		
}

_cp.on.bot_on_edit = function(){
	$('#final_span').prop('contenteditable', true); //The div is now editable.
	$('#btnListen').text('Continue');
	_cp.on.stop_listening();

	$('#btnSubmit').prop('disabled', false);
	$('#btnClear').prop('disabled', false);

	$('#listen_lang').prop('disabled', true);	
	$('#btnSpeak').prop('disabled', true);
	$('#btnReset').prop('disabled', true);
	$('#speak_lang').prop('disabled', false);
	$('#rate').prop('disabled', true);
	//$("#final_span").css("outline", "none");
}
_cp.on.bot_on_ask = function(){
	$('#final_span').prop('contenteditable', false); 
	_cp.on.reset_speech();
	$('#btnReset').text('Reset');

	//enable/disable buttons
	$('#btnListen').prop('disabled', false); //This is now pause or continue.
	$('#btnSubmit').prop('disabled', false);
	$('#btnClear').prop('disabled', false);

	$('#listen_lang').prop('disabled', true);	
	$('#btnSpeak').prop('disabled', true);
	$('#btnReset').prop('disabled', true);
	$('#speak_lang').prop('disabled', false);
	$('#rate').prop('disabled', true);
	
	//reset text and values
	if ($('#btnListen').text() === 'Ask') {
		final_span.innerHTML = '';
		$('#speak_text').text('');	
		$('#listen_text').text('');
		speech_text = [];
		$('#btnSpeak').text('Speak'); 	
	}

	//Clear and reset function
	if ($('#btnListen').text() === 'Ask' || $('#btnListen').text() === 'Continue'){
		$('#btnListen').text('Pause');		
		_cp.on.start_listening();
		$('#final_span').prop('contenteditable', false);
	}
	else {
		$('#btnListen').text('Continue');
		_cp.on.stop_listening();
	}	
}

_cp.on.bot_on_submit = function(){
	_cp.on.stop_listening()
	$('#speak_text').text('');
	
	//enable/disable buttons
	$('#btnListen').prop('disabled', false);	
	$('#btnEdit').prop('disabled', false);	

	$('#btnSubmit').prop('disabled', true);
	$('#listen_lang').prop('disabled', true);
	$('#btnClear').prop('disabled', true);	
	$('#btnSpeak').prop('disabled', false);
	$('#btnReset').prop('disabled', false);	
	$('#speak_lang').prop('disabled', true);
	$('#rate').prop('disabled', true);

	//reset text and values
	$('#btnListen').text('Ask');
	$('#btnSpeak').text('Speak'); 	
	
	//final_span.innerHTML = '';
		
	console.log('@@@@@@@@@@@@@@@@@@@@@@-v2');
	console.log($('#listen_lang').val());
	
	/*
	if ($('#listen_lang').val() !== 'en-IN'){
		in_lang = _cp.on.get_input_lang();
		j_dat = {from_lang: in_lang, to_lang: 'en', txt_body : $('#final_span').text()}
		console.log(JSON.stringify(j_dat))		
		_app.post("/be/app/24004/api/mod04/convs/translate",JSON.stringify(j_dat),function (result) {
		   console.log(result);
		   _cp.on.call_GPT(result, $('#final_span').text());
		   //speech_text['en'] = result
		});			
	}
	else {
	*/
	
		// _cp.on.call_GPT($('#final_span').text(), $('#final_span').text());

		if (_app.curr_ses.user.sub == 'math'){
			_cp.on.call_GPT_math($('#final_span').text(), $('#final_span').text());
		} else if (_app.curr_ses.user.sub == 'gs' && $("#chkNotes").prop("checked")){
			_app.log('Calling GPT gs');
			
			if ($('#listen_lang').val() !== 'en-IN'){
				g_lang = 'kn'
				fetch('/fe/app/24004/main/md/c1-k.md?0')
					.then(response => response.text())
					.then(g_text => _cp.on.call_GPT_gs(g_lang,g_text))
					.catch(error => console.error('Error fetching file:', error));				
			}
			else {
				g_lang = 'en'
				fetch('/fe/app/24004/main/md/c1.md?0')
					.then(response => response.text())
					.then(g_text => _cp.on.call_GPT_gs(g_lang,g_text))
					.catch(error => console.error('Error fetching file:', error));
			}
	
		}else {
			_cp.on.call_GPT($('#final_span').text(), $('#final_span').text());			
		}
	//}
}

_cp.on.call_GPT_math = function(q_text, l_text){
	let topics = $('#id_bot_prompt').val();
	let grade = $('#id_grdtitle').val();
	let subject = $('#id_subtitle').val();
	let imageFile = document.getElementById('question_image').files[0];

	//let pre_prompt = 'You are a high school teacher for ' + grade + ' in ' + subject + '. The topics are ' + topics + '. Answer ONLY to the topic.';
	// let post_prompt = 'Firstly give exact Answer, then give explanation step-by-step with labels of "Exact answer" & "Explanation". For questions outside the topic, only respond "My knowledge on this topic is limited." without saying anything else.';
	let pre_prompt = 'You are a high school teacher for ' + grade + ' in ' + subject + '. ';
	let post_prompt = 'Solve the given problem using appropriate trigonometric concepts. Show the necessary steps and provide an explanation for your solution in simple English. Keep the explanation straightforward and break it into clear steps. Format the outout in a simple text with step by step explations';

	const sendRequest = function(base64Image) {
		let j_dat = {
			log: 'T',
			mode: 'ASK',
			pre_prompt: pre_prompt,
			q: q_text,
			l: l_text,
			post_prompt: post_prompt,
			grd_id: $('#id_grd').val(),
			grd_name: $('#id_grdtitle').val(),
			sub_id: $('#id_sub').val(),
			sub_name: $('#id_subtitle').val(),
			chap_id: $('#id').val(),
			chap_name: $('#id_title').val(),
			image: base64Image || null
		};

		_app.post("/be/app/24004/api/mod04/convs/askGPT", JSON.stringify(j_dat), function (result) {
			_app.log('result....');
			_app.log(result);
			
			//if (typeof result === 'string') {
			//	result = JSON.parse(result);
			//}

			let answer = result;
			//let explanation = result.exp;

			_app.log('explanation, answer....');
			_app.log(answer);
			//_app.log(explanation);

			speech_text = [];
			speech_text['en'] = answer;

			//$('#speak_text').html(answer.replace(/\n/g, "<br>"));

			//const speakTextEl = document.getElementById("speak_text");
			//const showBtn = document.getElementById("show-explanation-btn");

			//speakTextEl.innerHTML = answer;
			_cp.render_view(answer, '', 'speak_text');
			//showBtn.style.display = explanation ? "inline-block" : "none";

			//showBtn.onclick = function () {
			//	speakTextEl.innerText = answer + "\n\n" + explanation;
			//	this.style.display = "none";
			//};

			_cp.on.translate_text2(false);
		});
	};

	// Convert image to base64 and then send
	if (imageFile) {
		const reader = new FileReader();
		reader.onload = function () {
			sendRequest(reader.result); // base64 string
		};
		reader.readAsDataURL(imageFile);
	} else {
		sendRequest(null); // no image
	}
};


_cp.on.call_GPT_gs = function(given_lang,given_text){

	var q_text = $('#final_span').text()
	var l_text = $('#final_span').text()

	let topics = $('#id_bot_prompt').val();
	let grade = $('#id_grdtitle').val();
	let subject = $('#id_subtitle').val();
	let imageFile = document.getElementById('question_image').files[0];

	//let pre_prompt = 'You are a high school teacher for ' + grade + ' in ' + subject + '. The topics are ' + topics + '. Answer ONLY to the topic.';
	// let post_prompt = 'Firstly give exact Answer, then give explanation step-by-step with labels of "Exact answer" & "Explanation". For questions outside the topic, only respond "My knowledge on this topic is limited." without saying anything else.';
	let pre_prompt = 'You are a high school teacher for ' + grade + ' in ' + subject + '. Using ONLY the following text, answer the question:\n\n' + given_text + '\n\n';
	let post_prompt = '';
	if (given_lang == 'kn') post_prompt = 'Answer in Kannada'

	_app.log(pre_prompt);

	let j_dat = {
		log: 'T',
		mode: 'ASK',
		pre_prompt: pre_prompt,
		q: q_text,
		l: l_text,
		post_prompt: post_prompt,
		grd_id: $('#id_grd').val(),
		grd_name: $('#id_grdtitle').val(),
		sub_id: $('#id_sub').val(),
		sub_name: $('#id_subtitle').val(),
		chap_id: $('#id').val(),
		chap_name: $('#id_title').val()
	};

	_app.post("/be/app/24004/api/mod04/convs/askGPT", JSON.stringify(j_dat), function (result) {
		_app.log('result....');
		_app.log(result);
		
		//if (typeof result === 'string') {
		//	result = JSON.parse(result);
		//}

		let answer = result;
		//let explanation = result.exp;

		_app.log('explanation, answer....');
		_app.log(answer);
		//_app.log(explanation);

		speech_text = [];
		speech_text['en'] = answer;

		//$('#speak_text').html(answer.replace(/\n/g, "<br>"));

		//const speakTextEl = document.getElementById("speak_text");
		//const showBtn = document.getElementById("show-explanation-btn");

		//speakTextEl.innerHTML = answer;
		_cp.render_view(answer, '', 'speak_text');
		//showBtn.style.display = explanation ? "inline-block" : "none";

		//showBtn.onclick = function () {
		//	speakTextEl.innerText = answer + "\n\n" + explanation;
		//	this.style.display = "none";
		//};
		$('#speak_text').text(speech_text[sel_lang]);
		curr_lang = sel_lang;
		$('#listen_lang').prop('disabled', false);
		// _cp.on.translate_text2(false);
	});
};

_cp.on.call_GPT = function(q_text, l_text){
	topics = $('#id_bot_prompt').val();
	grade = $('#id_grdtitle').val();
	subject = $('#id_subtitle').val();

    pre_prompt = 'You are a high school teacher for ' + grade + ' in ' + subject + '. The topics are ' + topics + '. Answer the following question.'
	post_prompt = 'Answer in not more than 3 sentences. Answer ONLY from the given set of topics. For questions outside the topic, only respond "My knowledge on this topic is limited." without saying anything else.'
	//post_prompt = 'Answer in a JSON formation as {"ans":""} not more than 3 sentences. For questions outside the topic, only respond "My knowledge on this topic is limited." without saying anything else.'

	if ($('#listen_lang').val() === 'en-IN') sel_lang = 'en';
	else sel_lang = 'kn';


	if (sel_lang == 'kn') post_prompt += 'Answer in Kannada'
	

	j_dat = {'log':'T','mode':'ASK', 'pre_prompt': pre_prompt, 'q': q_text,'l':l_text, 'post_prompt':post_prompt,
		'grd_id':$('#id_grd').val(),'grd_name':$('#id_grdtitle').val(),
		'sub_id':$('#id_sub').val(),'sub_name':$('#id_subtitle').val(),
		'chap_id':$('#id').val(),'chap_name':$('#id_title').val()
	}
	
	_app.log(j_dat);
	_app.post("/be/app/24004/api/mod04/convs/askGPT",JSON.stringify(j_dat),function (result) {
		console.log(result);
		//if (typeof result === 'string') {
		//	result = JSON.parse(result);
		//}
		
		let answer = result;
		speech_text = []
		speech_text[sel_lang] = answer;
		console.log('CALLING XLTE on results...');
		//_cp.on.translate_text2(true);   

		
		$('#speak_text').text(speech_text[sel_lang]);
		curr_lang = sel_lang;
		$('#listen_lang').prop('disabled', false);		
		// _cp.on.bot_on_speak();
	   
	});		

	
}

_cp.on.bot_on_speak = function(){
	//enable/disable buttons
	$('#btnListen').prop('disabled', false);
	$('#listen_lang').prop('disabled', false);

	$('#btnSubmit').prop('disabled', true);
	$('#btnClear').prop('disabled', true);
	
	$('#btnSpeak').prop('disabled', false);
	$('#btnReset').prop('disabled', false);
	$('#speak_lang').prop('disabled', true);
	$('#rate').prop('disabled', true);

	//reset text and values
	$('#btnListen').text('Ask');
	
	//Clear and reset function
	_cp.on.stop_listening();
	//alert('Starting Speech');
	_cp.on.start_speech();
	
}

_cp.on.bot_on_set = function(){
	if ($('#btnReset').text() === 'Reset') {
		//enable/disable buttons
		$('#btnListen').prop('disabled', false);
		$('#listen_lang').prop('disabled', false);

		$('#btnSubmit').prop('disabled', true);
		$('#btnClear').prop('disabled', true);
		
		$('#btnSpeak').prop('disabled', true);
		$('#btnReset').prop('disabled', false);
		$('#speak_lang').prop('disabled', false);
		$('#rate').prop('disabled', false);
		$('#btnReset').text('Apply');
		_cp.on.reset_speech();
	}
	else {		
		$('#btnListen').prop('disabled', false);
		$('#listen_lang').prop('disabled', false);

		$('#btnSubmit').prop('disabled', true);
		$('#btnClear').prop('disabled', true);
		
		$('#btnSpeak').prop('disabled', false);
		$('#btnReset').prop('disabled', false);
		$('#speak_lang').prop('disabled', true);
		$('#rate').prop('disabled', true);
		$('#btnReset').text('Reset');
		_cp.on.start_speech();
	}
}
