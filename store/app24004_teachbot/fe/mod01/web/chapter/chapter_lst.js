_cp = _app.curr_page
_cp.init = function(){
	_app.curr_ses.app.curr_book.chapter_id=''
	_app.curr_ses.app.curr_book.chapter_name=''
	//Define the page URL and the base API
	_cp.views.page = './fe/app/24004/mod01/web/chapter/chapter_lst.htm';
	
	_cp.api.list = '/be/app/24004/api/mod01/chapter/';

	//Render the page.
	_cp.render_page(_cp.views.page,'');	

    _cp.on.filter_list();	
		
	//Bind events for add and search. 
	//NOTE : Events for edit and delete are defined in their respective onclick events in the view.
	_app.bind_event('#btnAdd','click',_cp.on.Add);
	_app.bind_event('#btnBack','click',_cp.on.Back);
	_app.bind_event('#txtSearch','keyup',_cp.on.Search);

}

_cp.on.filter_list = function(){
	_filter = '?book=' +_app.curr_ses.app.curr_book.book_id
    _app.get(_cp.api.list + _filter, function( data ) {	
		_app.log(data);
		_cp.render_view(_cp.views._card,data, 'x-chapters');
	});	
};

//ADD
_cp.on.Add = function(){
	_app.nav_page('store.chapter_dtl')
	return false;
}

_cp.on.Back = function(){
	if (_app.curr_ses.app.curr_book.book_org === _app.curr_ses.app.staff.org_id &&  _app.curr_ses.app.staff.app_role_id !== 'EDU'){
		_app.nav_page('store.book_dtl',_app.curr_ses.app.curr_book.book_id)
	}else{
		_app.nav_page('store.book_lst')
	}
	return false;
}

//EDIT
_cp.on.Edit = function(id){
	_app.nav_page('store.chapter_dtl',id)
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

//View
_cp.on.View = function(id,chapter){
	_act={
		'act_type':'Chapter Open',
		'act_dtl':'User viewed the chapter ['+chapter+']' ,
		'act_dt':new Date().toISOString(),
		'ses_id':_app.curr_ses.app.ses.id,
		'last_act_dt':_app.curr_ses.app.ses.last_act_dt
	}
	_app.log_activity(_act);
	//_app.curr_ses.app.curr_book.chapter_id=id
	//_app.curr_ses.app.curr_book.chapter_name=chapter
	_app.curr_ses.app.curr_book['chapter_id']=id
	_app.curr_ses.app.curr_book['chapter_name']=chapter
	_app.nav_page('store.topic_view',id)
	return false;
}

_cp.views._card = `
	<div class="row py-0 mt-2 mb-5">
	{% for item in chapters %}
		<div class="col-12 col-sm-6 col-md-4 col-lg-3 p-2">
			<div class="card border-success">
			  <div class="card-header bg-transparent border-success py-2 px-2">
				<p class="card-title m-0 float-start">Chapter {{ loop.index }}</p>
			  </div>
			  <div class="card-body px-2 py-2 m-0">
				<h6 class="card-title mb-2">{{item.title}}</h6>			  
				<p style="display: block;text-overflow: ellipsis;overflow: hidden;max-height: 5.6em;line-height: 1.4em;">{{item.desc}}</p>
			  </div>
			  <div class="card-footer border-success m-0 px-0">
				{% if ses.app.staff.org_id == ses.app.curr_book.book_org and ses.app.staff.app_role_id != 'EDU' %}
					<button type="button" class="btn btn-danger btn-sm float-end me-2" 
						onclick='_cp.on.Delete("{{item._id}}");'><i class="bi bi-trash"></i> Delete</button>
					<button type="button" class="btn btn-primary btn-sm float-end me-2" 
						onclick='_cp.on.Edit("{{item._id}}");'><i class="bi bi-pencil-square"></i> Edit</button>
					<button type="button" class="btn btn-primary btn-sm float-end me-2" 
						onclick='_cp.on.View("{{item._id}}","{{item.title}}");'><i class="bi bi-eye"></i> View</button>
				{% else %}
					<button type="button" class="btn btn-primary btn-sm float-end me-2" 
						onclick='_cp.on.View("{{item._id}}","{{item.title}}");'><i class="bi bi-eye"></i> View</button>
				{% endif %}
			 </div>
			</div>	
		</div>
	  {% endfor %}
	</div>

`

_cp.init();
