_cp = _app.curr_page

_cp.init = function(){
	_cp.views.page = './fe/app/24004/mod01/web/hub/hub_dtl.htm';
	_cp.api.item = '/be/app/24004/api/mod01/hub/';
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

//////////////////////////////////// Define all the custom events  ////////////////////
_cp.load = function(){
	// _app.get('/app00/api/mod01/partner/', function(partner_data){
		// _cp.data.partners = partner_data.partners
		// partner.init(_cp.data.partners,'Select a Partner...','_id','partner_name',':auto')
	// });
    _app.bind_event('#btnCancel','click',_cp.on.Cancel);
    _app.bind_event('#btnSave','click',_cp.on.Save);    
}

_cp.on.Cancel = function(){
	_app.nav_page('portal.hub_lst');
	return false;
}

_cp.on.Save = function(){
	var form = $('#form_hub')[0];
	if(!form.checkValidity()) {
		form.reportValidity();
		return false;
	}
	_app.post_form($('#form_hub'), _cp.api.item + _cp.params, function(resp){
		_app.nav_page('portal.hub_lst');
	});
	return false;
}

_cp.init();
