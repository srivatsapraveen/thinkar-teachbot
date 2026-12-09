const _app = new RubixCore();
_app.init();
_app.debug = true;
_app.curr_ses = JSON.parse(sessionStorage.getItem('session_info'));
// _app.curr_ses.ten.org = '001'

_app.load_page('tab.register','');
