_cp = _app.curr_page

_cp.init = function(){
	_cp.views.page = './fe/app/24004/mod04/web/math/math_chapter_dtl.htm';
	_cp.api.item = '/be/app/24004/api/mod04/math/';
	
	
	_app.get('/fe/app/24004/lib/data/json/math_chapters.json?0', function(item_data){
		// _app.msg(_cp.params)
		const chapterId = _cp.params;
		chapters=item_data.chapters
		result = chapters.find(chapter => chapter._id === chapterId)
		_cp.render_page(_cp.views.page,result);
		
		
		$.getScript('/fe/app/24004/lib/js/v2/listen.js?v1b');
		$.getScript('/fe/app/24004/lib/js/v2/speak.js?v1b');
		$.getScript('/fe/app/24004/lib/js/v2/math_bot.js?v1ac');
		$.getScript('/fe/app/24004/lib/js/v2/translate.js?v1b');
		
		$('#home').show();
		$('#view').hide();

		_cp.load();					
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
    _app.bind_event('#btnClose','click',_cp.on.Cancel);
      
   
}

//////////////////////////////////// Define all the custom events  ////////////////////
_cp.on.Cancel = function(){
	_app.nav_page('store.math_chapter_lst');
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

_cp.on.showdoc = function(){
	_cp.on.go('v');
	if (_cp.params == '01'){
		pdf="/fe/app/24004/lib/data/content/pdf/math_chapter-1.pdf"
	}else{
		pdf="/fe/app/24004/lib/data/content/pdf/math_chapter-6.pdf"
	}
	
	// doc_url = '<object class="w-100" style="height:500px" data="/fe/app/24004/main/data/eng_chapter-1.pdf" type="application/pdf"></object>'
	doc_url = '<object class="w-100" style="height:500px" data="' + pdf + '" type="application/pdf"></object>'
	// _app.msg(doc_url)
	$('#content_view_id').html(doc_url);

	//e.preventDefault();
}

_cp.on.showvid = function(){
	_cp.on.go('v');
	// _app.msg($('#id_vidurl').val())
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

_cp.on.clear_state = function(){
	
}

_cp.on.checkMobile = function(){
	var nVer = navigator.appVersion;
	var mobile = /Mobile|mini|Fennec|Android|iP(ad|od|hone)/.test(nVer);
	return mobile;
}

var isMobile = _cp.on.checkMobile(); 

_cp.init();
