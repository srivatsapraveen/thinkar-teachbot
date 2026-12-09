_cp = _app.curr_page
_cp.init = function(){
    // Define the page URL and the base API
    _cp.views.page = './fe/app/24004/mod02/web/student/student_lst.htm';
    _cp.api.list = '/be/app/24004/api/mod02/student/';

    // Render the page
    _cp.render_page(_cp.views.page,'');	
	_cp.on.filter_list();

	/*
	_app.get('/be/app/24004/api/mod01/grade/', function(data){
		_cp.data.grades = data.grades
		gradeid.init(_cp.data.grades,'Grade','_id','title',"")
		
	});
	*/
	
	// _app.bind_event('#btnAdd','click',_cp.on.Add);
	_app.bind_event('#txtSearch','keyup',_cp.on.Search);
	//_app.bind_event('#grade', 'change', _cp.on.filter_list);
}

_cp.on.filter_list = function(id){
	//_filter = '?gradeid=' + $('#sel_grade').val();
	_filter = '?org=' + _app.curr_ses.app.member.org_id
    
    _app.log(_filter);
	
    _app.get(_cp.api.list + _filter, function(data) {    
        _app.log(data);
        _cp.render_view(_cp.views._table, data, 'x-students');
        _cp.table = _cp.display_table('#tbl_students');
	
    });
};

_cp.on.Add = function(type){
	if (_app.curr_ses.user.org_id === ''){
			_app.show('Select a school');
	}else{
		if (type == 'bulk'){
			_app.nav_page('store.student_dtl',type)
		}else{
			_app.nav_page('store.student_dtl')
		}
		return false;
	}
}

_cp.on.Edit = function(id){
	_app.nav_page('store.student_dtl',id)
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

_cp.views._table = `
		<table class="table table-sm table-striped" id="tbl_students">
		  <!-- <thead class="table-dark"> -->
		  <thead>
			<tr>
			  <th>Student</th>
			  <th>Roll No</th>
			  <th>Grade</th>
			  <th>Section</th>
			  <th class="text-center">Actions</th>
			</tr>
		  </thead>
		  <tbody>
		  
		  {% for item in students %}
			<tr>
			  <td class="col">{{item.display_name}}</td>
			  <td class="col">{{item.rollno}}</td>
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
