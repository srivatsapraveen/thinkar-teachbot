_cp = _app.curr_page

_cp.init = function(){
	_app.curr_ses.user.sub=''
	_cp.views.page =  './fe/app/24004/mod04/web/book/book_lst.htm';
	_cp.api.list = '/be/app/24004/api/mod04/book/';
	_cp.render_page(_cp.views.page,'');	
	 _cp.on.filter_list();	
	_app.bind_event('#subject','change',_cp.on.filter_list);
}

//////////////////////////////////// Define all the custom events  ////////////////////
_cp.on.filter_list = function(){
	_filter = ''
    _cp.v=$('#subject').val()
	_app.curr_ses.user.sub=_cp.v
	if (_cp.v == 'english')	{
	_app.get('/fe/app/24004/lib/data/json/eng_courses.json?0' + _filter, function( data ) {	
		_cp.render_view(_cp.views._card, data, 'x-courses');	
	});
	} else if (_cp.v == 'math'){
		_app.get('/fe/app/24004/lib/data/json/math_courses.json' + _filter, function( data ) {	
		_cp.render_view(_cp.views._card, data, 'x-courses');	
		});
	}else {
		_app.get('/fe/app/24004/lib/data/json/gs_courses.json' + _filter, function( data ) {	
		_cp.render_view(_cp.views._card, data, 'x-courses');	
		});
	}
}


_cp.on.View = function(id){
	if (_cp.v == 'english')	{
		_app.nav_page('store.eng_chapter_lst')
	}else if (_cp.v == 'math')	{
		_app.nav_page('store.math_chapter_lst')
	}else{
		_app.nav_page('store.gs_chapter_lst')
	}
	return false;
}


//////////////////////////////////// Define all the views for the page here  ////////////////////


_cp.views._card1 = `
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

_cp.views._card = `
<div class="row g-2 mt-2 mb-5">
  {% for item in books %}
    {% if item.status == 'Approved' %}
    <div class="col-12 col-sm-6 col-md-3 col-lg-2 d-flex">
      <div class="card border-success w-100">
        <div class="card-header bg-transparent border-success p-2">
          <p class="card-title text-truncate m-0 fw-bold" style="white-space: nowrap; overflow: hidden;">
            {{ item.grade_name }} > {{ item.subject_name }}
          </p>
          <p class="card-title text-truncate m-0" style="white-space: nowrap; overflow: hidden;">
            {{ item.title }}
          </p>
        </div>
        <div class="card-body p-2 text-center">
          <img src="{{ item.imgurl }}"
               class="img-fluid rounded"
               style="max-height: 200px; object-fit: cover; width: 100%;"
               onclick='_cp.on.View("{{ item._id }}");'>
        </div>
        <div class="card-footer border-success p-2">
          <button type="button" class="btn btn-primary btn-sm w-100"
                  onclick='_cp.on.View("{{ item._id }}");'>
            <i class="bi bi-eye"></i> Open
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
