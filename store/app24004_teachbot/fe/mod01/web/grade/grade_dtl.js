_cp = _app.curr_page

_cp.init = function(){
	_cp.views.page = './fe/app/24004/mod01/web/grade/grade_dtl.htm';
	_cp.api.item = '/be/app/24004/api/mod01/grade/';
		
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

//SAVE & CANCEL BTN BUTTONS 
_cp.load = function(){					
    _app.bind_event('#btnCancel','click',_cp.on.Cancel);
    _app.bind_event('#btnSave','click',_cp.on.Save);           
}

//CANCEL
_cp.on.Cancel = function(){
	_app.nav_page('store.grade_lst');
	return false;
}

//SAVE
_cp.on.Save = function(){
	var form = $('#form_grade')[0];
	if(!form.checkValidity()) {
		form.reportValidity();
		return false;
	}
	_app.post_form($('#form_grade'), _cp.api.item + _cp.params, function(resp){
	_app.nav_page('store.grade_lst');
	});
	return false;
}

_cp.init();
