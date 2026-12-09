_cp = _app.curr_page

_cp.init = function(){
	_cp.views.page = './fe/app/24004/mod00/user/user_dtl.htm';
	_cp.api.item = '/be/app/24004/api/mod00/user/';
	if (_cp.params !== ''){
		_app.get(_cp.api.item + _cp.params, function(item_data){
			_cp.data.item = item_data;
			_cp.render_page(_cp.views.page,item_data);
			_cp.load();		
			// EDIT mode - lock email/phone, they cannot be changed
			$('#txt_email').prop('readOnly', true);
			$('#txt_phone').prop('readOnly', true);
			
		});
	}
	else{
		_cp.render_page(_cp.views.page,'');		
		_cp.load();		
	}	
}

//////////////////////////////////// Define all the custom events  ////////////////////
_cp.load = function(){
	_filter = '?partner=' + _app.curr_ses.app.staff.org_id;		
	_app.get('/be/app/24004/api/mod00/circle/'+_filter, function(data){
		_cp.data.circles = data.circles	
		if (!_app.curr_ses.app.staff.circle_id){
			user_circle.init(_cp.data.circles,'Select a Circles...','circle_id','circle_name',':auto')
		}else{
			$('#sel_user_circle').prop('disabled', true);
			user_circle.init(_cp.data.circles,'Select a Circles...','circle_id','circle_name',_app.curr_ses.app.staff.circle_id)

		}
		// user_circle.init(_cp.data.circles,'All Circles','circle_id','circle_name',':auto')
		_app.get('/be/app/24004/api/mod00/hub/' + _filter, function (hub_data) {
			_cp.data.hubs = hub_data.hubs;
			_cp.on.filter_district();
		});
			
	});
			
    _app.bind_event('#btnCancel','click',_cp.on.Cancel);
    _app.bind_event('#btnSave','click',_cp.on.Save); 
    //_app.bind_event('#sel_role', 'change', _cp.on.filter_hub);
    _app.bind_event('#sel_user_circle', 'change', _cp.on.filter_district);
    _app.bind_event('#sel_user_district', 'change', _cp.on.filter_hub);
	
    _app.bind_event('#txt_email', 'change', _cp.on.chkEmail);
    _app.bind_event('#txt_phone', 'change', _cp.on.chkPhone);
	
}


_cp.on.chkEmail = function() {
	//If user enters email and then makes it blank.
	if (txt_email.value == ''){
		if (txt_user_id.value !== ''){
			txt_user_id.value = '';
			txt_phone.value = '';
			txt_display_name.value = '';
			txt_pwd.value = '';
		}
		txt_display_name.readOnly = false;
		txt_pwd.readOnly = false;
	}
	else {
		_app.log('Checking if email exists');
		_app.get('/be/app/00/api/mod01/user/account/email/' + txt_email.value, function (user_data){
			if (user_data['exists'] == 'Y'){
				_app.log('email exists');
				txt_user_id.value = user_data.user['_id']
				txt_phone.value = user_data.user['phone']
				txt_display_name.value = user_data.user['display_name']
				txt_pwd.value = user_data.user['pwd']
				txt_display_name.readOnly = true;
				txt_pwd.readOnly = true;
			}
		});
	}
}

_cp.on.chkPhone = function() {

	//If user enters email and then makes it blank.
	if (txt_phone.value == ''){
		if (txt_user_id.value !== ''){
			txt_user_id.value = '';
			txt_email.value = '';
			txt_display_name.value = '';
			txt_pwd.value = '';
		}
		txt_display_name.readOnly = false;
		txt_pwd.readOnly = false;
	}
	else {
		_app.log('Checking if phone exists');
		_app.get('/be/app/00/api/mod01/user/account/phone/' + txt_phone.value, function (user_data){
			if (user_data['exists'] == 'Y'){
				_app.log('phone exists');
				txt_user_id.value = user_data.user['_id']
				txt_email.value = user_data.user['email']
				txt_display_name.value = user_data.user['display_name']
				txt_pwd.value = user_data.user['pwd']
				txt_display_name.readOnly = true;
				txt_pwd.readOnly = true;
			}
		});
	}
}

_cp.on.Cancel = function(){
	_app.nav_page('store.user_lst');
	return false;
}

_cp.on.Save = function(){
	var form = $('#form_user')[0];
	if(!form.checkValidity()) {
		form.reportValidity();
		return false;
	}
	
	//email OR phone is required. They are not defined as mandatory
	var email = $.trim($("#txt_email").val());
    var phone = $.trim($("#txt_phone").val());

    if (email === "" && phone === "") {
      alert("Please enter either Email or Phone.");
      return false; 
    }
	
	_app.post_form($('#form_user'), _cp.api.item + _cp.params, function(resp){
		if (resp.success === 'Y') _app.nav_page('store.user_lst');
		else _app.msg (resp.msg)
	});
	
	return false;
}

_cp.on.filter_district = function () {
	_sel_circle = $('#sel_user_circle').val()
	//_districts = _cp.data.hubs.filter(hub => hub.circle_id === _sel_circle);
	
	_districts = [ ...new Map( _cp.data.hubs 
		.filter(hub => hub.circle_id === _sel_circle) 
		.map(hub => [hub.district_id, { district_id: hub.district_id, district_name: hub.district_name }]) ).values() ];
	
	if (!_app.curr_ses.app.staff.district_id){
		user_district.init(_districts, 'All Districts', 'district_id', 'district_name', ':auto');
	}else{
		$('#sel_user_district').prop('disabled', true);
		user_district.init(_districts, 'All Districts', 'district_id', 'district_name',_app.curr_ses.app.staff.district_id)
	}
	// user_district.init(_districts, 'All Districts', 'district_id', 'district_name', ':auto');

	if ($('#sel_user_district').val() === null) user_district.set('')
	_cp.on.filter_hub();
}

_cp.on.filter_hub = function () {
	_sel_circle = $('#sel_user_circle').val()
	_sel_district = $('#sel_user_district').val()

	_hubs = [ ...new Map( _cp.data.hubs 
		.filter(hub => hub.circle_id === _sel_circle && hub.district_id === _sel_district) 
		.map(hub => [hub._id, { _id: hub._id, hub_name: hub.hub_name }]) ).values() ];
	
	if (!_app.curr_ses.app.staff.hub_id){
		user_hub.init(_hubs, 'All Hubs', '_id', 'hub_name', ':auto');
	}else{
		$('#sel_user_hub').prop('disabled', true);
		user_hub.init(_hubs, 'All Hubs', '_id', 'hub_name', _app.curr_ses.app.staff.hub_id);
	}
	// user_hub.init(_hubs, 'All Hubs', '_id', 'hub_name', ':auto');

	if ($('#sel_user_hub').val() === null) user_hub.set('')

    return false;
};

_cp.init();