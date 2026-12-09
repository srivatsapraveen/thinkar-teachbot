const _app = new RubixCore();
_app.init();
_app.debug = true;
_app.curr_ses = JSON.parse(sessionStorage.getItem('session_info'));

_cp = _app.load_page('mob.request_lst','')

history.replaceState({}, null, "/neev/mob/");

 