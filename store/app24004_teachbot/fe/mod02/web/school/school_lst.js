_cp = _app.curr_page

_cp.init = function(){
	_app.curr_ses.app["member"] = {}
	
	//Define the page URL and the base API
	_cp.views.page = './fe/app/24004/mod02/web/school/school_lst.htm';
	_cp.api.list = '/be/app/24004/api/mod02/school/';

	_cp.render_page(_cp.views.page,'');	
	_cp.on.load();
	
	_app.bind_event('#btnAdd','click',_cp.on.Add);
	_app.bind_event('#txtSearch','keyup',_cp.on.Search);
	_app.bind_event('#sel_filter_circle','change',_cp.on.filter_district);
	_app.bind_event('#sel_filter_district','change',_cp.on.filter_hub);
	_app.bind_event('#sel_filter_hub','change',_cp.on.filter_list);
	
}

_cp.on.filter_list = function(){
	var circle=$('#sel_filter_circle').val()
	var district=$('#sel_filter_district').val()
	var hub=$('#sel_filter_hub').val()

	_filter = '?partner=' + _app.curr_ses.app.staff.org_id
	_filter += '&circle=' + circle
	_filter += '&district=' + district
	_filter += '&hub=' + hub
	
	_app.log(_filter);
    _app.get(_cp.api.list + _filter, function( data ) {	
		_app.log(data);
		_cp.render_view(_cp.views.tableView,data, 'x-schools');
		_cp.table = _cp.display_table('#tbl_schools');
	});
	
	
};

_cp.on.load = function(){
	_filter = '?partner=' + _app.curr_ses.user.members[0].org_id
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
	_app.nav_page('store.school_dtl')
	return false;
}

_cp.on.Edit = function(id){
	_app.nav_page('store.school_dtl',id)
	return false;
}

_cp.on.Manage = function(id,name,circle_id,circle_name,district_id,district_name,hub_id,hub_name){	

	_app.curr_ses.app["member"] = {
		"org_id": id,
		"org_name": name,
		"role_id": "MEMBER",
		"role_name": "Member",
		"app_role_id": "TEACHER",
		"app_role_name": "Teacher",
		"circle_id": circle_id,
		"circle_name": circle_name,
		"district_id": district_id,
		"district_name": district_name,
		"hub_id": hub_id,
		"hub_name": hub_name,
		"org_partner_id": _app.curr_ses.app.staff.org_id,
		"org_partner_name": _app.curr_ses.app.staff.org_name,
	}

	_app.nav_page('store.teach_book_lst')
	return false;
	
	//alert('gone');
	/*

	//Setting the selected school id, name, hub and circle here.
	//Need to reset these on init of the school list.
	_app.curr_ses.user.app04['school_id'] = id
	_app.curr_ses.user.app04['school_name'] = name
	_app.curr_ses.user.app04['circle_id'] = circle_id
	_app.curr_ses.user.app04['circle_name'] = circle_name
	_app.curr_ses.user.app04['hub_id'] = hub_id
	_app.curr_ses.user.app04['hub_name'] = hub_name
	_app.curr_ses.user.circle_id=circle_id
	_app.curr_ses.user.circle_name=circle_name
	_app.curr_ses.user.hub_id=hub_id
	_app.curr_ses.user.hub_name=hub_name
	_app.curr_ses.user.school_id=id
	_app.curr_ses.user.school_name=name
	_app.curr_ses.user.curr_role_id='Teacher'
	
	_app.get('/be/app/24004/api/mod00/circle/'+ circle_id, function(data) {
		_app.log('schoolcircle_id...')
		_app.log(data.librarys)
		const libraryIds = data.librarys.map(item => item.catalog_id);
		_app.log(libraryIds);
		_app.curr_ses.user.app04['catalogs']=libraryIds
		
		_app.log(data.languages)
		const langIds = data.languages.map(item => item.lang_id);
		_app.log(langIds);
		_app.curr_ses.user.app04['languages']=langIds
				
		_app.nav_page('store.teach_book_lst')		
	});
	return false;
	*/
}

_cp.on.Delete = function(id){
	_app.del(_cp.api.list + id, function(data){
		_cp.init();
	});

	return false;
}
_cp.on.Search = function(){
	_cp.table.search(this.value).draw();
	return false;
}

_cp.views.tableView = `
		<table class="table table-sm table-striped" id="tbl_schools">
		  <!-- <thead class="table-dark"> -->
		  <thead>
			<tr>
			  <th>School Name</th>
			  <th>Status</th>
			  <th>Circle</th>
			  <th>District</th>
			  <th>Hub</th>
			  <th>Pincode</th>
			  <th class="text-center">Actions</th>
			</tr>
		  </thead>
		  <tbody>
		  
		  {% for item in schools %}
			<tr>
			  <td class="col">{{item.school_name}}</td>
			  <td class="col">{{item.status_name}}</td>
			  <td class="col">{{item.circle_name}}</td>
			  <td class="col">{{item.district_name}}</td>
			  <td class="col">{{item.hub_name}}</td>
			  <td class="col">{{item.pincode}}</td>
			  <td class="text-center">
				<button type="button" class="btn btn-primary btn-sm float-end mx-2" 
					onclick='_cp.on.Manage("{{item._id}}","{{item.school_name}}","{{item.circle_id}}","{{item.circle_name}}","{{item.district_id}}","{{item.district_name}}","{{item.hub_id}}","{{item.hub_name}}");'><i class="bi bi-arrow-right-circle"></i> Go</button>			  	
			  {% if ses.user.role_id == 'STAFF' %}
				<button type="button" class="btn btn-danger btn-sm float-end mx-2" 
					onclick='_cp.on.Delete("{{item._id}}");'><i class="bi bi-trash"></i></button>
				<button type="button" class="btn btn-primary btn-sm float-end mx-2" 
					onclick='_cp.on.Edit("{{item._id}}");'><i class="bi bi-pencil-square"></i></button>
			  {% endif %}	
			  </td>
			</tr>
		  {% endfor %}
		  </tbody>
		</table>
`


_cp.init();
