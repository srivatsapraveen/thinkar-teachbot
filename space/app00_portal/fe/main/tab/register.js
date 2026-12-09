_cp = _app.curr_page
_app.curr_ses={"user":{}}
reg_info = {}

_cp.init = function(){
	_cp.views.page = './fe/app/00/main/tab/register.htm';
	_cp.api.item = '/be/app/00/login/regkey/';
	
	//Render the page.
	_cp.render_page(_cp.views.page,'');	
	//Bind events for login. 
	_app.bind_event('#register','click',_cp.on.Register);
	_app.bind_event('#key_id','keydown',_cp.on.KeyDown);
}

_cp.on.KeyDown = function(e){
	if (e.key === "Enter") {
			_cp.on.Register();	
			return false;
	}	
}
_cp.on.Init_reg = function(){
	reg_info = JSON.parse(localStorage.getItem('reg_info'));
	_app.curr_ses.user=reg_info;
	
	if (reg_info.reg_type === 'ORG'){
		$('#ent_id').text(reg_info.org_partner_name + ' > ' + reg_info.org_name);		
	}
	$('#key_id').val('')
	
	return false;
}

_cp.on.Register = function(){
	_data = {'key_id': $('#key_id').val()};
	_data=JSON.stringify(_data);
	_app.log(_data);	
		
	_app.post(_cp.api.item,_data , function(response){
		_app.curr_ses.user=response.data;
		_app.log('response.....')
		_app.log(response.data)
		_cp.on.Reg_entity(response);

							
	});
	return false;
}

_cp.on.Reg_entity = function(resp) {
    if (resp.success === false) {
        _app.show(resp.message);
    } else {
        _app.log(resp);

        if (resp.message === "ORG") {

			if (!_app.curr_ses.app) {
				_app.curr_ses.app = {};
			}

			_app.curr_ses.app.reg = {
				// "reg_type": "ORG",
				"org_id": _app.curr_ses.user._id,
				"org_name": _app.curr_ses.user.org_name,
				"org_type_id": _app.curr_ses.user.org_type_id,
				"org_type_name": _app.curr_ses.user.org_type_name,
				"org_code": _app.curr_ses.user.org_code,
				"org_partner_id": _app.curr_ses.user.org_partner_id,
				"org_partner_name": _app.curr_ses.user.org_partner_name,
				"prog_id": _app.curr_ses.user.prog_id,
				"prog_name": _app.curr_ses.user.prog_name,
				"circle_id": _app.curr_ses.user.org_circle_id,
				"circle_name": _app.curr_ses.user.org_circle_name,
				"district_id": _app.curr_ses.user.org_district_id,
				"district_name": _app.curr_ses.user.org_district_name,
				"hub_id": "",
				"hub_name": ""
			};

			console.log(_app.curr_ses.app.reg);
		}

        _app.nav_page("tab.site");
    }

    return false;
};


// _cp.on.Init_reg()
_cp.init();