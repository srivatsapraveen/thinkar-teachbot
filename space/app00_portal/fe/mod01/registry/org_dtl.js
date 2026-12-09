_cp = _app.curr_page;

_cp.init = function () {
	_cp.views.page = './fe/app/00/mod01/registry/org_dtl.htm';
	_cp.api.item = '/be/app/00/api/mod01/org/';

	_app.get(_cp.api.item + _cp.params, function (item_data) {
		_cp.data.item = item_data;
		_cp.render_page(_cp.views.page, item_data);
		_cp.load();
		// _cp.load_apps();
	});
};

_cp.load = function () {
	_app.bind_event('#btnCancel', 'click', _cp.on.Cancel);
	_app.bind_event('#btnSave', 'click', _cp.on.Save);
};

//////////////////////////////////// Define all the custom events  ////////////////////
_cp.on.Cancel = function(){
	_app.nav_page('space.reg_org_lst');
	return false;
}

_cp.on.Save = function() {
	_j = _app.form_json($('#form_org'))
	_app.log(_j)
	
    _app.post_form($('#form_org'), _cp.api.item + _cp.params, function(resp) {
		_app.nav_page('space.reg_org_lst');
    });
    
    return false; 
}

_cp.init();
