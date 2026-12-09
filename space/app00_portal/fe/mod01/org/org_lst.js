_cp = _app.curr_page;

_cp.init = function(){
    _cp.views.page = './fe/app/00/mod01/org/org_lst.htm';    
	_cp.api.list = '/be/app/00/api/mod01/org/';
	
	_cp.render_page(_cp.views.page,'');	
	_cp.on.filter_list();

	_app.bind_event('#btnNew', 'click', _cp.on.New);
	_app.bind_event('#type_filter','changed',_cp.on.filter_list);
	_app.bind_event('#search-centers','keyup',_cp.on.Search);
}

_cp.on.filter_list = function(){

	//First filter by centers.
	//_cp._filter = '?qry_type=C';
	_cp._filter = '?qry_type=A';
	
	//Within that filter by the selected value.
	if ($('#sel_type_filter').val() !== ''){
		_cp._filter += '&org_type=' + $('#sel_type_filter').val()
	}

	_app.get(_cp.api.list + _cp._filter, function( data ) {	
		_cp.render_view(_cp.views.tableView,data, 'x-centers');
		_cp.table = _cp.display_table('#tbl_centers');						
	});	
}

_cp.on.New = function(){
	_app.nav_page('space.org_dtl')
	return false;
}
//search
_cp.on.Search = function(){
	_cp.table.search(this.value).draw();
	return false;
}

_cp.on.Edit = function(id){
	_app.nav_page('space.org_dtl',id)
	return false;
}

_cp.on.Delete = function(id){
	_app.del(_cp.api.list + id, function(data){
		_cp.init();
	});
	return false;
}

//////////////////////////////////// Define all the views for the page here  ////////////////////

// View template for rendering the table
_cp.views.tableView = `
  <div class="table-responsive mt-4">
    <table class="table table-sm table-striped border w-100" id="tbl_centers">
      <thead>
        <tr>
          <th class="py-2 px-3">Type</th>
          <th class="py-2 px-3">Name</th>
          <th class="py-2 px-3">Partner</th>
          <th class="py-2 px-3">Circle</th>
          <th class="py-2 px-3">District</th>
          <th class="py-2 px-3">Code</th>
          <th class="py-2 px-3 text-center" style="width: 130px;">Actions</th>
        </tr>
      </thead>
      <tbody>
        {% for item in orgs %}
        <tr>
          <td class="py-2 px-3">{{item.org_type_name}}</td>
          <td class="py-2 px-3">{{item.org_name}}</td>
          <td class="py-2 px-3">{{item.org_partner_name}}</td>
          <td class="py-2 px-3">{{item.org_circle_name}}</td>
          <td class="py-2 px-3">{{item.org_district_name}}</td>
          <td class="py-2 px-3">{{item.org_code}}</td>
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