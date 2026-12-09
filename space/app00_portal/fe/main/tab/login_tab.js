_cp = _app.curr_page

_cp.init = function(){
	// _cp.views.page = './app00/fe/tab/mod01/login_tab.htm';	
	// _cp.api.action = '/app00/api/mod01/login/tab/';
	_cp.views.page = './fe/app/00/main/tab/login_tab.htm';
    _cp.api.action = '/be/app/00/login/tab/';
	
	_cp.render_page(_cp.views.page,'');	
	$('#ent_id').text(_app.curr_ses.user.org_partner_name + ' > ' + _app.curr_ses.user.org_name);
	
	//Bind events for login. 
	_app.bind_event('#btnLogin','click',_cp.on.Login);
	// _app.bind_event('#inuserid','keydown',_cp.on.show_inf);
	_app.bind_event('#inpwd','keydown',_cp.on.KeyDown);
}

_cp.on.KeyDown = function(e){
	if (e.key === "Enter") {
			_cp.on.Login();	
			return false;
	}	
}

_cp.on.show_info = function(type){
	if (type === 'ph'){
		$('#key').hide();		
		$('#ph').show();
		$('#otp').hide();
	}

	if (type === 'otp'){
		$('#key').hide();		
		$('#ph').hide();
		$('#otp').show();
	}
	return false;	
}


_cp.on.Login = function(){
	_data = {'userid': $('#inuserid').val(),'pwd': $('#inpwd').val()};
	_data=JSON.stringify(_data);

	_app.post(_cp.api.action,_data,function(resp){
		if (resp.success == true){
			_cp.gotoApp(resp.data);
		}
		else _app.show(resp.message);
	});
	return false;
}


_cp.gotoApp = function(data){
	// _app.msg('login gotoapp')
	// _app.log('login gotoapp................');
	_app.log(data);
	    _app.curr_ses.user={}
		_app.curr_ses.user.id=data._id
		_app.curr_ses.user.name=data.display_name
		
		_app.curr_ses.user.role_id=data.role_id
		_app.curr_ses.user.role_name=data.role_name
		
		_app.curr_ses.user.app_role_id=data.app_role_id
		_app.curr_ses.user.app_role_name=data.app_role_name

		_app.curr_ses.user.org_id=data.org_id
		_app.curr_ses.user.org_name=data.org_name
		
		_app.curr_ses.user.org_id=data.org_id
		_app.curr_ses.user.org_name=data.org_name

		_app.curr_ses.user.org_partner_id=data.org_partner_id
		_app.curr_ses.user.org_partner_name=data.org_partner_name

		_app.curr_ses.user.prog_id=data.programs[0].app_id
		_app.curr_ses.user.prog_name=data.programs[0].app_name

		sessionStorage.setItem('session_info', JSON.stringify(_app.curr_ses));
		
		if (data.app_id === 'app00'){
			_app.nav_page('portal.partner_lst')			
		}
		else{
			// if (data.programs[0].app_id === undefined || data.programs[0].app_id === '') data.programs[0].app_id = 'app02'
			// window.location.href = "/" + data.programs[0].app_id + "/"	
			window.location.href = '/fe/app/24002/main/tab/index.html'	
		}

}

_cp.init();