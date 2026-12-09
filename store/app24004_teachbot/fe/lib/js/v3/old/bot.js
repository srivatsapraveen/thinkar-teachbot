/*
bot_on_init
bot_on_start
bot_on_ask - end of ask is submit.
bot_on_submit
bot_on_speak - end of speak is start.
bot_on_set
*/


_cp.on.show_bot = function(){
	
ask_url = `
  <!-- 🗣️ Speech Input Section -->
  <div class="card mb-4 shadow-sm">
    <nav class="navbar navbar-light bg-light px-2 py-1">
      <div class="d-flex align-items-center gap-1">
        <button class="btn btn-sm btn-primary" id="btnListen">🎙️ Ask</button>
        <button class="btn btn-sm btn-secondary" id="btnEdit">✏️ Edit</button>
        <button class="btn btn-sm btn-success" id="btnSubmit">✅ Submit</button>
        <label class="btn btn-sm btn-outline-secondary mb-0">
          📁 Upload
          <input type="file" hidden id="fileUpload">
        </label>
      </div>
      <div class="d-flex align-items-center gap-1 ms-auto">
        <select id="listen_lang" class="form-select form-select-sm" style="width: 180px;">
          <option value="en-IN" selected>English-India</option>
          <option value="kn-IN">Kannada-India</option>
          <option value="hi-IN">Hindi-India</option>
          <option value="ta-IN">Tamil-India</option>
          <option value="te-IN">Telugu-India</option>
          <option value="gu-IN">Gujarati-India</option>
          <option value="mr-IN">Marathi-India</option>
          <option value="bn-IN">Bengali-India</option>
          <option value="ml-IN">Malayalam-India</option>
        </select>
        <button class="btn btn-sm btn-outline-danger" id="btnClear">🧹 Clear</button>
      </div>
    </nav>

    <div class="card-body pt-2">
      <textarea id="speechInput" class="form-control" rows="3" style="max-height: 150px; overflow-y: auto;" placeholder="Type or speak your question..."></textarea>
      <div id="results" class="mt-2 text-muted">
        <span id="final_span" class="final"></span>
        <span id="interim_span" class="interim"></span>
      </div>
    </div>
  </div>

  <!-- 🔊 Response Playback Section -->
  <div class="card shadow-sm">
    <nav class="navbar navbar-light bg-light px-2 py-1">
      <div class="d-flex align-items-center gap-1">
        <button class="btn btn-sm btn-primary" id="btnSpeak">🔈 Speak</button>
        <button class="btn btn-sm btn-outline-secondary" id="btnPause">⏸️</button>
        <button class="btn btn-sm btn-outline-secondary" id="btnContinue">▶️</button>
      </div>
      <div class="dropup ms-auto">
        <button class="btn btn-sm btn-outline-dark dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false">
          ⚙️ Settings
        </button>
        <ul class="dropdown-menu dropdown-menu-end p-3" style="min-width: 280px;">
          <li class="mb-2">
            <label for="speak_lang" class="form-label mb-1">Voice</label>
            <select id="speak_lang" class="form-select form-select-sm">
              <!-- Dynamically populated -->
            </select>
          </li>
          <li class="mb-2">
            <label for="rate" class="form-label mb-1">Speed</label>
            <input type="range" min="0.5" max="1.5" value="1" step="0.1" id="rate" class="form-range">
          </li>
          <li>
            <label for="complexity" class="form-label mb-1">Complexity</label>
            <select id="complexity" class="form-select form-select-sm">
              <option value="S">Simpler</option>
              <option value="B" selected>Balanced</option>
              <option value="D">Deeper</option>
            </select>
          </li>
          <li class="mt-2 text-end">
            <button class="btn btn-sm btn-warning" id="btnReset">🔄 Reset</button>
          </li>
        </ul>
      </div>
    </nav>

    <div class="card-body pt-2">
      <div id="speak_text" class="fs-5 lh-lg">
        <!-- Answer content will be injected here -->
      </div>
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
	_cp.on.stop_listening();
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
	
	if ($('#listen_lang').val() !== 'en-IN'){
		in_lang = _cp.on.get_input_lang();
		j_dat = {from_lang: in_lang, to_lang: 'en', txt_body : $('#final_span').text()}
		console.log(JSON.stringify(j_dat))		
		_app.post("/be/app/24004/api/mod03/convs/translate",JSON.stringify(j_dat),function (result) {
		   console.log(result);
		   _cp.on.call_GPT(result, $('#final_span').text());
		   //speech_text['en'] = result
		});			
	}
	else {
		_cp.on.call_GPT($('#final_span').text(), $('#final_span').text());
	}
}

_cp.on.call_GPT = function(q_text, l_text){
	topics = $('#id_bot_prompt').val();
	grade = $('#id_grdtitle').val();
	subject = $('#id_subtitle').val();

    pre_prompt = 'You are a high school teacher for ' + grade + ' in ' + subject + '. The topics are ' + topics + '. Answer ONLY to the topic.'
	post_prompt = 'Answer in not more than 3 sentences. For questions outside the topic, only respond "My knowledge on this topic is limited." without saying anything else.'
	
	/*
	j_dat = { 'pre_prompt': pre_prompt, 'q': q_text, 'post_prompt':post_prompt,
		'grd_id':$('#id_grd').val(),'grd_name':$('#id_grdtitle').val(),
		'sub_id':$('#id_sub').val(),'sub_name':$('#id_subtitle').val(),
		'top_id':$('#id').val(),'top_name':$('#id_title').val(),
		'cls_id':$('#id_cls').val(),'cls_name':$('#id_clstitle').val(),'sec_id':'','sec_name':''
	}
	*/

	j_dat = {'log':'T','mode':'ASK', 'pre_prompt': pre_prompt, 'q': q_text,'l':l_text, 'post_prompt':post_prompt,
		'grd_id':$('#id_grd').val(),'grd_name':$('#id_grdtitle').val(),
		'sub_id':$('#id_sub').val(),'sub_name':$('#id_subtitle').val(),
		'chap_id':$('#id').val(),'chap_name':$('#id_title').val()
	}
	//ngo,org,user,role are added from x-ses in the backend.	
	console.log(j_dat);
	
	_app.post("/be/app/24004/api/mod03/convs/askGPT",JSON.stringify(j_dat),function (result) {
	   console.log(result);
	   //$('#speak_text').text('You said, and I quote, ' + $('#final_span').text());
	   speech_text = []
	   speech_text['en'] = result;
	   console.log('CALLING XLTE on results...');
	   _cp.on.translate_text2(true);
	   //$('#speak_text').text(speech_text['en']);
	   //speak
	   //setTimeout( function() { bot_on_speak(); }, 5000);
	   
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

