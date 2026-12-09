_cp = _app.curr_page

_cp.init = function(){
	//Define the page URL and the base API
	_cp.views.page = './fe/app/24004/mod03/web/convs/book_lst.htm';
	
	_cp.api.list = '/be/app/24004/api/mod01/book/';

	//Render the page.
	_cp.render_page(_cp.views.page,'');

	_app.get('/be/app/24004/api/mod01/grade/', function(data){
		_cp.data.grades = data.grades
		fil_grade.init(_cp.data.grades,'Select grades...','_id','title',"")
				
		_app.get('/be/app/24004/api/mod01/subject/', function(data){
		  _cp.data.subjects = data.subjects
		  fil_subject.init(_cp.data.subjects,'Select subjects...','_id','title',"")
		  _cp.on.filter_list();	

	}); 
			  
}); 		

	//Bind events for add and search. 
	//NOTE : Events for edit and delete are defined in their respective onclick events in the view.
	_app.bind_event('#btnView','click',_cp.on.View);
	_app.bind_event('#sel_fil_grade', 'change', _cp.on.filter_list);
	_app.bind_event('#sel_fil_subject', 'change', _cp.on.filter_list);
	

	//_app.bind_event('#txtSearch','keyup',_cp.on.Search);
	//txtSearch.style.display = 'none'
	
}

//Filetr
_cp.on.filter_list = function(){
    _filter = '?grade=' + $('#sel_fil_grade').val();
    _filter += '&subject=' + $('#sel_fil_subject').val();
    _app.log(_filter);
    
	_app.log(_cp.api.list + _filter)
    _app.get(_cp.api.list + _filter, function(data) {        
        //_app.log(data);
        //_cp.render_view(_cp.views._table, data, 'x-books');
        //_cp.table = _cp.display_table('#tbl_books');
		
		_cp.render_view(_cp.views._card, data, 'x-books');
    });
};

//Viwe
_cp.on.View = function(id){
	
	_app.nav_page('store.teach_chapter_lst',id)
	return false;
}

//Search
_cp.on.Search = function(){
	_cp.table.search(this.value).draw();
	return false;
}

//List
_cp.views._table = `
		<table class="table table-sm table-striped" id="tbl_books">
		  <!-- <thead class="table-dark"> -->
		  <thead>
			<tr>
			  <th>Title</th>
			  <th>Subject</th>
			  <th>Grade</th>
			  <th>Book URL</th>
			  <th>Status</th>	
			  <th class="text-center">Actions</th>
			</tr>
		  </thead>
		  <tbody>
		  
		  {% for item in books %}
		  {% if item.status=='Approved'%}
			<tr>
			  <td class="col">{{item.title}}</td>
			  <td class="col">{{item.subject_name}}</td>
			  <td class="col">{{item.grade_name}}</td>
			  <td class="col">{{item.imgurl}}</td>
			  <td class="col">{{item.status}}</td>
			  <td class="text-center">
			  
				<button type="button" class="btn btn-primary btn-sm float-end mx-2" onclick='_cp.on.View("{{item._id}}");'><i class="bi bi-eye"></i> View</button>

			  </td>
			</tr>
		  {% endif %}
		  {% endfor %}
		  </tbody>
		</table>
`

_cp.views._card = `
	<div class="row py-0 mt-2 mb-5">
	{% for item in books %}
		{% if item.status == 'Approved' %}
		<div class="col-12 col-sm-6 col-md-3 col-lg-2 p-2">
			<div class="card border-success">
				<div class="card-header bg-transparent border-success py-2 px-2">
					<p class="card-title m-0" style="display:none">{{ item.grade_name }} > {{ item.subject_name }}</p>
					<p class="card-title m-0">{{ item.title }}</p>
				</div>
				<div class="card-body px-0 py-0 m-0">
					<a href="#"><img class="py-0 w-100" style="max-height:250px" src="{{ item.imgurl }}" onclick='_cp.on.View("{{ item._id }}");'></img></a>
				</div>
				<div class="card-footer border-success m-0 px-0">
					<button type="button" class="btn btn-primary btn-sm float-end mx-2" 
						onclick='_cp.on.View("{{ item._id }}");'>
						<i class="bi bi-eye"></i> <span tkey="Open">Open</span>
					</button>
				</div>
			</div>
		</div>
		{% endif %}
	{% endfor %}
	</div>
`



_cp.init();
