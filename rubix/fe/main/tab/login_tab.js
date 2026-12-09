_cp = _app.curr_page
_app.log("curr_page....",_app.curr_page)

_cp.init = function(){
	_cp.views.page = './fe/rubix/main/tab/login_tab.htm';	
	_cp.api.action = '/be/rubix/login/logintab/';
	
	
	
	_cp.render_page(_cp.views.page,'');	
	$('#ent_id').text(_app.curr_ses.user.partner_name + ' > ' + _app.curr_ses.user.org_name);
	
	//Bind events for login. 
	_app.bind_event('#btnLogin','click',_cp.on.Login);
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
	_data = JSON.stringify({'userid': $('#inuserid').val(), 'pwd': $('#inpwd').val()})
	
	_app.post(_cp.api.action,_data,function(resp){
		console.log("vishal2222 data:", _data)
		console.log("vishal33.........", _cp.api.action)
		if (resp.success == true){
			console.log("resp,,,,,",resp)
			_cp.gotoApp(resp.data);
		
		}
		else _app.show(resp.message);
	});
	return false;
}


_cp.gotoApp = function(data){
	_app.curr_ses.user={}
	console.log("_app.curr_ses.....",_app.curr_ses)
	_app.log(data);
		_app.curr_ses.user.id=data._id
		_app.curr_ses.user.name=data.display_name
		
		_app.curr_ses.user.cat_id=data.cat_id
		_app.curr_ses.user.cat_name=data.cat_name


		_app.curr_ses.user.role_id=data.role_id
		_app.curr_ses.user.role_name=data.role_name

		_app.curr_ses.user.org_id=data.org_id
		_app.curr_ses.user.org_name=data.org_name
		
		_app.curr_ses.user.program_id=data.program_id
		_app.curr_ses.user.program_name=data.program_name

		_app.curr_ses.user.partner_id=data.partner_id
		_app.curr_ses.user.partner_name=data.partner_name

		_app.curr_ses.user.app_id=data.app_id
		_app.curr_ses.user.app_name=data.app_name

		sessionStorage.setItem('session_info', JSON.stringify(_app.curr_ses));
		
		if (data.app_id === 'app02'){
			
		window.location = '/fe/app/24002/main/tab/index.html';
	}

}
_cp.init();
