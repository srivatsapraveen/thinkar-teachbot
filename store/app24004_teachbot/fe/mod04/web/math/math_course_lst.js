_cp = _app.curr_page

_cp.init = function(){
	_cp.views.page =  './fe/app/24004/mod04/web/math/math_course_lst.htm';
	_cp.api.list = '/be/app/24004/api/mod04/math/';
	_cp.render_page(_cp.views.page,'');	
	 _cp.on.filter_list();	
	_app.bind_event('#btnAdd','click',_cp.on.Add);
	_app.bind_event('#searchcandidates','keyup',_cp.on.Search);
}

//////////////////////////////////// Define all the custom events  ////////////////////
_cp.on.filter_list = function(){
	_filter = ''

	// _app.get(_cp.api.list + _filter, function( data ) {	
	_app.get('/fe/app/24004/main/json/math_courses.json' + _filter, function( data ) {	
		_app.log(data);
		_cp.render_view(_cp.views._card, data, 'x-courses');
			// _cp.render_view(_cp.views.tableView,data, 'x-courses');
			// _cp.table = _cp.display_table('#tbl_courses');						
		
	});	
}

_cp.on.Add = function(){
	_app.nav_page('store.candidate_dtl')
	return false;
}

//search
_cp.on.Search = function(){
	_cp.table.search(this.value).draw();
	return false;
}

_cp.on.Edit = function(id){
	_app.nav_page('store.candidate_dtl',id)
	return false;
}

_cp.on.View = function(id){
	_app.nav_page('store.math_chapter_lst')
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
		<table class="table table-sm table-striped" id="tbl_courses">
		  <!-- <thead class="table-dark"> -->
		  <thead>
			<tr>
			  <th>Candidate Name</th>
			  <th>E-mail</th>
			  <th>Phone Number</th>
			
			  <th class="text-center">Actions</th>
			</tr>
		  </thead>
		  <tbody>
		  {% for item in candidates %}
			<tr>
			 <td class="col">{{item.display_name}}</td>
			 <td class="col">{{item.email}}</td>
			 <td class="col">{{item.phnn}}</td>
			
			 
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
	
	

_cp.views._card1 = `
	<div class="row py-0 mt-2">
	{% for item in books %}

		<div class="col-2 p-2">
			<div class="card border-success">
			  <div class="card-header bg-transparent border-success py-2 px-2">
                    <h6 class="fw-bold mt-2">{{ item.title }}</h6>
			  </div>
			  <div class="card-body text-center p-3">
                    <img src="{{ item.img }}" class="img-fluid mb-2" alt="Book cover"
                         style="max-height: 180px; width: auto; object-fit: contain;">
                    <p class="card-text small">{{ item.desc }}</p>
                </div>
			  <div class="card-footer bg-transparent border-0 text-center pt-0 pb-3">
                    <button class="btn btn-info btn-sm px-3" onclick='_cp.on.View("{{ item._id }}");'>
                        View
                    </button>
                </div>
			</div>	
		</div>
	  {% endfor %}
	</div>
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
						onclick='_cp.on.View("{{ item._id }}");'><i class="bi bi-eye"></i> Open</button>
				</div>
			</div>
		</div>
		{% endif %}
	{% endfor %}
	</div>
`
////////////////
//////////////////////////////////// Call Current Page Init  ////////////////////

_cp.init();
