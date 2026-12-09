_cp = _app.curr_page;

_cp.init = function () {
    _cp.views.page = './fe/app/00/mod01/user/user_dtl.htm';
    _cp.api.item = '/be/app/00/api/mod01/user/';
    
    if (_cp.params !== '') {
        _app.get(_cp.api.item + _cp.params, function(item_data) {
			_app.log('item_data.............');			
			_app.log(item_data);			
            _cp.render_page(_cp.views.page, item_data);			
            _cp.load(); 

			txt_display_name.readOnly = true;
			txt_pwd.readOnly = true;
        });		
    } else {
        _cp.render_page(_cp.views.page, '');
        _cp.load();        
    }
}

_cp.load = function() {

	/*
	if ($('#txt_id_circle_select').val() === '') $('#txt_name_circle_select').val('All Circles')
	if ($('#txt_id_dist_select').val() === '') $('#txt_name_dist_select').val('All Districts')
	*/

	//$('#txt_org_partner_id').val(_app.curr_ses.user['org_id']);
	//$('#txt_org_partner_name').val(_app.curr_ses.user['org_name']);

	/*
	if (_cp.params.mode == 'PORTAL') {
		_d = [{'_id':_app.curr_ses.user['org_id'],'org_name':_app.curr_ses.user['org_name']}]
		org_select.init(_d, '', '_id', 'org_name', _app.curr_ses.user['org_id']);
	}
	else {
		_cp._filter = '?partner=' + _app.curr_ses.user.org_id

		_app.get('/be/app/00/api/mod01/org/' + _cp._filter, function (org_data) {
			_cp.data.orgs = org_data.orgs;
			org_select.init(_cp.data.orgs, 'Select an Org...', '_id', 'org_name', ':auto');
		});
	}
	*/

	_app.get('/be/app/00/api/mod01/org/', function (org_data) {
		_cp.data.orgs = org_data.orgs;
		org_select.init(_cp.data.orgs, 'Select an Org...', '_id', 'org_name', ':auto');
	});

	_app.get('/fe/app/00/lib/data/districts.json?2', function (loc_data) {
			const activeCircles = loc_data.circles.filter(circle => circle.active === "Y");
			circle_select.init(activeCircles, 'All Circles', 'code', 'name', ':auto');

			if ($('#sel_circle_select').val() === null) circle_select.set('')

			_cp.on.SetDist();
		});


    _app.bind_event('#btnCancel', 'click', _cp.on.Cancel);
    _app.bind_event('#btnSave', 'click', _cp.on.Save);

	_app.bind_event('#sel_circle_select', 'change', _cp.on.SetDist);
	_app.bind_event('#sel_org_select', 'change', _cp.on.SetOrg);

    _app.bind_event('#txt_email', 'change', _cp.on.chkEmail);
    _app.bind_event('#txt_phone', 'change', _cp.on.chkPhone);
		
}

//////////////////////////////////// Define all the custom events  ////////////////////
_cp.on.SetOrg = function(){
	const sel_org_id = $("#sel_org_select").val();
	let _sel_org = _cp.data.orgs.find(org => org._id === selectedOrgId);
	$('#txt_org_partner_id').val(_sel_org.org_partner_id)
	$('#txt_org_partner_id').val(_sel_org.org_partner_name)
}

_cp.on.SetDist = function(){
	
	const sel_circle = $("#sel_circle_select").val();

	_app.get('/fe/app/00/lib/data/districts.json?2', function (loc_data) {
		const circle = loc_data.circles.find(c => c.code === sel_circle);
		const activeDistricts = circle && Array.isArray(circle.districts) ? circle.districts.filter(d => d.active && d.active === "Y"): [];	

		dist_select.init(activeDistricts, 'All Districts', 'code', 'name', ':auto');
		
		if ($('#sel_dist_select').val() === null) dist_select.set('')
		
	});	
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
			else{
				_app.log('email does NOT exists');			
				if (txt_user_id.value !== ''){
					txt_user_id.value = '';
					txt_phone.value = '';
					txt_display_name.value = '';
					txt_pwd.value = '';
				}
				txt_display_name.readOnly = false;
				txt_pwd.readOnly = false;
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
			else{
				_app.log('phone does NOT exists');
				if (txt_user_id.value !== ''){
					txt_user_id.value = '';
					txt_email.value = '';
					txt_display_name.value = '';
					txt_pwd.value = '';
				}
				txt_display_name.readOnly = false;
				txt_pwd.readOnly = false;
			}
		});
	}
}

_cp.on.Cancel = function() {
	_app.nav_page('space.user_lst');
    return false;
}

_cp.on.Save = function() {
	
	var form = $('#user_form')[0];
    if (!form.checkValidity()) {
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
		
	//_j = _app.form_json($('#user_form'));
	//_app.log(_j);
	
    _app.post_form($('#user_form'), _cp.api.item + _cp.params, function(resp) {
		if (resp.success === 'Y') _app.nav_page('space.user_lst');
		else _app.msg (resp.msg)
    });
    return false;
}

_cp.init();

