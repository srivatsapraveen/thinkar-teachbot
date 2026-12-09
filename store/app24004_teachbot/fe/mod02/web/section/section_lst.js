_cp = _app.curr_page

_cp.init = function(){
	//Define the page URL and the base API
	_cp.views.page = './fe/app/24004/mod02/web/section/section_lst.htm';
	_cp.api.list = '/be/app/24004/api/mod02/section/';

	//Render the page.	
	_cp.render_page(_cp.views.page,'');
	_cp.on.filter_list();
			
	//Bind events for add and search. 
	//NOTE : Events for edit and delete are defined in their respective onclick events in the view.
	_app.bind_event('#btnAdd','click',_cp.on.Add);
	_app.bind_event('#txtSearch','keyup',_cp.on.Search);
	
}

_cp.on.filter_list = function(){	
   _filter = '?org=' + _app.curr_ses.user.org_id
	_app.log("filter",_filter);

    _app.get(_cp.api.list + _filter, function( data ) {	
		_app.log(data);
		_cp.render_view(_cp.views.tableView,data, 'x-sections');
		_cp.table = _cp.display_table('#tbl_sections');
	});	
};

//Add
_cp.on.Add = function(){
	_app.nav_page('store.section_dtl')
	return false;
}

//Edit
_cp.on.Edit = function(id){
	_app.nav_page('store.section_dtl',id)
	return false;
}

//Delete
_cp.on.Delete = function(id){
	_app.del(_cp.api.list + id, function(data){
		_cp.init();
	});
	return false;
}

//search
_cp.on.Search = function(){
	_cp.table.search(this.value).draw();
	return false;
}

//List page
_cp.views.tableView = `
		<table class="table table-sm table-striped" id="tbl_sections">
		  <!-- <thead class="table-dark"> -->
		  <thead>
			<tr>
			  <th>Grade</th>
			  <th>Section</th>
			  <th class="text-center">Actions</th>
			</tr>
		  </thead>
		  <tbody>
		  
		  {% for item in sections %}
			<tr>
			  <td class="col">{{item.grade_name}}</td>
			  <td class="col">{{item.section}}</td>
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
