_cp = _app.curr_page;
_cp.init = function() {
    _cp.views.page = './fe/app/00/mod01/user/user_lst.htm';
	_cp.api.list = '/be/app/00/api/mod01/user/';
    
    _cp.render_page(_cp.views.page, '');
	
	/*
	if (_cp.params == 'PORTAL'){
		_cp.on.filter_list();
		$("#org_filter").hide();		
	}
	else{
		_filter = '?partner=' + _app.curr_ses.user.org_id
		
		_app.get('/be/app/00/api/mod01/org/' + _filter, function(org_data){
			_cp.data.orgs = org_data.orgs
			org_filter.init(_cp.data.orgs,'Select a Community...','_id','org_name',"")
			_cp.on.filter_list();		
		});
		
	}
	*/
	
	_app.get('/be/app/00/api/mod01/org/', function(org_data){
		_cp.data.orgs = org_data.orgs
		org_filter.init(_cp.data.orgs,'All Centers','_id','org_name',"")
		_cp.on.filter_list();		
	});
		
};

_cp.on.filter_list = function(){
	/*
	if (_cp.params == 'PORTAL') {
		_filter = '?mode=MY'
		_filter += '&org=' + _app.curr_ses.user['org_id']
	}
	else {
		_filter = '?org=' + $('#sel_org_filter').val()
		_filter += '&partner=' + _app.curr_ses.user['org_id']
	}
	*/

	_filter = '?org=' + $('#sel_org_filter').val()
	_filter += '&role=' + $('#sel_role_filter').val()

	_app.get(_cp.api.list + _filter, function( data ) {	
		_app.log(data);		
		_cp.render_view(_cp.views.tableView,data, 'x-users');
		//_cp.table = _cp.display_table('#tbl_users');						
		
		_cp.table = new DataTable($('#tbl_users'),{
			pageLength: 9,
			layout : {topStart:null, topEnd:null},
			responsive: true,
			columnDefs: [
				{ responsivePriority: 1, targets: -1 }, // last column
				{ responsivePriority: 2, targets: -2 }  // second last column
			]
		});
		
		_app.bind_event('#btnNew', 'click', _cp.on.New);
		_app.bind_event('#role_filter','changed',_cp.on.filter_list);
		_app.bind_event('#searchusers','keyup',_cp.on.Search);
		_app.bind_event('#org_filter','changed',_cp.on.filter_list);

	});	
}

// New
_cp.on.New = function() {
    _app.nav_page('space.user_dtl');
    return false;
};
_cp.on.Edit = function(id){
	_app.nav_page('space.user_dtl',id)
	return false;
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
  <div class="table-responsive mt-4">
    <table class="table table-sm table-striped border w-100" id="tbl_users">
      <thead>
        <tr>
          <th class="py-2 px-3">Name</th>
          <th class="py-2 px-3">Center</th>
          <th class="py-2 px-3">Role</th>
          <th class="py-2 px-3">EMail</th>
          <th class="py-2 px-3">Phone</th>
          <th class="py-2 px-3">Circle</th>
          <th class="py-2 px-3">District</th>
          <th class="py-2 px-3 text-center" style="width: 130px;">Actions</th>
        </tr>
      </thead>
      <tbody>
        {% for item in users %}
        <tr>
          <td class="py-2 px-3">{{item.display_name}}</td>
          <td class="py-2 px-3">{{item.org_name}}</td>
          <td class="py-2 px-3">{{item.role_name}}</td>
          <td class="py-2 px-3">{{item.email}}</td>
          <td class="py-2 px-3">{{item.phone}}</td>
          <td class="py-2 px-3">{{item.circle_name}}</td>
          <td class="py-2 px-3">{{item.district_name}}</td>
          <td class="py-2 px-3">
            <div class="d-flex justify-content-center gap-4">
              <button type="button" class="btn btn-sm btn-primary" title="Edit"
                style="width: 60px; height: 30px; display: flex; justify-content: center; align-items: center;"
                onclick='_cp.on.Edit("{{item._id}}");'>
                <i class="bi bi-pencil-square"></i>
              </button>
              <button type="button" class="btn btn-sm btn-danger" title="Delete"
                style="width: 60px; height: 30px; display: flex; justify-content: center; align-items: center;"
                onclick='_cp.on.Delete("{{item._id}}");'>
                <i class="bi bi-trash"></i>
              </button>
            </div>
          </td>
        </tr>
        {% endfor %}
      </tbody>
    </table>
  </div>
`;



_cp.init();





