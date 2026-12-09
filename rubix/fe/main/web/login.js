_cp = _app.curr_page;

_cp.init = function () {
  _cp.views.page = './fe/rubix/main/web/login.htm';
  _cp.api.action = '/be/rubix/login/web/';

  // Render the page
  _cp.render_page(_cp.views.page, '');

  // Bind events for login
  _app.bind_event('#btnLogin', 'click', _cp.on.Login);
  _app.bind_event('#id_email', 'keydown', _cp.on.KeyDown);
  _app.bind_event('#id_password', 'keydown', _cp.on.KeyDown);
  _app.bind_event('#login-google', 'click', _cp.on.GoogleLogin);
  _app.bind_event('#login-microsoft', 'click', _cp.on.MicrosoftLogin);

};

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
	//_cp.gotoApp(user_info);
	gotoApp(user_info);
	
  });

  return false;
};

_cp.on.getPrograms = function (token) {
	//tokens are base64 encoded for now.
	user_json = JSON.parse(atob(token));
	
	_app.curr_ses.user['id'] = user_json['userid']
	_app.curr_ses.user['user_name'] = user_json['username']
	_app.curr_ses.user['lang'] = _app.curr_ses.user.lang || 'en'
	
}

/*
_cp.gotoApp = function (data) {
	_app.curr_ses.user['id'] = data._id || 'NONE'
	_app.curr_ses.user['user_name'] = data.display_name
	_app.curr_ses.user['lang'] = _app.curr_ses.user.lang || 'en'

	_app.curr_ses.user.members = data.members
	_app.curr_ses.user.programs = data.programs
	
	_app.log(_app.curr_ses.user);
	
	_admins = data.members.filter(member => member.role_id === 'ADMIN')
	const adminCount = _admins.length;

	if (adminCount > 1) {
		console.log('More than one ADMIN member found.');
		_cp.render_view(_cp.views._selorgs,{'orgs':data.members},'auth_nav');
		return;
	  } else if (adminCount === 1) {
		console.log('Exactly one ADMIN member found.');
		_app.curr_ses.user['org_id'] = _admins[0]['org_id']
		_app.curr_ses.user['org_name'] = _admins[0]['org_name']
		_app.curr_ses.user['role_id'] = _admins[0]['role_id']
		_app.curr_ses.user['role_name'] = _admins[0]['role_name']
		
		_app.curr_ses.user['org_partner_id'] = _admins[0].org_partner_id
		_app.curr_ses.user['org_partner_name'] = _admins[0].org_partner_name
		
		_cp.navtoApp();	
	  } else {
		console.log('No ADMIN members found.');
		_programs = data.programs;
		const programCount = _programs.length;
		if (programCount > 1) {
			console.log('More than one PROGRAMS found.');
			_cp.render_view(_cp.views._selprogs,{'programs':data.programs},'auth_nav');
			return;
		  } else if (programCount === 1) {
			console.log('Exactly one PROGRAM found.');
			_app.log(_programs[0])
			_app.curr_ses.user['app_id'] = _programs[0]['app_id']
			_app.curr_ses.user['app_name'] = _programs[0]['app_name']
			_app.curr_ses.user['org_id'] = _programs[0]['org_id']
			_app.curr_ses.user['org_name'] = _programs[0]['org_name']
			_app.curr_ses.user['role_id'] = data.members[0].role_id
			_app.curr_ses.user['role_name'] = data.members[0].role_name
		
			// _app.curr_ses.user['role_id'] = 'STAFF'
			// _app.curr_ses.user['role_name'] = 'Staff'

			_app.curr_ses.user['org_partner_id'] = _programs[0].org_partner_id
			_app.curr_ses.user['org_partner_name'] = _programs[0].org_partner_name
			
			_cp.navtoApp();
		  } else {
			console.log('No PROGRAMS found. GOTO Spark Newsletter');
			_app.msg('No Programs for user.');
		}		
	}
};
*/

/*
  _app.curr_ses.user = {
    id: data._id,
    name: data.display_name,
    org_id: data.org_id,
    org_name: data.org_name,
    role_id: data.role_id,
    role_name: data.role_name,
    partner_id: data.partner_id,
    partner_name: data.partner_name,
    app_id: data.app_id,
    app_name: data.app_name,
  };
*/

_cp.navtoApp = function () {
  sessionStorage.setItem('session_info', JSON.stringify(_app.curr_ses));

  // Redirection based on app_id
  if (_app.curr_ses.user.app_id === 'app01') {
    window.location = '/fe/app/24001/main/web/index.htm';
  } else if (_app.curr_ses.user.app_id === 'app02') {
    window.location = '/fe/app/24002/main/web/index.htm';
  } else if (_app.curr_ses.user.app_id === 'app03') {
    window.location = '/fe/app/24003/main/web/index.htm';
  } else if (_app.curr_ses.user.app_id === 'app04') {
    window.location = '/fe/app/24004/main/web/index.htm?1';
  } else if (_app.curr_ses.user.app_id === 'app05') {
    window.location = '/fe/app/24005/main/web/index.htm';
  } else if (_app.curr_ses.user.app_id === 'app06') {
    window.location = '/fe/app/24006/main/web/index.htm';
  } else if (_app.curr_ses.user.app_id === 'app07') {
    window.location = '/fe/app/24007/main/web/index.htm';
  } else if (_app.curr_ses.user.app_id === 'app08') {
    window.location = '/fe/app/24008/main/web/index.htm';
  } else if (_app.curr_ses.user.app_id === 'app09') {
    window.location = '/fe/app/24009/main/web/index.htm';
  } else if (_app.curr_ses.user.app_id === 'app10') {
    window.location = '/fe/app/24010/main/web/index.htm';
  } else if (_app.curr_ses.user.app_id === 'app11') {
    window.location = '/fe/app/25011/main/web/index.htm';
  } else if (_app.curr_ses.user.app_id === 'app12') {
    window.location = '/fe/app/25012/main/web/index.htm';
  } else if (_app.curr_ses.user.app_id === 'app13') {
    window.location = '/fe/app/25013/main/web/index.htm';
  } else if (_app.curr_ses.user.app_id === 'app14') {
    window.location = '/fe/app/25014/main/web/index.htm';
  } else if (_app.curr_ses.user.app_id === 'app15') {
    window.location = '/fe/app/25015/main/web/index.htm';
  }else if (_app.curr_ses.user.app_id === 'Sikhsa') {
    window.location = '/fe/shiksha/main/web/index.htm';
  } else {
    window.location = '/fe/neev/main/web/index.htm';
  }	
}

_cp.on.select_org = function (cardElement) {
    const orgId = cardElement.getAttribute('data-org-id');
    const orgName = cardElement.getAttribute('data-org-name');
    console.log("Selected Org ID:", orgId);
    console.log("Selected Org Name:", orgName);

	_app.curr_ses.user['org_id'] = orgId
	_app.curr_ses.user['org_name'] = orgName		
	_app.curr_ses.user['role_id'] = data.members[0].role_id
	_app.curr_ses.user['role_name'] = data.members[0].role_name

	_app.curr_ses.user['app_id'] = 'NEEV'
	_cp.navtoApp();	
	
}

_cp.on.select_prog = function (cardElement) {
    const orgId = cardElement.getAttribute('data-org-id');
    const orgName = cardElement.getAttribute('data-org-name');
    const appId = cardElement.getAttribute('data-app-id');
    console.log("Selected Org ID:", orgId);
    console.log("Selected Org Name:", orgName);
	
	_app.curr_ses.user['org_id'] = orgId
	_app.curr_ses.user['org_name'] = orgName
	// _app.curr_ses.user['role_id'] = data.members[0].role_id
	// _app.curr_ses.user['role_name'] = data.members[0].role_name
		
	_app.curr_ses.user['role_id'] = 'STAFF'
	_app.curr_ses.user['role_name'] = 'Staff'		
	
	_app.curr_ses.user['app_id'] = appId
	_cp.navtoApp();	
}

_cp.views._selorgs = `
<div class="row ps-4" id="org_list">
<h3 class="mt-0">Select an Organization</h3>
<p class="mt-0">You are an administrator of more than one organization. Choose one to manage.</p>

{% for item in orgs %}
 <div class="col-lg-4 col-md-6 mb-4">
    <div class="card org-card h-100" 
         data-org-id="{{ item.org_id }}" 
         data-org-name="{{ item.org_name }}" 
         onclick="_cp.on.select_org(this)" 
         style="cursor: pointer; transition: box-shadow 0.3s;">
      <div class="card-body">
        <!-- Title row with org name and arrow -->
        <div class="d-flex justify-content-between align-items-center">
          <h5 class="card-title mb-0">{{ item.org_name }}</h5>
          <span class="fs-4 text-primary">&gt;</span>
        </div>
        <!-- Role info -->
        <p class="card-text text-muted mt-2">Role: {{ item.role_name }}</p>
      </div>
    </div>
  </div>
{% endfor %}
</div>
`

_cp.views._selprogs = `
<div class="row" id="prog_list">
<h3 class="mx-2 mt-0">Select a Program</h3>
<p class="mx-2 mt-0">You are part of multiple programs. Choose one to work with.</p>

{% for item in programs %}
  <div class="col-lg-4 col-md-6 mb-4">
    <div class="card program-card h-100" 
         data-prog-id="{{ item.prog_id }}" 
         data-prog-name="{{ item.prog_name }}" 
         data-org-id="{{ item.org_id }}" 
         data-org-name="{{ item.org_name }}" 
         data-app-id="{{ item.app_id }}" 
         onclick="_cp.on.select_prog(this)" 
         style="cursor: pointer; transition: box-shadow 0.3s;">
      <div class="card-body">
        <!-- Title row with program name and arrow -->
        <div class="d-flex justify-content-between align-items-center">
          <h5 class="card-title mb-0">{{ item.prog_name }}</h5>
          <span class="fs-4 text-primary">&gt;</span>
        </div>
        <!-- Org name and user role -->
        <p class="card-text text-muted mt-2">
          Org: {{ item.org_name }}<br>
          Application: {{ item.app_name }}
        </p>
      </div>
    </div>
  </div>
{% endfor %}

</div>
`

_cp.init();