_cp = _app.curr_page

_cp.init = function(){
	_cp.views.page = './fe/app/24004/mod04/web/eng/eng_chapter_dtl.htm';
	_cp.api.item = '/be/app/24004/api/mod04/eng/';
	
	// _app.msg(_cp.params.c_id)
	// _app.log(_cp.params)
	_app.get('/fe/app/24004/lib/data/json/eng_chapters.json?2', function(item_data){
		_app.curr_ses.user.chapter_id=_cp.params.c_id
		const chapterId = _cp.params.c_id;
		chapters=item_data.chapters
		result = chapters.find(chapter => chapter._id === chapterId)
		_cp.render_page(_cp.views.page,result);
		
		$('#home').show();
		$('#view').hide();

		_cp.load();					

		if (_cp.params.content === 'home'){
			_cp.on.go('home');
		}

		if (_cp.params.content === 'vid'){
			_cp.on.showvid();
		}

		if (_cp.params.content === 'doc'){
			_cp.on.showdoc();
		}

	});
	

	//If params then it is in EDIT mode. Else Add mode.
	// if (_cp.params !== ''){
		// _app.get(_cp.api.item + _cp.params, function(item_data){
			// _cp.render_page(_cp.views.page,item_data);
			// _cp.load();					
		// });
	// }
	// else{
		// _cp.render_page(_cp.views.page,'');		
		// _cp.load();		
	// }
	
}


_cp.load = function(){
	
    _app.bind_event('#btnClose','click',_cp.on.Close);
    _app.bind_event('#btnSave','click',_cp.on.Save);    
    _app.bind_event('#read','click',_cp.on.Read);    
    _app.bind_event('#speak','click',_cp.on.Speak);    
   
}

//////////////////////////////////// Define all the custom events  ////////////////////
_cp.on.Read = function(){
	_app.nav_page('store.read_para_dtl',_cp.params);
	return false;
}
_cp.on.Speak = function(){
	_app.nav_page('store.speak_answer_dtl');
	return false;
}


_cp.on.Close = function(){
	// _cp.on.reset_speech(); //Stop talking
	// _cp.on.stop_listening(); //Stop listening
	// _app.nav_page('store.teach_chapter_lst',_cp.data.book_id)
	_app.nav_page('store.eng_chapter_lst','')
	return false;
}

_cp.on.go = function(to){
	_cp.on.clear_state();
	
	if (to === 'home'){
		$('#home').show();
		$('#view').hide();
	}
	else {
		$('#home').hide();
		$('#view').show();		
	}
}

_cp.on.m = function(t){
	alert(t);
}

_cp.on.showvid = function(){
	_cp.on.go('v');
	const vidUrl = $('<div>').text($('#id_vidurl').val()).html();
	const vidHtml = `<iframe class="w-100" style="height:450px" src="${vidUrl}" allowfullscreen></iframe>`;
	$('#content_view_id').html(vidHtml);
}


_cp.on.showdesc = function(){
	_cp.on.go('v');
	desc_url = $('#id_descurl').val();
	desc_url+= '<p class="mt-2"> Topics include : ' + $('#id_bot_prompt').val() + ' <p>';
	$('#content_view_id').html(desc_url);
}
_cp.on.showdoc = function(){
	_cp.on.go('v');
	// _app.msg($('#id_docurl').val())
	// doc_url = '<object class="w-100" style="height:500px" data="/fe/app/24004/main/data/eng_chapter-1.pdf" type="application/pdf"></object>'
	doc_url = '<object class="w-100" style="height:500px" data="' + $('#id_docurl').val() + '" type="application/pdf"></object>'
	// _app.msg(doc_url)
	$('#content_view_id').html(doc_url);

	//e.preventDefault();
}


_cp.on.clear_state = function(){
	
}

_cp.on.checkMobile = function(){
	var nVer = navigator.appVersion;
	var mobile = /Mobile|mini|Fennec|Android|iP(ad|od|hone)/.test(nVer);
	return mobile;
}

var isMobile = _cp.on.checkMobile();


_cp.init();
