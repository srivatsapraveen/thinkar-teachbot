const _app = new RubixCore();
_app.init();
_app.load_lang('app/00','en');
_app.debug = true;
_app.curr_ses = JSON.parse(sessionStorage.getItem('session_info'));


function init(){	

	// Get the full query string (without the "?")
	var queryString = window.location.search.substring(1);

	// Search for the specific key (e.g., "pg")
	var params = new URLSearchParams(queryString);
	var pgValue = params.get("pg");

	console.log(pgValue); // This will log "xyz" if ?pg=xyz is in the URL

	
	$('#header').load('/fe/app/00/main/base/header.htm', function(response, status, xhr) {
		index_setup();
		$('#user_name').text(_app.curr_ses.user.user_name);
	});
	
	$('#sidebar').load('/fe/app/00/main/base/sidebar.htm?1', function(response, status, xhr) {
		$('#org_name').text(_app.curr_ses.user.org_name);
	});
	
	$('#footer').load('/fe/app/00/main/base/footer.htm')
	_app.load_page("space.program_lst","MY");
	
	// if (pgValue === 'pgm') $('#main').load('/fe/neev/mod01/program/program_list.htm')
	// else if (pgValue === 'mem') $('#main').load('/fe/neev/mod01/member/mem_list.htm?1')
	// else $('#main').load('/fe/neev/mod01/apps/app_list.htm')

	//$('#x-top-bar').load('/fe/top_bar.htm')
	//$('#x-menu-bar').load('/fe/menu_bar.htm')
	//history.replaceState({}, null, "/app/00");
}
function gotoPortal(){
	//alert(_app.curr_ses.user.programs.length);
	console.log(_app.curr_ses.user['hash']);
	//alert('Nav to Portal here');
}

init();

