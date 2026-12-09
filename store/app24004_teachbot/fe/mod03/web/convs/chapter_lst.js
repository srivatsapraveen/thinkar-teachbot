_cp = _app.curr_page

_cp.init = function(){
	_app.curr_ses.app.curr_book.chapter_id=''
	_app.curr_ses.app.curr_book.chapter_name=''
	//Define the page URL and the base API
	_cp.views.page = './fe/app/24004/mod03/web/convs/chapter_lst.htm';	
	_cp.api.list = '/be/app/24004/api/mod01/chapter/';

	//Render the page.
	_cp.render_page(_cp.views.page,'');	
	
	//Call the filter to get the data.
	if (_cp.params !== ''){
		_cp.on.filter_list(_cp.params);	
	}
	else {
		_cp.on.filter_list();
		
	}

	//Bind events for add and search. 
	//NOTE : Events for edit and delete are defined in their respective onclick events in the view.
	_app.bind_event('#btnView','click',_cp.on.View);
	_app.bind_event('#txtSearch','keyup',_cp.on.Search);
	_app.bind_event('#btnBack','click',_cp.on.Back);
	// _app.bind_event('#book', 'change', _cp.on.filter_list);
}

_cp.on.filter_list = function(id) {
	_app.log(id)
    _filter = '?book=' + id
   
    _app.log(_filter);
	
    _app.get(_cp.api.list + _filter, function(data) {        
        _app.log(data);
        _cp.render_view(_cp.views._card, data, 'x-chapters');
        //_cp.render_view(_cp.views._table, data, 'x-chapters');
        //_cp.table = _cp.display_table('#tbl_chapters');
    });
};

//View
_cp.on.View = function(id,chapter){
	_app.curr_ses.app.curr_book.chapter_id=id
	_app.curr_ses.app.curr_book.chapter_name=chapter
	_act={
	'act_type':'Chapter Open',
	'act_dtl':'User viewed the chapter ['+chapter+']' ,
	'act_dt':new Date().toISOString(),
	'ses_id':_app.curr_ses.app.ses.id,
	'last_act_dt':_app.curr_ses.app.ses.last_act_dt
	}
	_app.log_activity(_act);
	_app.nav_page('store.topic_view',id)
	return false;
}

//Search
_cp.on.Search = function(){
	_cp.table.search(this.value).draw();
	return false;
}

_cp.on.Back = function(){
	_app.nav_page('store.teach_book_lst')
	return false;
}

_cp.views._card = `
    <div class="row py-0 mt-2 mb-5">
    {% for item in chapters %}
        {% if item.status_name == 'Approved' %}
        <div class="col-12 col-sm-6 col-md-4 col-lg-3 col-xl-2 p-2">
            <div class="card border-success h-100 d-flex flex-column">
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
                        onclick='_cp.on.View("{{ item._id }}","{{item.title}}");'>
                        <i class="bi bi-eye"></i><span tkey="View">View</span>
                    </button>
                </div>
            </div>
        </div>
        {% endif %}
    {% endfor %}
    </div>
`



_cp.init();
