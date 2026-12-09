_cp = _app.curr_page

_cp.init = function(){
	_cp.views.page = './fe/app/24004/mod00/user/user_lst.htm';	
	_cp.api.list = '/be/app/24004/api/mod00/user/';
	
	_cp.render_page(_cp.views.page,'');	
	
	_cp.on.load();
	
	_app.bind_event('#btnAdd','click',_cp.on.Add);
	_app.bind_event('#searchusers','keyup',_cp.on.Search);	
	_app.bind_event('#sel_filter_circle','change',_cp.on.filter_district);
	_app.bind_event('#sel_filter_district','change',_cp.on.filter_hub);
	_app.bind_event('#sel_filter_hub','change',_cp.on.filter_list);
}

//////////////////////////////////// Define all the custom events  ////////////////////
_cp.on.filter_list = function(){
	_filter = '?org=' + _app.curr_ses.app.staff.org_id;
	_filter += '&circle=' + $('#sel_filter_circle').val()
	_filter += '&district=' + $('#sel_filter_district').val()
	_filter += '&hub=' + $('#sel_filter_hub').val()
	
	_app.get(_cp.api.list + _filter, function( data ) {	
		_app.log(data);	
		_cp.render_view(_cp.views.tableView,data, 'x-users');
		_cp.table = _cp.display_table('#tbl_users');						
	
	});	
}

_cp.on.load = function(){
	_filter = '?partner=' + _app.curr_ses.user['org_id']
	_app.get('/be/app/24004/api/mod00/circle/' + _filter, function(data){
		_cp.data.circles = data.circles
		if (!_app.curr_ses.app.staff.circle_id){
			filter_circle.init(_cp.data.circles,'All Circles','circle_id','circle_name','')
		}else{
			$('#sel_filter_circle').prop('disabled', true);
			filter_circle.init(_cp.data.circles,'All Circles','circle_id','circle_name',_app.curr_ses.app.staff.circle_id);
		}
		_app.get('/be/app/24004/api/mod00/hub/' + _filter, function (hub_data) {
			_cp.data.hubs = hub_data.hubs;
			_cp.on.filter_district();
		});
	});
	
	return false;
}

_cp.on.filter_district = function () {
	_sel_circle = $('#sel_filter_circle').val()
	
	_districts = [ ...new Map( _cp.data.hubs 
		.filter(hub => hub.circle_id === _sel_circle) 
		.map(hub => [hub.district_id, { district_id: hub.district_id, district_name: hub.district_name }]) ).values() ];
	_app.log('districts.....')
	_app.log(_districts)
	
	if (!_app.curr_ses.app.staff.district_id){
		filter_district.init(_districts, 'All Districts', 'district_id', 'district_name', ':auto');
	}else{
		$('#sel_filter_district').prop('disabled', true);
		filter_district.init(_districts,'All Districts','district_id','district_name',_app.curr_ses.app.staff.district_id);
	}

	if ($('#sel_filter_district').val() === null) filter_district.set('')
	_cp.on.filter_hub();
}

_cp.on.filter_hub = function () {
	_sel_circle = $('#sel_filter_circle').val()
	_sel_district = $('#sel_filter_district').val()

	_hubs = [ ...new Map( _cp.data.hubs 
		.filter(hub => hub.circle_id === _sel_circle && hub.district_id === _sel_district) 
		.map(hub => [hub._id, { _id: hub._id, hub_name: hub.hub_name }]) ).values() ];
	
	if (!_app.curr_ses.app.staff.hub_id){
		filter_hub.init(_hubs, 'All Hubs', '_id', 'hub_name', ':auto');
	}else{
		$('#sel_filter_hub').prop('disabled', true);
		filter_hub.init(_hubs, 'All Hubs', '_id', 'hub_name', _app.curr_ses.app.staff.hub_id);
	}

	if ($('#sel_filter_hub').val() === null) filter_hub.set('')

	_cp.on.filter_list();
};



_cp.on.Add = function(){
	_app.nav_page('store.user_dtl')
	return false;
}
//search
_cp.on.Search = function(){
	_cp.table.search(this.value).draw();
	return false;
}

_cp.on.Edit = function(id){
	_app.nav_page('store.user_dtl',id)
	return false;
}

_cp.on.Delete = function(id){
	_app.del(_cp.api.list + id, function(data){
		_cp.init();
	});
	return false;
}

//////////////////////////////////// Define all the views for the page here  ////////////////////

_cp.views.tableView = `
		<table class="table table-sm table-striped" id="tbl_users">
		  <!-- <thead class="table-dark"> -->
		  <thead>
			<tr>
			  <th>Name</th>
			  <th>Role</th>
			  <th>Circle</th>
			  <th>Hub</th>
			  <th>E-mail</th>
			  <th>Phone</th>
			  <th class="text-center">Actions</th>
			</tr>
		  </thead>
		  <tbody>
		  {% for item in users %}
			<tr>
			 <td class="col">{{item.display_name}}</td>
			 <td class="col">{{item.app_role_name}}</td>
			 <td class="col">{{item.circle_name | default("All", true)}}</td>
			 <td class="col">{{item.hub_name | default("All", true)}}</td>
			 <td class="col">{{item.email}}</td>
			 <td class="col">{{item.phone}}</td>
			  <td class="text-center">
				<button type="button" class="btn btn-danger btn-sm float-end mx-2" 
				onclick='_cp.on.Delete("{{item._id}}");'><i class="bi bi-trash"></i> Delete</button>
				<button type="button" class="btn btn-primary btn-sm float-end mx-2" 
				onclick='_cp.on.Edit("{{item._id}}");'><i class="bi bi-pencil-square"></i> Edit</button>
			</td>
			</tr>
		  {% endfor %}
		  </tbody>
		</table>	
	`

_cp.init();
