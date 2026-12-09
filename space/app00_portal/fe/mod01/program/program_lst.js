_cp = _app.curr_page;

_cp.init = function () {
	_cp.views.page = './fe/app/00/mod01/program/program_lst.htm';
	_cp.api.list = '/be/app/00/api/mod01/program/';
	
	_cp.render_page(_cp.views.page, '');

	_filter = '?partner=' + _app.curr_ses.user.org_id

	_app.get('/be/app/00/api/mod01/org/' + _filter, function (data) {
		_cp.data.orgs = data.orgs;
		org_filter.init(_cp.data.orgs, 'Select a Center...', '_id', 'org_name', '');

		_cp.on.filter_list();

		_app.bind_event('#btnAdd', 'click', _cp.on.Add);
		_app.bind_event('#org_filter', 'change', _cp.on.filter_list);
		_app.bind_event('#searchprograms','keyup',_cp.on.Search);
		_app.bind_event('#sel_otype', 'change', _cp.on.SelOrgType);
		
	});

};

_cp.on.SelOrgType = function(){
	//alert($('#sel_otype').val())
	_app.get('/be/app/00/api/mod01/org/?org_type=' + $('#sel_otype').val(), function (org_data) {
		_cp.data.orgs = org_data.orgs;
		org_filter.init(_cp.data.orgs, 'Select an Org...', '_id', 'org_name', ':auto');
	});	
}

_cp.on.filter_list = function () {

	if (_cp.params == 'PORTAL') {
		_filter = '?mode=MY'
		_filter += '&org=' + _app.curr_ses.user['org_id']
	}
	else {
		_filter = '?org=' + $('#sel_org_filter').val()
		_filter += '&partner=' + _app.curr_ses.user['org_id']
	}

	_filter = '?org=' + $('#sel_org_filter').val()
	_app.get(_cp.api.list + _filter, function (data) {
		_cp.render_view(_cp.views.tableView, data, 'x-programs');
		_cp.table = _cp.display_table('#tbl_programs');
	});
};

_cp.on.Add = function () {
    _app.nav_page('space.program_dtl');
    return false;
};

_cp.on.Search = function () {
	_cp.table.search(this.value).draw();
	return false;
};

_cp.on.Edit = function (id) {
	_app.nav_page('space.program_dtl',id);
	return false;
};

_cp.on.Delete = function (id) {
	_app.del(_cp.api.list + id, function () {
		_cp.init();
	});
	return false;
};

// View Template
_cp.views.tableView = `
  <div class="table-responsive mt-3">
    <table class="table table-sm table-striped border w-100" id="tbl_programs">
      <thead>
        <tr>
          <th class="py-2 px-3">Center</th>
          <th class="py-2 px-3">Program</th>
          <th class="py-2 px-3">Application</th>
          <th class="py-2 px-3">Status</th>
          <th class="py-2 px-3 text-center" style="width: 130px;">Actions</th>
        </tr>
      </thead>
      <tbody>
      {% for item in programs %}
        <tr>
          <td class="py-2 px-3">{{item.org_name}}</td>
          <td class="py-2 px-3">{{item.prog_name}}</td>
          <td class="py-2 px-3">{{item.app_name}}</td>
          <td class="py-2 px-3">{{item.status_name}}</td>
          <td class="py-2 px-3 d-flex justify-content-between">
            <button type="button" class="btn btn-primary btn-sm" title="Edit" style="width: 60px; height: 30px;"
              onclick='_cp.on.Edit("{{item._id}}");'>
              <i class="bi bi-pencil-square"></i>
            </button>
            <button type="button" class="btn btn-danger btn-sm ms-2" title="Delete" style="width: 60px; height: 30px;"
              onclick='_cp.on.Delete("{{item._id}}");'>
              <i class="bi bi-trash"></i>
            </button>
          </td>
        </tr>
      {% endfor %}
      </tbody>
    </table>
  </div>
`;


_cp.init();
