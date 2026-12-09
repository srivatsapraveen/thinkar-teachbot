_cp = _app.curr_page

_cp.init = function(){
	_cp.views.page = './fe/app/00/main/tab/signup.htm';
	_cp.api.action = '/be/app/24002/api/app24002_hospitalhub/be/mod01/patient/';
	
	//
	//_app.curr_ses.ten.org
	//_app.curr_ses.ten.app
	
	//Render the page.
	_cp.render_page(_cp.views.page,'');	
	//Bind events for login. 
	_app.bind_event('#signup','click',_cp.on.Signup);
	_app.bind_event('#inuserid','keydown',_cp.on.KeyDown);
	_app.bind_event('#inpwd','keydown',_cp.on.KeyDown);
}

_cp.on.Signup = function() {
    _app.post_form($('#signup_form'), _cp.api.action + _cp.params, function(resp) {
		_app.log('resp...........')
		_app.log(resp)
        _app.nav_page('tab.site');
    });
    return false;
};


_cp.init();