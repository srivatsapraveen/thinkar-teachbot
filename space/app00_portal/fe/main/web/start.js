_cp = _app.curr_page;

_cp.init = function () {
	_cp.views.page = './fe/app/00/main/web/start.htm';

	// _data = {'programs':_app.curr_ses.user.programs}
	_data = {
		'programs': _app.curr_ses.user.programs,
		'member': _app.curr_ses.user.member
	}
	_cp.render_page(_cp.views.page, _data)
};

_cp.on.select_prog = function (cardElement) {
    const orgId = cardElement.getAttribute('data-org-id');
    const orgName = cardElement.getAttribute('data-org-name');
    const appId = cardElement.getAttribute('data-app-id');
	const orgPartnerId = cardElement.getAttribute('data-org-partner-id');
    const orgPartnerName = cardElement.getAttribute('data-org-partner-name');
    console.log("Selected Org ID:", orgId);
    console.log("Selected Org Name:", orgName);
	
	_app.curr_ses.user['org_id'] = orgId
	_app.curr_ses.user['org_name'] = orgName
	_app.curr_ses.user['org_partner_id'] = orgPartnerId
    _app.curr_ses.user['org_partner_name'] = orgPartnerName
	// _app.curr_ses.user['role_id'] = data.members[0].role_id
	// _app.curr_ses.user['role_name'] = data.members[0].role_name
		
    _cp.api.item = '/be/app/00/api/mod01/user/';
    
	_filter = '?org=' + orgId
	_filter += '&user_id=' + _app.curr_ses.user.id
	
	_app.get(_cp.api.item + _filter, function(item_data) {
		_app.log('item_data.............');			
		_app.log(JSON.stringify(item_data));			

		_app.curr_ses.user['role_id'] = item_data.users[0].role_id
		_app.curr_ses.user['role_name'] = item_data.users[0].role_name		

		_app.curr_ses.user['app_id'] = appId
		navtoApp();	
	});		
		
	
}
_cp.init();