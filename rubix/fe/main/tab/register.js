_cp = _app.curr_page
_app.curr_ses={"user":{}}
reg_info = {}

_cp.init = function(){
	_cp.views.page = '.fe/app/25015/main/web/register.htm';	
	_cp.api.item = '/be/rubix/login/tab/'; 
	
	

	//Render the page.
	_cp.render_page(_cp.views.page,'');	
	//Bind events for login. 
	_app.bind_event('#register','click',_cp.on.Register);
	_app.bind_event('#keyid','keydown',_cp.on.KeyDown);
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
		$('#ent_id').text(reg_info.partner_name + ' > ' + reg_info.org_name);		
	}
	$('#key_id').val('')
	
	return false;
}

_cp.on.Register = function(){
	
    _data = {'key_id': $('#keyid').val()};  // You're sending a key

	_data=JSON.stringify(_data);
	_app.log('login_data........');
	_app.log(_data);
	_app.post(_cp.api.item,_data , function(response){
		_app.curr_ses.user=response.data;
		_app.log('response.....')
		_app.log(response.data)
		_cp.on.Reg_entity(response);
	});
	return false;
}


_cp.on.Reg_entity = function(resp){
	if (resp.success === false){
		_app.show(resp.message);
	}
	else {	
        _app.log(resp)	
		if(resp.message === 'ORG'){
			reg_info = {'reg_type':'ORG','org_id':resp.data._id, 'org_name':resp.data.org_name,'partner_id':resp.data.partner_id, 'partner_name':resp.data.partner_name,'app_id':resp.data.app_id,'app_name':resp.data.app_name}
			localStorage.setItem('reg_info', JSON.stringify(reg_info));
			alert('registered ORG : ' + resp.data.org_name);
			// _cp.on.Init_reg();					
		}
		_app.nav_page('tab.site')
	}
    return false;	
}


// _cp.on.Init_reg()
_cp.init();