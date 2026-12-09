_cp = _app.curr_page

_cp.init = function(){
	_cp.views.page = './fe/app/24004/mod00/library/library_lst.htm';	
	_cp.api.list = '/be/app/24004/api/mod00/library/'

	_cp.render_page(_cp.views.page,'');	
	_cp.on.Load_circleCat();  // initial load with default filter

	_app.bind_event('#btnAdd','click',_cp.on.Add);
	_app.bind_event('#searchlibrarys','keyup',_cp.on.Search);
	_app.bind_event('#sel_catalog','change', _cp.on.filter_list);  
}

_cp.on.filter_list = function () {

    _filter = '?partner_id=' + _app.curr_ses.user.members[0].org_id;
    _filter += '&lib=' + $('#sel_catalog').val();    

    _app.get(_cp.api.list + _filter, function (data) {
		_app.log(data.libraries);
		
		if (_cp.catalogIds && _cp.catalogIds.length > 0 && data.libraries) {
			data.libraries = data.libraries.filter(item =>
            _cp.catalogIds.includes(item._id)
        )}
		
        data.curr_org_id = _app.curr_ses.user.members[0].org_id;
        _cp.render_view(_cp.views.tableView, data, 'x-librarys');
        _cp.table = _cp.display_table('#tbl_librarys');
    });

};

_cp.on.Load_circleCat = function(){
	_filter = '?partner_id=' + _app.curr_ses.user.members[0].org_id;
	_filter += '&circle_id=' + _app.curr_ses.app.staff.circle_id;
	if (_app.curr_ses.app.staff.circle_id) {
			_app.get('/be/app/24004/api/mod00/circle/info/' + _filter, function (data) {
				_cp.catalogIds = data.librarys.map(item => item.catalog_id);
				_app.log(_cp.catalogIds);
				_cp.on.filter_list();
			});
	}else{
		_cp.on.filter_list();
	}
}


_cp.on.Add = function(){
	_app.nav_page('store.library_dtl')
	return false;
}
//search
_cp.on.Search = function(){
	_cp.table.search(this.value).draw();
	return false;
}

_cp.on.Edit = function(id){
	_app.nav_page('store.library_dtl',id)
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
		<table class="table table-sm table-striped" id="tbl_librarys">
		  <!-- <thead class="table-dark"> -->
		  <thead>
			<tr>
			  <th>Catalog Name</th>
			  <th>Access </th>
			  <th>Language</th>
			  <th>Catalog Key</th>
			  <th>Owner</th>
			  {% if not ses.app.staff.circle_id %}
			  <th class="text-center">Actions</th>
			  {% endif %}
			</tr>
		  </thead>
		  <tbody>
		  {% for item in libraries %}
			<tr>
			 <td class="col">{{item.catalog_name}}</td>
			 <td class="col">{{item.access_name}}</td>
			 <td class="col">{{item.language_name}}</td>
			 <td class="col">{{item.catalog_key}}</td>
			 <td class="col">{{item.partner_name}}</td>
			 {% if not ses.app.staff.circle_id %}
			 <td class="text-center">
				  {% if item.partner_id == curr_org_id %}
					<button type="button" class="btn btn-danger btn-sm float-end mx-2" 
					onclick='_cp.on.Delete("{{item._id}}");'><i class="bi bi-trash"></i> Delete</button>
					<button type="button" class="btn btn-primary btn-sm float-end mx-2" 
					onclick='_cp.on.Edit("{{item._id}}");'><i class="bi bi-pencil-square"></i> Edit</button>
				  {% else %}
					<span class="text-muted">-</span>
				  {% endif %}
			 </td>
			 {% endif %}
			</tr>
		  {% endfor %}
		  </tbody>
		</table>	
	`
//////////////////////////////////// Call Current Page Init  ////////////////////

_cp.init();
