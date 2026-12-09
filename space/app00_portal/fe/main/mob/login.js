_cp = _app.curr_page;
// _app.msg("MOB LOGIN")
_app.log('_app.curr_sesloginjspage.....')
_app.log(_app.curr_ses)

_cp.init = function() {
  _cp.views.page = './fe/app/00/main/mob/login.htm?1';
  _cp.api.action = '/be/app/00/login/mob/';
  //Render the page.
  _cp.render_page(_cp.views.page,'');  
  _cp.on.load();
  //Bind events for login. 
  _app.bind_event('#btnLogin','click',_cp.on.Login);
  _app.bind_event('#btnInstall','click',_cp.on.Install);
}

var deferredPrompt;

_cp.on.load = function (){
	window.addEventListener('beforeinstallprompt', (e) => {
	  const btnAdd = document.querySelector('#btnInstall');
	  console.log('beforeinstallprompt event fired');
	  e.preventDefault();
	  deferredPrompt = e;
	  btnAdd.style.visibility = 'visible';
	});

	window.addEventListener('appinstalled', (evt) => {
	  //app.logEvent('app', 'installed');
	  console.log('App Installed');
	});	

	// Hide the install button if already installed
	if (window.matchMedia('(display-mode: standalone)').matches) {
		//const installButton = document.getElementById('install-button');
		//installButton.style.display = 'none';
		
		const btnAdd = document.querySelector('#btnInstall');
		btnAdd.style.visibility = 'hidden';
	}
	
}

_cp.on.Install = function (){
  const btnAdd = document.querySelector('#btnInstall');
  btnAdd.style.visibility = 'hidden';
  deferredPrompt.prompt();
  deferredPrompt.userChoice
    .then((choiceResult) => {
	  console.log(choiceResult)
      if (choiceResult.outcome === 'accepted') {
        console.log('User accepted the A2HS prompt');
      } else {
        console.log('User dismissed the A2HS prompt');
      }
      deferredPrompt = null;
    });	
}
_cp.on.load_old = function () {
    
  // Listen for the beforeinstallprompt event
  window.addEventListener('beforeinstallprompt', (event) => {
    // Prevent the default installation prompt
    event.preventDefault();
    
    // Save the event for later use
    deferredPrompt = event;
    
    // Show the custom install button
    const installButton = document.getElementById('btnInstall');
    installButton.style.display = 'block';
    
  });
  
  // Hide the install button if already installed
  if (window.matchMedia('(display-mode: standalone)').matches) {
    const installButton = document.getElementById('install-button');
    installButton.style.display = 'none';
  }
}

_cp.on.Install_OLD = function(){
	// Show the default installation prompt
    const installButton = document.getElementById('btnInstall');
	deferredPrompt.prompt();

	// Wait for the user to respond to the prompt
	deferredPrompt.userChoice.then((choiceResult) => {
	console.log(choiceResult.outcome)
	if (choiceResult.outcome === 'accepted') {
	  console.log('User accepted the PWA installation');
	  // Hide the install button
	  installButton.style.display = 'none';
	} else {
	  console.log('User dismissed the PWA installation');
	}

	// Clear the deferred prompt
	deferredPrompt = null;
	});
}







_cp.on.Login = function () {
  // Get email and password from input fields
  const _data = JSON.stringify({
    userid: $('#yourUsername').val(),
    pwd: $('#yourPassword').val()
  });

  // Send login request to backend
  _app.post(_cp.api.action, _data, function (resp) {
    // If login failed, show message
    if (!resp.success) {
      return _app.show(resp.message);
    }
    
    const user_info = resp.data;

	gotoApp(user_info);
	
  });

  return false;
};


// _cp.on.Login = function(){
	
	// _data = {'userid': $('#yourUsername').val(),'pwd': $('#yourPassword').val()};
	// _data=JSON.stringify(_data);
	// _app.log('login_data........');
	// _app.log(_data);
	// _app.post(_cp.api.action,_data,function(resp){
		// if (resp.success == true){
			// _cp.gotoApp(resp.data);
		// }
		// else _app.show(resp.message);
	// });
	// return false;
// }




_cp.gotoApp = function (data) {
	_app.log("data..............")
	_app.log(data.members[0].role_name)
	_app.log("data.........................")
	_app.curr_ses.user['id'] = data._id || 'NONE'
	_app.curr_ses.user['user_name'] = data.display_name
	_app.curr_ses.user['lang'] = _app.curr_ses.user.lang || 'en'

	_app.curr_ses.user.members = data.members
	_app.curr_ses.user.programs = data.programs
	
	_app.log(_app.curr_ses.user);
	// _app.msg(_app.curr_ses.user.members.length);
	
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

			_app.curr_ses.user['org_partner_id'] = _programs[0].org_partner_id
			_app.curr_ses.user['org_partner_name'] = _programs[0].org_partner_name
			
			_cp.navtoApp();
		  } else {
			console.log('No PROGRAMS found. GOTO Spark Newsletter');
			_app.msg('No Programs for user.');
		}		
	}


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
};

_cp.navtoApp = function () {
  sessionStorage.setItem('session_info', JSON.stringify(_app.curr_ses));

  // alert(_app.curr_ses.user.app_id)
  // Redirection based on app_id
  if (_app.curr_ses.user.app_id === 'app01') {
    window.location = '/fe/app/24001/main/web/index.htm';
  } else if (_app.curr_ses.user.app_id === 'app02') {
    window.location = '/fe/app/24002/main/web/index.htm';
  } else if (_app.curr_ses.user.app_id === 'app03') {
    window.location = '/fe/app/24003/main/web/index.htm';
  } else if (_app.curr_ses.user.app_id === 'app04') {
    window.location = '/fe/app/24004/main/mob/index.htm';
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
    window.location = '/fe/app/25012/main/mob/index.htm';
  } else if (_app.curr_ses.user.app_id === 'app13') {
    window.location = '/fe/app/25013/main/web/index.htm';
  } else if (_app.curr_ses.user.app_id === 'Sikhsa') {
    window.location = '/fe/shiksha/main/web/index.htm';
  } else {
    window.location = '/fe/neev/main/web/index.htm';
  }	
}


// _cp.gotoApp = function(data){
	// _app.curr_ses.user={}
	// _app.log(data);
		// _app.curr_ses.user.id=data._id
		// _app.curr_ses.user.name=data.display_name
		
		// _app.curr_ses.user.cat_id=data.cat_id
		// _app.curr_ses.user.cat_name=data.cat_name


		// _app.curr_ses.user.role_id=data.role_id
		// _app.curr_ses.user.role_name=data.role_name

		// _app.curr_ses.user.org_id=data.org_id
		// _app.curr_ses.user.org_name=data.org_name
		
		// _app.curr_ses.user.program_id=data.program_id
		// _app.curr_ses.user.program_name=data.program_name

		// _app.curr_ses.user.partner_id=data.partner_id
		// _app.curr_ses.user.partner_name=data.partner_name

		// _app.curr_ses.user.app_id=data.app_id
		// _app.curr_ses.user.app_name=data.app_name

		// sessionStorage.setItem('session_info', JSON.stringify(_app.curr_ses));
		
		// if (data.app_id === 'app03'){
			// window.location = '/fe/app/24003/main/mob/index.htm';
			
	// }
	
		// if (data.app_id === 'app12') {
		// window.location = '/fe/app/25012/main/mob/index.htm';
	// }
		// if (data.app_id === 'app11') {
		// window.location = '/fe/app/25011/main/mob/index.htm';
	// }
    
	// if (data.app_id === 'app13') {
		// window.location = '/fe/app/25013/main/mob/index.htm';
	// }
	

// }
_cp.init();
