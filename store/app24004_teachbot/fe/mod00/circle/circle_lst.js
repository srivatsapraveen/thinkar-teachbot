_cp = _app.curr_page

_cp.init = function(){
	_cp.views.page = './fe/app/24004/mod00/circle/circle_lst.htm';	
	_cp.api.list = '/be/app/24004/api/mod00/circle/'
	

	_cp.render_page(_cp.views.page,'');	

	_cp.on.filter_list();
	_app.bind_event('#btnAdd','click',_cp.on.Add);
	_app.bind_event('#searchcircles','keyup',_cp.on.Search);
}

//////////////////////////////////// Define all the custom events  ////////////////////
_cp.on.filter_list = function(){
	_filter = '?partner=' + _app.curr_ses.user['org_id']
	_app.get(_cp.api.list + _filter, function( data ) {	
		_app.log(data);		
		_cp.render_view(_cp.views.tableView,data, 'x-circles');
		_cp.table = _cp.display_table('#tbl_circles');						
		
	});	
}

_cp.on.Add = function(){
	_app.nav_page('store.circle_dtl')
	return false;
}
//search
_cp.on.Search = function(){
	_cp.table.search(this.value).draw();
	return false;
}

_cp.on.Edit = function(id){
	_app.nav_page('store.circle_dtl',id)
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
		<table class="table table-sm table-striped" id="tbl_circles">
		  <!-- <thead class="table-dark"> -->
		  <thead>
			<tr>
			  <th>Circle Name</th>
			  <th class="text-center">Actions</th>
			</tr>
		  </thead>
		  <tbody>
		  {% for item in circles %}
			<tr>
			 <td class="col">{{item.circle_name}} ({{item.circle_id}})</td>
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
//////////////////////////////////// Call Current Page Init  ////////////////////

_cp.init();
