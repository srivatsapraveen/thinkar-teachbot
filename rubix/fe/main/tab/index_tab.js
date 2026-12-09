const _app = new RubixCore();
// _app.msg('hii tab')
_app.init();
_app.debug = true;
_app.curr_ses = JSON.parse(sessionStorage.getItem('session_info'));
// _app.curr_ses.ten.org = '001'

_app.load_page('tab.register','');
history.replaceState({}, null, "/neev/tab/");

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

