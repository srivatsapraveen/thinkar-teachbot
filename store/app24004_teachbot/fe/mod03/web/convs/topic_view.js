_cp = _app.curr_page
_cp.curr_section = 'doc'
_cp.isMobileView = false;
_cp.isMobileDevice = false;

_cp.init = function(){
	//Define the page URL and the base API
	_cp.views.page = './fe/app/24004/mod03/web/convs/topic_view.htm';
	_cp.api.item = '/be/app/24004/api/mod01/chapter/';

	_cp.data.conv_id = xUtils.getGUID();
	_app.curr_ses.app["conv_id"] = _cp.data.conv_id

	$.getScript('https://cdn.jsdelivr.net/npm/marked/lib/marked.umd.js');

	$.getScript('/fe/app/24004/lib/js/v3/notes.js?3');
	$.getScript('/fe/app/24004/lib/js/v3/read.js?v1d');
	$.getScript('/fe/app/24004/lib/js/v3/test.js?v1d');

	$.getScript('/fe/app/24004/lib/js/v3/ask.js?v1d');
	$.getScript('/fe/app/24004/lib/js/v3/quiz.js?v1d');
	$.getScript('/fe/app/24004/lib/js/v3/listen.js?v1d');
	$.getScript('/fe/app/24004/lib/js/v3/speak.js?v1d');
	//$.getScript('/fe/app/24004/lib/js/v3/translate.js?v1d');
		
	
	_app.get(_cp.api.item + _cp.params, function(item_data){
		_cp.data.chapter_info = item_data;
		_cp.data.chapter_info.otherfiles = item_data.otherfiles
		
		_app.curr_ses.app.curr_book['grade_id'] = _cp.data.chapter_info['grade_id'];
		_app.curr_ses.app.curr_book['grade_name'] = _cp.data.chapter_info['grade_name'];
		_app.curr_ses.app.curr_book['subject_id'] = _cp.data.chapter_info['subject_id'];
		_app.curr_ses.app.curr_book['subject_name'] = _cp.data.chapter_info['subject_name'];

		_cp.render_page(_cp.views.page,item_data);
		_cp.data.book_id = item_data.book_id;
		_app.bind_event('#btnClose','click',_cp.on.Close);		
		//_app.bind_event(window,'resize',_cp.on.resize);
		
		//_cp.on.show('details');
		
	});
	
}

_cp.on.Close = function(){
	//User can be MEMBER or STAFF
	//STAFF can be viewing as STAFF or as MEMBER - how do I check
	_cp.on.reset_speech(); //Stop talking
	if (_app.curr_ses.user.role_id === 'MEMBER')
		_app.nav_page('store.teach_chapter_lst',_cp.data.book_id)
	else
		if (_app.curr_ses.app.member?.role_id)
			_app.nav_page('store.teach_chapter_lst',_cp.data.book_id)
		else
			_app.nav_page('store.chapter_lst',_cp.data.book_id)
	return false;
}

_cp.on.render_view = function(p_html){
	_cp.on.clear_state();
	
	if (_cp.isMobileView){
		document.getElementById('mobilePanel').classList.add('d-none');
		document.getElementById('mobileContent').classList.remove('d-none');
		document.getElementById('mobileContentView').innerHTML = p_html;		
	}
	else{
		const content = document.getElementById('content_view_id');
		content.innerHTML = p_html;
	}
}

_cp.on.show = function(section){
	_cp.curr_section = section
	_html = ``;
	_cp.on.render_view(_html);
	
	switch (section) { 
		case "details": 
			_act={
				'act_type':'Chapter Details Open',
				'act_dtl':'User clicked on the details of ['+_app.curr_ses.app.curr_book.chapter_name+']' ,
				'act_dt':new Date().toISOString(),
				'ses_id':_app.curr_ses.app.ses.id,
				'last_act_dt':_app.curr_ses.app.ses.last_act_dt
				}
			_app.log_activity(_act);
			_html = `<h4 class="mt-2"> Description </h4>
						${_cp.data.chapter_info["desc"]}
					<h4 class="mt-2"> Topics </h4>
						${_cp.data.chapter_info["prompt"]}
			`

			_cp.on.render_view(_html);
			break; 
		case "doc":
			_act={
				'act_type':'Chapter Document Open',
				'act_dtl':'User clicked on the document of ['+_app.curr_ses.app.curr_book.chapter_name+']' ,
				'act_dt':new Date().toISOString(),
				'ses_id':_app.curr_ses.app.ses.id,
				'last_act_dt':_app.curr_ses.app.ses.last_act_dt
				}
			_app.log_activity(_act);
			if (!_cp.data.chapter_info["docurl"]) {
				_cp.on.render_view(`<div class="my-5 alert alert-danger p-2" role="alert">No Document Available.</div>`);
				break;
			}

			let docFiles = (_cp.data.chapter_info.otherfiles || [])
				.filter(f => f.type === "Document");

			_html = _cp.on.renderFileSection(
				_cp.data.chapter_info["docurl"],
				docFiles,
				'doc'
			);

			_cp.on.render_view(_html);			
			break;
		case "vid":
			_act={
				'act_type':'Chapter Video Open',
				'act_dtl':'User clicked on the video of ['+_app.curr_ses.app.curr_book.chapter_name+']' ,
				'act_dt':new Date().toISOString(),
				'ses_id':_app.curr_ses.app.ses.id,
				'last_act_dt':_app.curr_ses.app.ses.last_act_dt
				}
			_app.log_activity(_act);

			if (!_cp.data.chapter_info["vidurl"]) {
				_cp.on.render_view(`<div class="my-5 alert alert-danger p-2" role="alert">No Video Available.</div>`);
				break;
			}

			let videoFiles = (_cp.data.chapter_info.otherfiles || [])
				.filter(f => f.type === "Video");

			_html = _cp.on.renderFileSection(
				_cp.data.chapter_info["vidurl"],
				videoFiles,
				'video'
			);

			_cp.on.render_view(_html);
			break;
		case "notes":
			_act={
				'act_type':'Chapter Notes Open',
				'act_dtl':'User clicked on the notes of ['+_app.curr_ses.app.curr_book.chapter_name+']' ,
				'act_dt':new Date().toISOString(),
				'ses_id':_app.curr_ses.app.ses.id,
				'last_act_dt':_app.curr_ses.app.ses.last_act_dt
				}
			_app.log_activity(_act);

			var curr_book_lang = _app.curr_ses.app.curr_book['book_lang']

			if (!_cp.data.chapter_info["markdownurl"]) {
				_cp.on.render_view(`<div class="my-5 alert alert-danger p-2" role="alert">No Notes Available.</div>`);
				break;
			}

			//if (curr_book_lang !== 'en') {
			//	_cp.on.render_view(`<h4 class="text-danger">No Notes Available in English</h4>`);
			//	break;
			//}

			let notesFiles = (_cp.data.chapter_info.otherfiles || [])
				.filter(f => f.type === "Notes");

			_html = _cp.on.renderFileSection(
				_cp.data.chapter_info["markdownurl"],
				notesFiles,
				'notes'
			);

			_cp.on.render_view(_html);

			//setTimeout(() => {
			//	$('#lang-select').val(curr_book_lang + '-IN')[0].dispatchEvent(new Event('change', { bubbles: true }));
			//	$('#lang-select').prop('disabled', true);
			//}, 500);
		
			break;
		case "ask":
			_act={
				'act_type':'Chapter Ask',
				'act_dtl':'User clicked on the ask of ['+_app.curr_ses.app.curr_book.chapter_name+']' ,
				'act_dt':new Date().toISOString(),
				'ses_id':_app.curr_ses.app.ses.id,
				'last_act_dt':_app.curr_ses.app.ses.last_act_dt
				}
			_app.log_activity(_act);
			_cp.on.show_bot()		
			break;
		case "quiz": 
			_act={
				'act_type':'Chapter Quiz',
				'act_dtl':'User clicked on the quiz of ['+_app.curr_ses.app.curr_book.chapter_name+']' ,
				'act_dt':new Date().toISOString(),
				'ses_id':_app.curr_ses.app.ses.id,
				'last_act_dt':_app.curr_ses.app.ses.last_act_dt
				}
			_app.log_activity(_act);
			_cp.on.showQuiz();
			break;
		case "read": 
			_act={
				'act_type':'Chapter Read',
				'act_dtl':'User clicked on the read of ['+_app.curr_ses.app.curr_book.chapter_name+']' ,
				'act_dt':new Date().toISOString(),
				'ses_id':_app.curr_ses.app.ses.id,
				'last_act_dt':_app.curr_ses.app.ses.last_act_dt
				}
			_app.log_activity(_act);
			
			curr_book_lang = _app.curr_ses.app.curr_book['book_lang']

			if (!_cp.data.chapter_info["markdownurl"]) {
				_cp.on.render_view(`<div class="my-5 alert alert-danger p-2" role="alert">No Notes to READ.</div>`);
				break;
			}
			if (curr_book_lang !== 'en') {
				_cp.on.render_view(`<div class="my-5 alert alert-danger p-2" role="alert">No Notes to READ in English.</div>`);
				break;
			}
			
			
			_html = `<x-read-view src="${_cp.data.chapter_info["markdownurl"]}" onfinish="_cp.on.calcScore()"></x-read-view>`
			_cp.on.render_view(_html);				
			break;
		case "test": 
			_act={
				'act_type':'Chapter Test',
				'act_dtl':'User clicked on the test of ['+_app.curr_ses.app.curr_book.chapter_name+']' ,
				'act_dt':new Date().toISOString(),
				'ses_id':_app.curr_ses.app.ses.id,
				'last_act_dt':_app.curr_ses.app.ses.last_act_dt
				}
			_app.log_activity(_act);

			curr_book_lang = _app.curr_ses.app.curr_book['book_lang']

			if (curr_book_lang !== 'en') {
				_cp.on.render_view(`<div class="my-5 alert alert-danger p-2" role="alert">No Notes to TEST in English.</div>`);
				break;
			}

			if (!_cp.data.chapter_info["markdownurl"]) {
				_cp.on.render_view(`<div class="my-5 alert alert-danger p-2" role="alert">No Notes to TEST.</div>`);
				break;
			}

			_html = `<x-test-view src="${_cp.data.chapter_info["markdownurl"]}"></x-test-view>`
			_cp.on.render_view(_html);				
			break;
		default: 
			_html = `<div class="my-5 alert alert-danger p-2" role="alert">Invalid Section</div>`;
			_cp.on.render_view(_html);				
	}

}

_cp.log_conv = function(log_conv){
	_app.log(log_conv);
	_app.post("/be/app/24004/api/mod03/convs/log",JSON.stringify(log_conv),function (result) {
		_app.log(result);
    });

};

//const delay = ms => new Promise(res => setTimeout(res, ms));

function getRandomInt(min, max) {
  min = Math.ceil(min);   // round up to ensure min is included
  max = Math.floor(max);  // round down to ensure max is included
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomFloat(min, max) {
  return parseFloat((Math.random() * (max - min) + min).toFixed(2));
}

_cp.on.calcScore = function(){
  const el = document.querySelector('x-read-view');
  el.computingScores();
  
  // Your computed scores:
  const _r = getRandomFloat(5, 20);
  const _p = getRandomFloat(30, 60);
  const _c = getRandomFloat(50, 80);

  // Delay setting the scores by 3 seconds (3000 ms)
  setTimeout(() => {
	  _jscores = {'r': _r, 'p': _p, 'c': _c }
    el.setScores(_jscores);
  }, 3000);
}

_cp.on.clear_state = function(){
	
}


_cp.on.back = function(to){
    document.getElementById('mobileContent').classList.add('d-none');
    document.getElementById('mobilePanel').classList.remove('d-none');
}


//Move this to the main RubixLogin page and get this as a _app variable.
_cp.on.checkMobile = function() {
    var nVer = navigator.userAgent || navigator.appVersion;
    // Detect actual mobile devices by user agent
    _cp.isMobileDevice = /Mobile|mini|Fennec|Android|iP(ad|od|hone)/i.test(nVer);
    // Detect mobile view (responsive mode) by viewport width
    _cp.isMobileView = window.innerWidth <= 768; // adjust threshold as needed
	_cp.on.setBrowser();
};

_cp.on.setBrowser = function() {
    const ua       = navigator.userAgent;	
    const isEdge   = /Edg\//.test(ua);
    const isChrome = /Chrome\//.test(ua) && !isEdge;
	
	if (isEdge) _cp.browser = 'EDGE'
	else _cp.browser = 'CHROME'
};


_cp.on.resize = function(){
	_app.log('Window resized...');
	_cp.on.checkMobile();
	_cp.on.show(_cp.curr_section);
}

//--------------------NEW FUNCTION--------------------
_cp.on.renderPreview = function(url, type) {

	let html = '';

	const isYoutube =
		url.includes('youtube.com/embed/') ||
		url.includes('youtube.com/watch?v=') ||
		url.includes('youtu.be/');

	const isPdf = url.toLowerCase().includes('.pdf');
	const isMarkdown = url.toLowerCase().includes('.md');

	// Convert YouTube watch URLs
	if (url.includes('youtube.com/watch?v=')) {
		const videoId = new URL(url).searchParams.get('v');
		url = `https://www.youtube.com/embed/${videoId}`;
	}

	if (url.includes('youtu.be/')) {
		const videoId = url.split('youtu.be/')[1];
		url = `https://www.youtube.com/embed/${videoId}`;
	}

	// Documents
	if (type === 'doc') {

		if (isPdf) {
			html = `
				<object
					class="w-100"
					style="height:500px"
					data="${url}"
					type="application/pdf">
				</object>
			`;
		}
		else {
			html = `
				<iframe
					src="${url}"
					class="w-100"
					style="height:500px;border:none;">
				</iframe>
			`;
		}
	}

	// Videos
	else if (type === 'video') {

		if (isYoutube) {

			html = `
				<iframe
					class="w-100"
					style="height:500px;border:none;"
					src="${url}"
					allowfullscreen>
				</iframe>
			`;
		}
		else {

			html = `
				<video
					class="w-100"
					style="height:500px"
					controls>
					<source src="${url}">
				</video>
			`;
		}
	}

	// Notes
	else if (type === 'notes') {

		if (isMarkdown) {

			html = `
				<x-notes-view
					src="${url}"
					style="height:500px">
				</x-notes-view>
			`;
		}
		else {

			html = `
				<iframe
					src="${url}"
					class="w-100"
					style="height:500px;border:none;">
				</iframe>
			`;
		}
	}

	document.getElementById('doc_preview_area').innerHTML = html;
};

_cp.on.renderFileSection = function(primaryUrl, otherFiles, type) {

	// Default preview
	let previewHtml = `<div id="doc_preview_area"></div>`;

	setTimeout(() => {
		_cp.on.renderPreview(primaryUrl, type);
	}, 50);

	// Primary
	let primarySection = `
		<div class="mb-3">
			<h6 class="text-muted">Primary</h6>
			<div class="list-group">
				<div class="list-group-item list-group-item-action active"
					onclick="_cp.on.renderPreview('${primaryUrl}','${type}')"
					style="cursor:pointer">
					⭐ Primary
				</div>
			</div>
		</div>
	`;

	// Others
	let otherSection = `
		<div>
			<h6 class="text-muted">Others</h6>
			<div class="list-group">
	`;

	if (!otherFiles.length) {
		otherSection += `<div class="text-muted px-2">No files</div>`;
	}
	else {
		otherFiles.forEach(f => {
			otherSection += `
				<div class="list-group-item list-group-item-action"
					style="cursor:pointer"
					onclick="_cp.on.previewOtherGeneric('${f.file}','${type}')">
					📎 ${f.title || f.file}
				</div>
			`;
		});
	}

	otherSection += `</div></div>`;

	return `
	<div class="row">
		<div class="col-md-9">
			${previewHtml}
		</div>
		<div class="col-md-3 border-start" style="height:500px; overflow-y:auto;">
			${primarySection}
			${otherSection}
		</div>
	</div>
	`;
};

_cp.on.previewOtherGeneric = function(fileName, type) {

	if (!fileName) return;

	// If it's already a full URL (pasted link), preview it directly
	if (/^https?:\/\//i.test(fileName)) {
		_cp.on.renderPreview(fileName, type);
		return;
	}

	// Otherwise it's a stored blob/file name — resolve via backend
	_app.get('/be/app/24004/get_video_url/' + _cp.params + '/' + encodeURIComponent(fileName), function(data) {

		if (data && data.video_url) {
			_cp.on.renderPreview(data.video_url, type);
		}
		else {
			document.getElementById('doc_preview_area').innerHTML =
				'<p class="text-danger">Content Not Available</p>';
		}
	});
};

_cp.on.checkMobile();

_cp.init();
