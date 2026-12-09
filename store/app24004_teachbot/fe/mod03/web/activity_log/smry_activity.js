_cp = _app.curr_page

_cp.init = function(){
	_cp.views.page = './fe/app/24004/mod03/web/activity_log/smry_activity.htm';
	_cp.api.list = '/be/app/24004/smry_act/';
	_filter = ''; txt = ''	
	
	_cp.render_page(_cp.views.page,'');
	
	// _filter = '?org_partner_id=' + _app.curr_ses.user.org_id
	if (_app.curr_ses.app.staff?.role_id == 'STAFF'){
		_filter = '?org_partner_id=' + _app.curr_ses.user.org_id
		if (_app.curr_ses.app.member?.org_id){
			txt = "Summary of Activity for your School"
			_filter += '&org_id=' + _app.curr_ses.app.member.org_id
		}
		else if (_app.curr_ses.app.staff.hub_id){
			txt = "Summary of Activity for your HUB"
			_filter += '&hub_id=' + _app.curr_ses.app.staff.hub_id
		}
		else if (_app.curr_ses.app.staff.district_id){
			txt = "Summary of Activity for your District"
			_filter += '&district_id=' + _app.curr_ses.app.staff.district_id
		}
		else if (_app.curr_ses.app.staff.circle_id){
			txt = "Summary Activity"
			_filter += '&circle_id=' + _app.curr_ses.app.staff.circle_id
		}
		else{
			txt = "Summary Activity"
		}

	}else{
		_filter = '?org_id=' + _app.curr_ses.app.member.org_id
		txt = "Summary of Activity for you"
		_filter += '&user_id=' + _app.curr_ses.user.id
	}
	_app.log('_filter....')
	_app.log(_filter)
	_app.get(_cp.api.list + _filter, function( data ) {
		_app.log(data)
		_cp.render_page(_cp.views.page,data);
		document.getElementById("lbl").textContent = txt;		
	});
}

_cp.init();
