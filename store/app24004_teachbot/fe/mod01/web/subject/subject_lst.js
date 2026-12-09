_cp = _app.curr_page

_cp.init = function(){
	//Define the page URL and the base API
	_cp.views.page = './fe/app/24004/mod01/web/subject/subject_lst.htm';
	_cp.api.list = '/be/app/24004/api/mod01/subject/';

	//Render the page.
	_cp.render_page(_cp.views.page,'');	
	
	//Call the filter to get the data.
	_cp.on.filter_list();	

	//Bind events for add and search. 
	//NOTE : Events for edit and delete are defined in their respective onclick events in the view.
	_app.bind_event('#btnAdd','click',_cp.on.Add);
	_app.bind_event('#txtSearch','keyup',_cp.on.Search);
	_app.bind_event('#grade', 'change', _cp.on.filter_list);
	_app.bind_event('#school', 'change', _cp.on.filter_list);
}

_cp.on.filter_list = function(){
    _filter = ''
    _app.get(_cp.api.list + _filter, function( data ) {	
		_app.log(data);
		_cp.render_view(_cp.views.tableView,data, 'x-subjects');
		_cp.table = _cp.display_table('#tbl_subjects');
	});	
};

//ADD 
_cp.on.Add = function(){
	_app.nav_page('store.subject_dtl')
	return false;
}

//EDIT
_cp.on.Edit = function(id){
	_app.nav_page('store.subject_dtl',id)
	return false;
}

//DELETE
_cp.on.Delete = function(id){
	_app.del(_cp.api.list + id, function(data){
		_cp.init();
	});
	return false;
}

//SEARCH
_cp.on.Search = function(){
	_cp.table.search(this.value).draw();
	return false;
}

//LIST
_cp.views.tableView = `
		<table class="table table-sm table-striped" id="tbl_subjects">
		  <!-- <thead class="table-dark"> -->
		  <thead>
			<tr>
			  <th>Subject Title</th>
			  <th>Subject Description</th>
			  <th>Learning</th>
			  <th class="text-center">Actions</th>
			</tr>
		  </thead>
		  <tbody>
		  
		  {% for item in subjects %}
			<tr>
			  <td class="col">{{item.title}}</td>
			  <td class="col">{{item.desc}}</td>
			  <td class="col">{{item.learning_name}}</td>
			  <td class="text-center">
			  {% if not ses.app.staff.circle_id %}
				<button type="button" class="btn btn-danger btn-sm float-end mx-2" 
					onclick='_cp.on.Delete("{{item._id}}");'><i class="bi bi-trash"></i> Delete</button>
				<button type="button" class="btn btn-primary btn-sm float-end mx-2" 
					onclick='_cp.on.Edit("{{item._id}}");'><i class="bi bi-pencil-square"></i> Edit</button>
			 {% else %}
				<button type="button" class="btn btn-primary btn-sm float-end mx-2" 
					onclick='_cp.on.Edit("{{item._id}}");'><i class="bi bi-eye"></i> View</button>
			 {% endif %}
			  </td>
			</tr>
		  {% endfor %}
		  </tbody>
		</table>
`

_cp.init();
