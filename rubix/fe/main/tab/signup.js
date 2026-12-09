_cp = _app.curr_page

_cp.init = function(){
	_cp.views.page = './fe/rubix/main/tab/signup.htm';	
	_cp.api.action = '/be/neev/api/app00_neev/be/mod01/user/';
	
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
        _app.nav_page('tab.site');
    });
    return false;
};


_cp.init();