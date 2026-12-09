_cp = _app.curr_page

_cp.init = function(){
	_cp.views.page =  './fe/app/24004/mod04/web/eng/eng_chapter_lst.htm';
	_cp.api.list = '/be/app/24004/api/mod04/eng/';
	_cp.render_page(_cp.views.page,'');	
	 _cp.on.filter_list();	
	_app.bind_event('#btnAdd','click',_cp.on.Add);
	_app.bind_event('#btnClose','click',_cp.on.Cancel);
	_app.bind_event('#searchjobroles','keyup',_cp.on.Search);
}

//////////////////////////////////// Define all the custom events  ////////////////////
_cp.on.filter_list = function(){
	_filter = ''

	// _app.get(_cp.api.list + _filter, function( data ) {	
	_app.get('/fe/app/24004/lib/data/json/eng_chapters.json?0' + _filter, function( data ) {	
		_app.log(data);
			_cp.render_view(_cp.views._card, data, 'x-chapters');

			// _cp.render_view(_cp.views.tableView,data, 'x-chapters');
			// _cp.table = _cp.display_table('#tbl_chapters');						
		
	});	
}


_cp.on.Cancel = function(){
	_app.nav_page('store.v2_book_lst');
	return false;
}

_cp.on.View = function(id){
	id1={'c_id':id}
	_app.nav_page('store.eng_chapter_dtl',id1)
	return false;
}





//////////////////////////////////// Define all the views for the page here  ////////////////////

_cp.views.tableView = `
		<table class="table table-sm table-striped" id="tbl_jobroles">
		  <!-- <thead class="table-dark"> -->
		  <thead>
			<tr>
			  <th>Job Role</th>
			  <th class="text-center">Actions</th>
			</tr>
		  </thead>
		  <tbody>
		  {% for item in jobroles %}
			<tr>
			 <td class="col">{{item.jobrole}}</td>
			 
			


			 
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
	



_cp.views._card = `
    <div class="row py-0 mt-2 mb-5">
    {% for item in chapters %}
        {% if item.status_name == 'Approved' %}
        <div class="col-12 col-sm-6 col-md-4 col-lg-3 p-2">
            <div class="card border-success">
                <div class="card-header bg-transparent border-success py-2 px-2">
                    <p class="card-title m-0 float-start">{{ item.grade_name }} > {{ item.subject_name }}</p>
                </div>
                <div class="card-body px-2 py-2 m-0">
                    <h6 class="card-title mb-2">{{ item.title }}</h6>
                    <p style="display: block; text-overflow: ellipsis; overflow: hidden; max-height: 5.6em; line-height: 1.4em;">
                        {{ item.desc }}
                    </p>
                </div>
                <div class="card-footer border-success m-0 px-0">
                    <button type="button" class="btn btn-primary btn-sm float-end mx-2" 
                        onclick='_cp.on.View("{{ item._id }}");'>
                        <i class="bi bi-eye"></i> View
                    </button>
                </div>
            </div>
        </div>
        {% endif %}
    {% endfor %}
    </div>
`

	
//////////////////////////////////// Call Current Page Init  ////////////////////

_cp.init();
