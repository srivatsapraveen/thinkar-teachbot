_cp = _app.curr_page;

_cp.init = function () {
	_cp.views.page = './fe/rubix/main/web/start.htm';

	_data = {'programs':_app.curr_ses.user.programs}
	_cp.render_page(_cp.views.page, _data)
};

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
	navtoApp();	
}
_cp.init();