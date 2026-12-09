_cp = _app.curr_page

_cp.init = function(){
	_cp.views.page = './fe/app/24004/mod02/web/section/section_dtl.htm';
	_cp.api.item = '/be/app/24004/api/mod02/section/';
	
//If params then it is in EDIT mode. Else Add mode.
	if (_cp.params !== ''){
		
		_app.get(_cp.api.item + _cp.params, function(item_data){
			_cp.render_page(_cp.views.page,item_data);
			_cp.load();	
			
		});
	}
	else{
	   	_cp.render_page(_cp.views.page,'');	
		txt_org_id.value = _app.curr_ses.user.org_id;
		txt_org_name.value = _app.curr_ses.user.org_name;
		_cp.load();	
	}	
}

_cp.load = function(){

	_app.get('/be/app/24004/api/mod01/grade/', function(grade_data){
		_cp.data.grades = grade_data.grades
		grade.init(_cp.data.grades,'Select a Grade...','_id','title',':auto')
		
		});
	
	_app.bind_event('#btnCancel','click',_cp.on.Cancel);
	_app.bind_event('#btnSave','click',_cp.on.Save);
}

//cancel
_cp.on.Cancel = function(){
	_app.nav_page('store.section_lst');
	return false;
}


//save
_cp.on.Save = function() {
	var form = $('#section_form')[0];
	if(!form.checkValidity()) {
		form.reportValidity();
		return false;
	}
	_app.post_form($('#section_form'), _cp.api.item + _cp.params, function(resp) {
		
        _app.nav_page('store.section_lst');
    });
    return false;
}
	
_cp.init();
