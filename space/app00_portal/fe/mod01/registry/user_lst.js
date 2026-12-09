_cp = _app.curr_page;
_cp.init = function() {
    _cp.views.page = './fe/app/00/mod01/registry/user_lst.htm';
	_cp.api.list = '/be/app/00/api/mod01/user/account/';
    
    _cp.render_page(_cp.views.page, '');
	
	_cp.on.filter_list();
	
	_app.bind_event('#searchusers','keyup',_cp.on.Search);
	
};

_cp.on.filter_list = function(){
	_app.get(_cp.api.list, function( data ) {	
		_app.log(data);		
		_cp.render_view(_cp.views.tableView,data, 'x-users');
		_cp.table = _cp.display_table('#tbl_users');						
		
	});	
}

_cp.on.Edit = function(id){
	_app.nav_page('space.reg_user_dtl',{'mode':_cp.params,'id':id})
	return false;
}
_cp.on.Search = function(){
	_cp.table.search(this.value).draw();
	return false;
}

_cp.on.Delete = function(id){
	_app.del(_cp.api.list + id, function(data){
		_cp.init();
	});
	return false;
}

_cp.views.tableView = `
  <div class="table-responsive mt-4">
    <table class="table table-sm table-striped border w-100" id="tbl_users">
      <thead>
        <tr>
          <th class="py-2 px-3">Name</th>
          <th class="py-2 px-3">EMail</th>
          <th class="py-2 px-3">Phone</th>
          <th class="py-2 px-3 text-center" style="width: 130px;">Actions</th>
        </tr>
      </thead>
      <tbody>
        {% for item in user_accounts %}
        <tr>
          <td class="py-2 px-3">{{item.display_name}}</td>
          <td class="py-2 px-3">{{item.email}}</td>
          <td class="py-2 px-3">{{item.phone}}</td>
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





