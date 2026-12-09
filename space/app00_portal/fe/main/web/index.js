const _app = new RubixCore();
_app.init();
_app.load_lang('rubix','en');
_app.debug = true;

_app.isMobile = /Mobi|Android/i.test(navigator.userAgent);
_app.isMobileUI = (window.innerWidth <= 768);

(function() {
  // Load tenant config dynamically
  fetch('/fe/app/00/lib/data/tens/tenants.json?3')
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

    _app.curr_ses.ten.favicon = `/fe/app/00/lib/data/tens/${tenantConfig.res}/${tenantConfig.favicon}`;
    $("#favicon").attr("href", _app.curr_ses.ten.favicon);

	console.log(_app.curr_ses.ten.favicon);
	
    const pathConfig = tenantConfig.path[_path] || tenantConfig.path.default;
    _app.curr_ses.ten.title = pathConfig.title;
    _app.curr_ses.ten.circle = pathConfig.circle || 'any';
    document.title = pathConfig.title;

	console.log(pathConfig);
	
	if (tenantConfig.app === 'site'){
	  _url = '/fe/' + pathConfig.page + '/main/web/index.html' 
	  window.location = _url		
	}
	else{
		_page = "web." + pathConfig.page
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

		_app.load_page(_page, '');
		history.replaceState({}, null, _path);
	}	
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



// CALLED FROM INDEX.JS after SSO validation.
function gotoStart(j_userinfo){
	const _data = JSON.stringify({
		userid: j_userinfo['emailid'],
		pwd: j_userinfo['provider']
	});

	// Send login request to backend
	_app.post('/be/app/00/login/sso/', _data, function (resp) {
		// If login failed, show message
		console.log(">>>>>>>>>>>",resp);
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
	_app.curr_ses.user['id'] = data._id
	_app.curr_ses.user['user_name'] = data.display_name
	_app.curr_ses.user['display_name'] = data.display_name
	_app.curr_ses.user['lang'] = _app.curr_ses.user.lang || 'en'
	_app.curr_ses.user['email'] = data.email
	_app.curr_ses.user['phone'] = data.phone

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

		// Take the member for the ORG of the program. Else member can be > 1, but program can ONLY be 1.
		_app.curr_ses.user['circle_id'] = data.members[0].circle_id
		_app.curr_ses.user['circle_name'] = data.members[0].circle_name	
		_app.curr_ses.user['district_id'] = data.members[0].district_id
		_app.curr_ses.user['district_name'] = data.members[0].district_name
		_app.curr_ses.user['role_id'] = data.members[0].role_id
		_app.curr_ses.user['role_name'] = data.members[0].role_name	
		_app.curr_ses.user['org_partner_id'] = data.members[0].org_partner_id
		_app.curr_ses.user['org_partner_name'] = data.members[0].org_partner_name
		_app.curr_ses.user['hub_id'] = data.members[0].hub_id
		_app.curr_ses.user['hub_name'] = data.members[0].hub_name
		
		navtoApp();
	  } else {
		console.log('No PROGRAMS found. GOTO Spark Newsletter');
		_app.msg('No Programs for user.');
	}		
}

function navtoApp(){
  sessionStorage.setItem('session_info', JSON.stringify(_app.curr_ses));
  if (_app.curr_ses.user.app_id === 'neev100') _url = '/fe/app/00/main/web/main.htm' 
  else _url = '/fe/app/' + _app.curr_ses.user.app_id + '/main/web/index.htm' 
  window.location = _url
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
