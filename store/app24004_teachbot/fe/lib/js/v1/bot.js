/*
bot_on_init
bot_on_start
bot_on_ask - end of ask is submit.
bot_on_submit
bot_on_speak - end of speak is start.
bot_on_set
*/


// _cp.on.getlangOptions = function(langCodes){
	 // const langMap = {
		// en: { label: "English-India", value: "en-IN" },
		// kn: { label: "Kannada-India", value: "kn-IN" },
		// hi: { label: "Hindi-India", value: "hi-IN" },
		// ta: { label: "Tamil-India", value: "ta-IN" },
		// te: { label: "Telugu-India", value: "te-IN" },
		// gu: { label: "Gujarati-India", value: "gu-IN" },
		// mr: { label: "Marathi-India", value: "mr-IN" },
		// bn: { label: "Bengali-India", value: "bn-IN" },
		// ml: { label: "Malayalam-India", value: "ml-IN" }
	  // };

	  // let languageOptions = "";

	  // langCodes.forEach((code, index) => {
		// if (langMap[code]) {
		  // const { value, label } = langMap[code];
		  // const selectedAttr = index === 0 ? " selected" : "";
		  // languageOptions += `
	// <option value="${value}"${selectedAttr}>${label}</option>`;
		// }
	  // });

	  // return languageOptions;
  
// }

_cp.on.getlangOptions = function(langCodes, defaultValue) {
	
  if (langCodes === undefined || langCodes.length === 0) 
	langCodes = ['en','kn','hi','ta','te','gu','mr','bn','ml']
  else
	langCodes = langCodes.map(item => item.lang_id);
	
  const langMap = {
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



_cp.on.show_adminbot = function(){
	go('v');
	//alert('Showing BOT1');
	let languageOptions = _cp.on.getlangOptions(_app.curr_ses.app["languages"],_app.curr_ses.app.curr_book.book_lang);

	
	ask_url = `	
		<div class="my-2">
			<div class="btn-group" role="group" aria-label="Basic example">
			  <button type="button" class="btn btn-primary" style="width:80px" id="btnListen" >Ask</button>
			  <button type="button" class="btn btn-primary ms-2" style="width:60px" id="btnSubmit">Submit</button>
			</div>
			<div class="btn-group float-end" role="group" aria-label="Basic example">
			  <select id="listen_lang" class="form-select" style="width:260px">
				${languageOptions}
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
			<figure class="text-left p-2">
			  <blockquote class="blockquote">
				<p id="speak_text"></p>
			  </blockquote>
			</figure>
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

// -------------userbot---------------------

_cp.on.show_userbot = function(){
    _cp.on.go('v');
    //let languageOptions = _cp.on.getlangOptions(_app.curr_ses.user.app04['languages'], _app.curr_ses.user.app04.book_language);
	let languageOptions = _cp.on.getlangOptions(_app.curr_ses.app["languages"],_app.curr_ses.app.curr_book.book_lang);

    ask_url = `
      <div class="row my-2 align-items-center">
        <div class="col d-flex flex-wrap gap-2">
          <button type="button" class="btn btn-sm btn-primary" id="btnListen">Ask</button>
          <button type="button" class="btn btn-sm btn-primary" id="btnEdit">Edit</button>
          <button type="button" class="btn btn-sm btn-success" id="btnSubmit">Submit</button>
          <!-- From Notes Checkbox -->
          <div class="form-check ms-2">
            <input class="form-check-input" type="checkbox" value="" id="chkNotes" checked>
            <label class="form-check-label" for="chkNotes">
              From Notes
            </label>
          </div>
        </div>
        <div class="col-auto d-flex flex-wrap justify-content-end gap-2">
          <select id="listen_lang" class="form-select form-select-sm" style="width:150px">
            ${languageOptions}
          </select>
          <button type="button" class="btn btn-sm btn-primary" id="btnClear">Clear</button>
        </div>
      </div>

      <!-- Image Upload + Preview -->
      <div class="row my-2">
        <div class="col-md-4">
          <input class="form-control" type="file" id="question_image" accept="image/*">
          <div class="mt-2" id="imagePreviewContainer" style="display:none;">
            <img id="imagePreview" src="" alt="Selected image preview" style="max-width: 100%; max-height: 120px;" class="img-thumbnail" />
          </div>
        </div>
      </div>

      <div class="border border-secondary border-1 rounded p-2" style="height:100px">
        <figure class="text-left mb-0">
          <blockquote class="blockquote mb-0">
            <div id="results">
              <span id="final_span" class="final"></span>
              <span id="interim_span" class="interim"></span>
              <p></p>
            </div>
          </blockquote>
        </figure>
      </div>

      <div class="border border-secondary border-1 rounded mt-4 p-2" style="height:140px; overflow-y: scroll;">
        <figure class="text-left mb-0">
          <blockquote class="blockquote mb-0">
            <p id="speak_text"></p>
          </blockquote>
        </figure>
      </div>

      <div class="row my-2 align-items-center">
        <div class="col-auto">
          <button type="button" class="btn btn-sm btn-primary" id="btnSpeak">Speak</button>
        </div>
        <div class="col d-none d-md-flex justify-content-end flex-wrap gap-2" id="sett">
          <select id="speak_lang" class="form-select form-select-sm" style="max-width:150px"></select>
          <div id="rate-control" class="d-flex align-items-center">
            <label for="rate" class="me-2 mb-0">Rate:</label>
            <input type="range" min="0.5" max="1.5" value="1" step="0.1" id="rate" />
          </div>
          <button type="button" class="btn btn-sm btn-primary" id="btnReset">Reset</button>
        </div>
      </div>
    `

    $('#content_view_id').html(ask_url);
    _cp.on.popVoices();
    _cp.on.initSpeech();

    $("#btnListen").unbind().bind('click', function(e) {_cp.on.bot_on_ask();});
    $("#btnEdit").unbind().bind('click', function(e) {_cp.on.bot_on_edit();});
    $('#btnSubmit').click(function () {_cp.on.bot_on_submit();});
    $('#btnClear').click(function () {_cp.on.bot_on_start();});
    $('#btnSpeak').click(function () {_cp.on.bot_on_speak();});
    $('#btnReset').click(function () {_cp.on.bot_on_set();});
    $('#speak_lang').change(function () {_cp.on.change_lang();});
    $('#listen_lang').change(function () {_cp.on.switch_lang();});
	
	// ✅ Check Notes availability based on markdownVerifiedValue
    let markdownVerified = $('#markdownVerifiedValue').val();
    if (markdownVerified === true || markdownVerified === "true" || markdownVerified === 1) {
        document.getElementById("chkNotes").checked = true;
    } else {
        document.getElementById("chkNotes").checked = false;
    }

    // Image preview logic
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

