_cp = _app.curr_page

_cp.init = function(){
	_cp.views.page = './fe/app/24004/mod00/hub/hub_lst.htm';	
	_cp.api.list = '/be/app/24004/api/mod00/hub/'
	_cp.render_page(_cp.views.page,'');	
	
	_filter = '?partner=' + _app.curr_ses.user.members[0].org_id
	_app.get('/be/app/24004/api/mod00/circle/' + _filter, function(data){
		_cp.data.circles = data.circles
		circle.init(_cp.data.circles,'Select a Circles...','_id','circle_name','')
		_cp.on.filter_list();

	});
	// _cp.on.filter_list();
	_app.bind_event('#btnAdd','click',_cp.on.Add);
	_app.bind_event('#searchhubs','keyup',_cp.on.Search);
	_app.bind_event('#sel_circle','change',_cp.on.filter_list);
}

//////////////////////////////////// Define all the custom events  ////////////////////
_cp.on.filter_list = function(){
	// _app.msg($('#sel_circle').val())
	_filter = '?partner=' + _app.curr_ses.user.members[0].org_id
	_filter += '&circle=' + $('#sel_circle').val()
	
	_app.get(_cp.api.list + _filter, function( data ) {	
		_app.log(data);
		
			_cp.render_view(_cp.views.tableView,data, 'x-hubs');
			_cp.table = _cp.display_table('#tbl_hubs');						
		
	});	
}

_cp.on.Add = function(){
	_app.nav_page('store.hub_dtl')
	return false;
}
//search
_cp.on.Search = function(){
	_cp.table.search(this.value).draw();
	return false;
}

_cp.on.Edit = function(id){
	_app.nav_page('store.hub_dtl',id)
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
		<table class="table table-sm table-striped" id="tbl_hubs">
		  <!-- <thead class="table-dark"> -->
		  <thead>
			<tr>
			  <th>Circle Name</th>
			  <th>Hub Name</th>
			  <th class="text-center">Actions</th>
			</tr>
		  </thead>
		  <tbody>
		  {% for item in hubs %}
			<tr>
			<td class="col">{{item.circle_name}}</td>	
			<td class="col">{{item.hub_name}}</td>					 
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
