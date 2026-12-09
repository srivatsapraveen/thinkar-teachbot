_cp = _app.curr_page;

_cp.init = function () {
    _cp.views.page = './fe/app/00/mod01/registry/user_dtl.htm';
    _cp.api.item = '/be/app/00/api/mod01/user/account/';
    
	if (_cp.params.id === undefined) _cp.params.id = '';
	
	_app.get(_cp.api.item + _cp.params.id, function(item_data) {
		_app.log('item_data.............');			
		_app.log(item_data);			
		_cp.render_page(_cp.views.page, item_data);			
		_cp.load(); 
	});		
}

_cp.load = function() {
    _app.bind_event('#btnCancel', 'click', _cp.on.Cancel);
    _app.bind_event('#btnSave', 'click', _cp.on.Save);
}

//////////////////////////////////// Define all the custom events  ////////////////////

_cp.on.Cancel = function() {
	_app.nav_page('space.user_lst',_cp.params.mode);
    return false;
}

_cp.on.Save = function() {
	var form = $('#user_form')[0];
    if (!form.checkValidity()) {
        form.reportValidity();
        return false; 
    }
	
    _app.post_form($('#user_form'), _cp.api.item + _cp.params.id, function(resp) {
        _app.nav_page('space.reg_user_lst',_cp.params.mode);
    });
    return false;
}

_cp.init();

