_cp = _app.curr_page

_cp.init = function(){
	_cp.views.page = './fe/app/24004/mod00/library/library_dtl.htm';	
	_cp.api.item = '/be/app/24004/api/mod00/library/'
		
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
	$('#partner_id').val(_app.curr_ses.user.members[0].org_id);
	$('#partner_name').val(_app.curr_ses.user.members[0].org_name);
    _app.bind_event('#btnCancel','click',_cp.on.Cancel);
    _app.bind_event('#btnSave','click',_cp.on.Save);           
}

//CANCEL
_cp.on.Cancel = function(){
	_app.nav_page('store.library_lst');
	return false;
}

//SAVE
_cp.on.Save = function(){
	var form = $('#library_form')[0];
	if(!form.checkValidity()) {
		form.reportValidity();
		return false;
	}
	_app.post_form($('#library_form'), _cp.api.item + _cp.params, function(resp){
	_app.nav_page('store.library_lst');
	});
	return false;
}

_cp.init();
