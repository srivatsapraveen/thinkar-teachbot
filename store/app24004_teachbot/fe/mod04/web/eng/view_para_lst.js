_cp = _app.curr_page

_cp.init = function(){
	_cp.views.page =  './fe/app/24004/mod04/web/eng/view_para_lst.htm';
	_cp.api.list = '/be/app/24004/api/mod04/eng/';
	_cp.render_page(_cp.views.page,'');	
	 _cp.on.filter_list();	
	_app.bind_event('#btnClose','click',_cp.on.Cancel);
	_app.bind_event('#searchjobroles','keyup',_cp.on.Search);
}

//////////////////////////////////// Define all the custom events  ////////////////////
_cp.on.filter_list = function(){
	_filter = ''

	// _app.get(_cp.api.list + _filter, function( data ) {	
	_app.get('/fe/app/24004/lib/data/json/eng_paras.json' + _filter, function( data ) {	
		_app.log(data);
		
			_cp.render_view(_cp.views.tableView,data, 'x-paragraphs');
			_cp.table = _cp.display_table('#tbl_paragraphs');						
		
	});	
}

_cp.on.Cancel = function(){
	_app.nav_page('store.eng_chapter_dtl');
	return false;
}

//search
_cp.on.Search = function(){
	_cp.table.search(this.value).draw();
	return false;
}

_cp.on.V2 = function(id){
	_app.nav_page('store.read_para_dtl',id)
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
		<table class="table table-sm table-striped" id="tbl_paragraphs">
		  <!-- <thead class="table-dark"> -->
		  <thead>
			<tr>
			  <th>Title</th>
			  <th>Paragraph</th>
			  <th class="text-center">Actions</th>
			</tr>
		  </thead>
		  <tbody>
		  {% for item in sections %}
			<tr>
			 <td class="col">{{item.section_title}}</td>
			 <td class="col">{{item.section_desc}}</td>
			 
			


			 
			  <td class="text-center">
				<button type="button" class="btn btn-primary btn-sm float-end mx-2" 
				onclick='_cp.on.V2("{{item._id}}");'> V2</button>
				<button type="button" class="btn btn-primary btn-sm float-end mx-2" 
				onclick='_cp.on.Start("{{item._id}}");'> Start</button>
				
			</td>
			</tr>
		  {% endfor %}
		  </tbody>
		</table>	
	`
//////////////////////////////////// Call Current Page Init  ////////////////////

_cp.init();
