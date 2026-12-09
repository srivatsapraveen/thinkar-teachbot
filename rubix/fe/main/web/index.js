const _app = new RubixCore();
_app.init();
_app.load_lang('rubix','en');
_app.debug = true;

(function() {
  // Load tenant config dynamically
  fetch('/fe/rubix/lib/data/tens/tenants.json?1')
  .then(response => response.json())
  .then(tenantConfigRaw => {
    const resolveAlias = (host, config) => {
      const value = config[host];
      return typeof value === 'string' && value.startsWith('@') ? config[value.slice(1)] : value;
    };

    let _host = location.hostname;
    const currentURL = new URL(window.location.href);
    const _path = currentURL.pathname;

    let tenantConfig = resolveAlias(_host, tenantConfigRaw) || tenantConfigRaw['localhost'];

    if (tenantConfig.debug) {
      const domParam = currentURL.searchParams.get('dom');
      if (domParam && tenantConfigRaw[domParam]) {
        _host = domParam;
        tenantConfig = resolveAlias(_host, tenantConfigRaw);
        _app.log('SWITCHING DOM TO : ' + _host);
      }
    }
	
    _app.curr_ses.ten.org = tenantConfig.org;
    _app.curr_ses.ten.app = tenantConfig.app;
    _app.curr_ses.ten.account_name = tenantConfig.account_name || '';
    _app.curr_ses.ten.res = tenantConfig.res;

    const faviconPath = `/fe/rubix/lib/data/tens/${tenantConfig.res}/${tenantConfig.favicon}`;
    $("#favicon").attr("href", faviconPath);

	console.log(faviconPath);
	
    const pathConfig = tenantConfig.path[_path] || tenantConfig.path.default;
    _app.curr_ses.ten.title = pathConfig.title;
    _app.curr_ses.ten.circle = pathConfig.circle || 'any';
    document.title = pathConfig.title;

	//_app.curr_ses.user['hash'] = window.location.hash.substring(1);
	const cleanHash = window.location.hash.substring(1);
	if (cleanHash) {
		const params = new URLSearchParams(cleanHash);
		const token = params.get('token');
		const authS = atob(token);       // Decode Base64 to string
		const authJ = JSON.parse(authS); // Parse string to JSON

		if (authJ['status'] === 'OK') {
			gotoStart(authJ);
		}
		else {
			//_app.show('INV_CREDS'); 
			alert(authJ['message']);
			_app.load_page('web.login', '');
		}
	}

    _app.load_page(pathConfig.page, '');
    history.replaceState({}, null, _path);
  })
  .catch(error => {
    console.error('Failed to load tenant config:', error);
  });
})();
//_cp = _app.load_page('web.login','')
//history.replaceState({}, null, "/neev/web/");


(function() {
  if('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw/web', {scope: '/fe/'})
               .then(function(registration) {
			   console.log('Service Worker registered with scope:', registration.scope);
               return registration;
      })
      .catch(function(err) {
        console.error('Unable to register service worker.', err);
      });
      navigator.serviceWorker.ready.then(function(registration) {
        console.log('Service Worker Ready');
      });
    });
  }
})();


(function() {
	//Update the UI
	
})();

function gotoStart(j_userinfo){
	const _data = JSON.stringify({
		userid: j_userinfo['emailid'],
		pwd: j_userinfo['provider']
	});

	// Send login request to backend
	_app.post('/be/rubix/login/sso/', _data, function (resp) {
		// If login failed, show message
		if (!resp.success) {
			_app.show('INV_CREDS'); 
			_app.load_page('web.login', '');
		}
		const user_info = resp.data;
		gotoApp(user_info);
	});

	return false;

	//_app.load_page('web.start', '');	
}

function gotoApp(data){
	_app.curr_ses.user['id'] = data._id || 'NONE'
	_app.curr_ses.user['user_name'] = data.display_name
	_app.curr_ses.user['lang'] = _app.curr_ses.user.lang || 'en'

	_app.curr_ses.user.members = data.members
	_app.curr_ses.user.programs = data.programs

	_programs = data.programs;
	const programCount = _programs.length;
	if (programCount > 1) {
		console.log('More than one PROGRAMS found.');
		//_app.msg('More than one PROGRAMS found.');
		_app.load_page('web.start', '');
		//_cp.render_view(_cp.views._selprogs,{'programs':data.programs},'auth_nav');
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
		
		navtoApp();
	  } else {
		console.log('No PROGRAMS found. GOTO Spark Newsletter');
		_app.msg('No Programs for user.');
	}		
}

function navtoApp(){
  sessionStorage.setItem('session_info', JSON.stringify(_app.curr_ses));
  if (_app.curr_ses.user.app_id === 'neev100') _url = '/fe/neev/main/web/index.htm' 
  else _url = '/fe/app/' + _app.curr_ses.user.app_id + '/main/web/index.htm' 
  window.location = _url

  /*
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
  }else if (_app.curr_ses.user.app_id === 'Sikhsa') {
    window.location = '/fe/shiksha/main/web/index.htm';
  } else {
    window.location = '/fe/neev/main/web/index.htm';
  }	
  */
}

function launch(pg,win){	
	if (win === 'web'){
		p = window.open(pg,'_self','fullscreen=yes');
		p.focus();
	}	
	if (win === 'mob'){
		p=window.open(pg,'ThinkarMob','popup=yes');
		p.focus();
		p.resizeTo(400,650);
		p.moveTo(500,40);		
	}
	if (win === 'tab'){		
		p = window.open(pg,'ThinkarTab','popup=yes,left=40,top=40,width=1280,height=820');
		p.focus();
	}
}

/*
href - the entire URL - i.e. window.location.href
protocol - the protocol of the URL
host - the hostname and port of the URL
hostname - the hostname of the URL
port - the port number the server uses for the URL
pathname - the path name of the URL
search - the query portion of the URL
hash - the anchor portion of the URL
origin - the window.location.protocol + '//' + window.location.host

https://reindeer-composed-multiply.ngrok-free.app/
*/
