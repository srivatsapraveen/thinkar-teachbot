_cp = _app.curr_page

_cp.init = function(){
	_cp.views.page = './fe/app/24004/mod00/hub/hub_dtl.htm';
	_cp.api.item = '/be/app/24004/api/mod00/hub/';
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
	$('#partner_id').val(_app.curr_ses.user['org_id']);
	$('#partner_name').val(_app.curr_ses.user['org_name']);

	/*
	_filter = '?partner=' + _app.curr_ses.user['org_id']

	if (_app.curr_ses.user.app04.curr_role=='Circle_Admin'){
		$('#txt_circle_id').val(_app.curr_ses.user.app04.circle_id)
		$('#txt_circle_name').val(_app.curr_ses.user.app04.circle_name)
		
	}else{
		_app.get('/be/app/24004/api/mod00/circle/'+_filter, function(data){
			_cp.data.circles = data.circles
			filter_circle.init(_cp.data.circles,'Select a Circles...','_id','circle_name',':auto')
		});
	}
	*/

	_app.get('/be/app/24004/api/mod00/circle/'+_filter, function(data){
		_cp.data.circles = data.circles
		if (!_app.curr_ses.app.staff.circle_id){
			circle_select.init(_cp.data.circles,'Select a Circles...','circle_id','circle_name',':auto')
		}else{
			$('#sel_circle_select').prop('disabled', true);
			circle_select.init(_cp.data.circles,'Select a Circles...','circle_id','circle_name',_app.curr_ses.app.staff.circle_id)

		}
		_cp.on.SetDist();
	});

    _app.bind_event('#btnCancel','click',_cp.on.Cancel);
    _app.bind_event('#btnSave','click',_cp.on.Save);  
	_app.bind_event('#sel_circle_select', 'change', _cp.on.SelDist);
	
}

_cp.on.SelDist = function(){
	$('#txt_id_dist_select').val('')
	$('#txt_name_dist_select').val('')
	_cp.on.SetDist();
}

_cp.on.SetDist = function(){
	
	const sel_circle = $("#sel_circle_select").val();

	_app.get('/fe/app/00/lib/data/districts.json?2', function (loc_data) {
		const circle = loc_data.circles.find(c => c.code === sel_circle);
		const activeDistricts = circle && Array.isArray(circle.districts) ? circle.districts.filter(d => d.active && d.active === "Y"): [];	
		
		if (!_app.curr_ses.app.staff.district_id){
			district_select.init(activeDistricts, 'Select District', 'code', 'name', ':auto');
		}else{
			$('#sel_district_select').prop('disabled', true);
			district_select.init(activeDistricts, 'Select District', 'code', 'name',_app.curr_ses.app.staff.district_id)
		}
		
		if ($('#txt_id_dist_select').val() === '') $('#txt_name_dist_select').val('All Districts')
		
	});	
}

_cp.on.Cancel = function(){
	_app.nav_page('store.hub_lst');
	return false;
}

_cp.on.Save = function(){
	var form = $('#form_hub')[0];
	if(!form.checkValidity()) {
		form.reportValidity();
		return false;
	}
	_app.post_form($('#form_hub'), _cp.api.item + _cp.params, function(resp){
		_app.nav_page('store.hub_lst');
	});
	return false;
}

_cp.init();
