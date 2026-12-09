_cp = _app.curr_page

_cp.init = function(){
	_cp.views.page = './fe/app/24004/mod02/web/school/school_dtl.htm';
	_cp.api.item = '/be/app/24004/api/mod02/school/';
	
	//If params then it is in EDIT mode. Else Add mode.
	if (_cp.params !== ''){
		_app.get(_cp.api.item + _cp.params, function(item_data){
			_cp.data.item = item_data;
			_cp.render_page(_cp.views.page,item_data);
			_cp.load();		
		});
	}
	else{
		_cp.render_page(_cp.views.page,'');		           
		_cp.load();		
	}	
}

_cp.load = function(){
	$('#partner_id').val(_app.curr_ses.user['org_id']);
	$('#partner_name').val(_app.curr_ses.user['org_name']);

	_filter = '?partner=' + _app.curr_ses.user.members[0].org_id;

	_app.get('/be/app/24004/api/mod00/circle/'+_filter, function(data){
		_cp.data.circles = data.circles
		if (!_app.curr_ses.app.staff.circle_id){
			sch_circle.init(_cp.data.circles,'Select a Circles...','circle_id','circle_name',':auto')
		}else{
			$('#sel_sch_circle').prop('disabled', true);
			sch_circle.init(_cp.data.circles,'Select a Circles...','circle_id','circle_name',_app.curr_ses.app.staff.circle_id)

		}
		// sch_circle.init(_cp.data.circles,'Select a Circle','circle_id','circle_name',':auto')
		
		_app.get('/be/app/24004/api/mod00/hub/' + _filter, function (hub_data) {
			_cp.data.hubs = hub_data.hubs;
			_cp.on.filter_district();
		});
			
	});

	/*
	// $('#sel_hub').prop('disabled', true).val('');
	if (_app.curr_ses.user.app04.curr_role === 'STAFF'){
		_app.get('/be/app/24004/api/mod00/circle/'+_filter, function(data){
		_cp.data.circles = data.circles
		circle.init(_cp.data.circles,'Select a Circles...','_id','circle_name',':auto')
		_cp.on.filter_hub();
			
		});
	}else if (_app.curr_ses.user.app04.curr_role === 'Circle_Admin'){
		// circle.set(_app.curr_ses.user.app04.circle_id)
		$('#txt_circle_id').val(_app.curr_ses.user.app04.circle_id)
		$('#txt_circle_name').val(_app.curr_ses.user.app04.circle_name);
		_cp.on.filter_hub();
	}else{
		$('#txt_circle_id').val(_app.curr_ses.user.app04.circle_id)
		$('#txt_circle_name').val(_app.curr_ses.user.app04.circle_name);
		$('#txt_hub_id').val(_app.curr_ses.user.app04.hub_id)
		$('#txt_hub_name').val(_app.curr_ses.user.app04.hub_name);
		
	}
	*/
	
	_app.bind_event('#btnCancel','click',_cp.on.Cancel);
	_app.bind_event('#btnSave','click',_cp.on.Save);

    _app.bind_event('#sel_sch_circle', 'change', _cp.on.filter_district);
    _app.bind_event('#sel_sch_district', 'change', _cp.on.filter_hub);
}


_cp.on.Cancel = function(){
	_app.nav_page('store.school_lst');
	return false;
}

_cp.on.Save = function(){
	var form = $('#school_form')[0];
	if(!form.checkValidity()) {
		form.reportValidity();
		return false;
	}
	
	_j = _app.form_json($('#school_form'))
	_app.log(_j)
	
	_app.post_form($('#school_form'), _cp.api.item + _cp.params, function(resp){
		_app.nav_page('store.school_lst');
	});
	
	return false;
}

/*
_cp.on.filter_hub = function() {
	_filter = '?partner=' + _app.curr_ses.user.members[0].org_id	
	var value =	''
	if ($('#sel_circle').val()){
		value=$('#sel_circle').val()
	}else{
		value=$('#txt_circle_id').val()
	}
	
	
	if(!value){
		$('#sel_hub').val('')
		$('#sel_hub').prop('disabled', true);		
	}else{
		$('#sel_hub').prop('disabled', false);
		_filter += '&circle=' + value
		
		_app.get('/be/app/24004/api/mod00/hub/' + _filter, function(hub_data){
			_cp.data.hubs = hub_data.hubs
			hub.init(_cp.data.hubs,'Select a Hub...','_id','hub_name',':auto')
			if (_cp.params && _cp.data.item.circle_id != value){
				$('#sel_hub').val('')
			}
		});
	}	
    return false;
}
*/


_cp.on.filter_district = function () {
	_sel_circle = $('#sel_sch_circle').val()
	//_districts = _cp.data.hubs.filter(hub => hub.circle_id === _sel_circle);
	
	_districts = [ ...new Map( _cp.data.hubs 
		.filter(hub => hub.circle_id === _sel_circle) 
		.map(hub => [hub.district_id, { district_id: hub.district_id, district_name: hub.district_name }]) ).values() ];
	
	if (!_app.curr_ses.app.staff.district_id){
		sch_district.init(_districts, 'Select a District', 'district_id', 'district_name', ':auto');
	}else{
		$('#sel_sch_district').prop('disabled', true);
		sch_district.init(_districts, 'Select a District', 'district_id', 'district_name',_app.curr_ses.app.staff.district_id)
	}

	if ($('#sel_sch_district').val() === null) sch_district.set('')
	_cp.on.filter_hub();
}

_cp.on.filter_hub = function () {
	_sel_circle = $('#sel_sch_circle').val()
	_sel_district = $('#sel_sch_district').val()

	_hubs = [ ...new Map( _cp.data.hubs 
		.filter(hub => hub.circle_id === _sel_circle && hub.district_id === _sel_district) 
		.map(hub => [hub._id, { _id: hub._id, hub_name: hub.hub_name }]) ).values() ];
	
	if (!_app.curr_ses.app.staff.hub_id){
		sch_hub.init(_hubs, 'All Hubs', '_id', 'hub_name', ':auto');
	}else{
		$('#sel_sch_hub').prop('disabled', true);
		sch_hub.init(_hubs, 'All Hubs', '_id', 'hub_name', _app.curr_ses.app.staff.hub_id);
	}

	if ($('#sel_sch_hub').val() === null) sch_hub.set('')

    return false;
};

_cp.init();