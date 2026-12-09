_cp = _app.curr_page;

_cp.init = function () {
  _cp.views.page = './fe/app/00/main/web/login.htm';
  _cp.api.action = '/be/app/00/login/web/';

  // Render the page
  _cp.render_page(_cp.views.page, '');

  // Bind events for login
  _app.bind_event('#btnLogin', 'click', _cp.on.Login);
  _app.bind_event('#id_email', 'keydown', _cp.on.KeyDown);
  _app.bind_event('#id_password', 'keydown', _cp.on.KeyDown);
  _app.bind_event('#login-google', 'click', _cp.on.GoogleLogin);
  _app.bind_event('#login-microsoft', 'click', _cp.on.MicrosoftLogin);

	isEdge = _cp.on.isEdge();
	if (isEdge)	$('#edge-alert').hide()
	else $('#edge-alert').show()

	//if (_app.curr_ses.ten.org == '001') $('#site-link').show();
	//else $('#site-link').hide();

};

_cp.on.isEdge = function () {
  const userAgent = navigator.userAgent;
  // Modern Edge (Chromium-based) has "Edg" in the UA string
  // Legacy Edge (pre-Chromium) has "Edge"
  return userAgent.indexOf("Edg") !== -1 || userAgent.indexOf("Edge") !== -1;
}

_cp.on.GoogleLogin = function () {
  //_app.msg("Google button clicked");
   window.location.href = "/auth/sso/google";
};

_cp.on.MicrosoftLogin = function () {
  //_app.msg("Microsoft button clicked");
   window.location.href = "/auth/sso/microsoft";
};


_cp.on.KeyDown = function (e) {
  if (e.key === "Enter") {
    _cp.on.Login();
    return false;
  }
};

_cp.on.Login = function () {
  // Get email and password from input fields
  const _data = JSON.stringify({
    userid: $('#id_email').val(),
    pwd: $('#id_password').val()
  });

  // Send login request to backend
  _app.post(_cp.api.action, _data, function (resp) {
    // If login failed, show message
    if (!resp.success) {
      return _app.show(resp.message);
    }

    const user_info = resp.data;
	_app.log(user_info)
	//_cp.gotoApp(user_info);
	gotoApp(user_info);
	
  });

  return false;
};

_cp.init();