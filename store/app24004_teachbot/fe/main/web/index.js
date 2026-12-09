 const _app = new RubixCore();
_app.init();
_app.load_lang('app/24004','en');
_app.debug = true;
_app.curr_ses = JSON.parse(sessionStorage.getItem('session_info'));

_app.log_activity = function(act_data){
	_app.post('/be/app/24004/activity/log/',JSON.stringify(act_data),function(data){
		if (!data || !data.id) {
			return;
		}
			_app.log(data)
			_app.curr_ses.app.ses.id=data.id
			_app.curr_ses.app.ses.last_act_dt=data.act_dt
        }
    );

};

_app.get('/be/app/24004/api/mod00/user/info/'+ _app.curr_ses.user['id'], function(app_user_data) {
	_app.curr_ses.app={}
	_app.curr_ses.app["app_id"] = "24004"

	//$("#favicon").attr("href", _app.curr_ses.ten.favicon);
	
	var faviconUrl = _app.curr_ses.ten.favicon + "?v=" + new Date().getTime(); 
	$("#favicon").attr("href", faviconUrl);
	
	document.title = _app.curr_ses.ten.title;
	
	
	//When user is ONLY a staff and is not defined in the app, user is undefined.
	//Then the user is treated as Staff/MGR.
	if (app_user_data.user === undefined){

		_app.curr_ses.app["staff"] = {
			"org_id": _app.curr_ses.user["org_id"],
			"org_name": _app.curr_ses.user["org_name"],
			"role_id": _app.curr_ses.user["role_id"],
			"role_name": _app.curr_ses.user["role_name"],
			"app_role_id": "MGR",
			"app_role_name": "Manager",
			"circle_id": _app.curr_ses.user["circle_id"],
			"circle_name": _app.curr_ses.user["circle_name"],
			"district_id": _app.curr_ses.user["district_id"],
			"district_name": _app.curr_ses.user["district_name"],
			"hub_id": _app.curr_ses.user["hub_id"],
			"hub_name": _app.curr_ses.user["hub_name"],
			"id": _app.curr_ses.user["id"],
			"display_name": _app.curr_ses.user["display_name"],
			"user_name": _app.curr_ses.user["user_name"]
		}
	}
	else {
		if (_app.curr_ses.user.role_id==='MEMBER')
			_app.curr_ses.app["member"] = app_user_data.user
		else
			_app.curr_ses.app["staff"] = app_user_data.user
	}	
	
	_app.curr_ses.app.ses = {'id':'','last_act_dt':''}

	if (_app.curr_ses.user.role_id==='MEMBER'){
		_app.Login();
		_app.load_page("store.teach_book_lst");	
	}else if (_app.curr_ses.app.staff.app_role_id==='EDU'){
		_app.Login();
		_app.load_page("store.book_lst");	
	}else{
		_app.Login();
	_app.load_page("store.book_lst");
	}
	

	
});

_app.Login = function(){
	_act={
		'act_type':'LOGIN',
		// 'act_params':_userData,
		'act_dtl':'User logged in',
		'act_dt':new Date().toISOString(),
		'ses_id':_app.curr_ses.app.ses.id,
		'last_act_dt':_app.curr_ses.app.ses.last_act_dt
		}
	_app.log_activity(_act);	
};

_app.Logout = function(){
	_act={
	'act_type':'LOGOUT',
	'act_dtl':'User logged out',
	'act_dt':new Date().toISOString(),
	'ses_id':_app.curr_ses.app.ses.id,
	'last_act_dt':_app.curr_ses.app.ses.last_act_dt
	}
	_app.log_activity(_act);	
};



_app.Logout_page = function(){
	// Detect mobile
    const isMobile = window.innerWidth <= 768;

    if (isMobile) {
        window.location.href = "/neev/mob";
    } else {
        window.location.href = "/neev/web";
    }	
};

history.replaceState({}, null, "/app/24004/web");
