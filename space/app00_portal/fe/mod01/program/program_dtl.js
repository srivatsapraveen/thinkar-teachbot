_cp = _app.curr_page;

_cp.init = function () {
	_cp.views.page = './fe/app/00/mod01/program/program_dtl.htm';
	_cp.api.item = '/be/app/00/api/mod01/program/';
	_cp.api.list = '/be/app/00/api/mod01/user/';

	if (_cp.params !== '') {
		_app.get(_cp.api.item + _cp.params, function (item_data) {
			_cp.render_page(_cp.views.page, item_data);
			_cp.load();
			_cp.init_apps();
		});
	} else {
		_cp.render_page(_cp.views.page,'');
		_cp.load();
		_cp.init_apps();
	}
};


_cp.load = function () {

	_app.get('/fe/app/00/lib/data/districts.json?2', function (loc_data) {
			const activeCircles = loc_data.circles.filter(circle => circle.active === "Y");
			circle_select.init(activeCircles, 'All Circles', 'code', 'name', ':auto');
			_cp.on.SetDist();
		});

	
	_app.bind_event('#btnCancel', 'click', _cp.on.Cancel);
	_app.bind_event('#btnSave', 'click', _cp.on.Save);

	_app.bind_event('#sel_circle_select', 'change', _cp.on.SelDist);
	_app.bind_event('#sel_prog_select', 'change', _cp.load_apps);
	_app.bind_event('#sel_otype', 'change', _cp.on.SelOrgType);

};

_cp.on.SelOrgType = function(){
	//alert($('#sel_otype').val())
	_app.get('/be/app/00/api/mod01/org/?org_type=' + $('#sel_otype').val(), function (org_data) {
		_cp.data.orgs = org_data.orgs;
		org_select.init(_cp.data.orgs, 'Select an Org...', '_id', 'org_name', ':auto');
	});	
}

_cp.on.SelDist = function(){
	$('#txt_id_dist_select').val('')
	$('#txt_name_dist_select').val('All Districts')
	_cp.on.SetDist();
}

_cp.on.SetDist = function(){
	
	const sel_circle = $("#sel_circle_select").val();

	_app.get('/fe/app/00/lib/data/districts.json?2', function (loc_data) {
		const circle = loc_data.circles.find(c => c.code === sel_circle);
		const activeDistricts = circle && Array.isArray(circle.districts) ? circle.districts.filter(d => d.active && d.active === "Y"): [];	

		dist_select.init(activeDistricts, 'All Districts', 'code', 'name', ':auto');
		
		if ($('#txt_id_dist_select').val() === '') $('#txt_name_dist_select').val('All Districts')
		
	});	
}

_cp.init_apps = function () {

  // Load JSON using fetch
  fetch('/fe/app/00/lib/data/programs.json?4')
	.then(response => response.json())
    .then(data => {		
      _cp.data.programs = data.programs.filter(p => p.program_active === 'Y');
	  _cp.render_view(_cp.views.programView, { programs: _cp.data.programs }, 'x-programs');
      _cp.load_programs();
    })
    .catch(error => {
      console.error("Error loading JSON:", error);
    });
	
};


_cp.load_programs = function () {
	_app.log('Loading programs..');
	prog_select.init(_cp.data.programs, '-- Select Program --', 'program_code', 'program_name', ':auto');
	_cp.load_apps();
}
  
_cp.load_apps = function () {
	_app.log('Loading apps for prog..');
	$('#sel_app_select').empty();	
	sel_prog_id = $('#sel_prog_select').val()
	
	if (sel_prog_id !== null && sel_prog_id !== ''){
		const selectedProgram = _cp.data.programs.find(p => p.program_code === sel_prog_id);
		app_select.init(selectedProgram.program_apps, '-- Select App --', 'app_code', 'app_name', ':auto');
	}
}  
  
_cp.on.Cancel = function () {
	_app.nav_page('space.program_lst');
	return false;
};


_cp.on.Save = function () {
	const form = $('#form_program')[0];
	if (!form.checkValidity()) {
		form.reportValidity();
		return false;
	}
	
	//_j = _app.form_json($('#form_program'))
	
	_app.post_form($('#form_program'), _cp.api.item + _cp.params, function (resp) {
		_app.nav_page('space.program_lst');
	});
	return false;
};

_cp.views.programView = `
<div class="container py-4">
  {% for program in programs %}
    <h2 class="my-4">{{ program.program_name }}</h2>

    {% if program.program_active == "Y" %}
      <div class="row gy-4">
        {% for app in program.program_apps %}
          <div class="col-xl-3 col-md-4 col-sm-6">
            <div class="card h-100 shadow-sm position-relative">
              <div class="card-header d-flex align-items-center py-0">
                <i class="bi {{ app.icon }} fs-4 me-2 text-secondary"></i>
                <h5 class="card-title mb-0">{{ app.app_name }}</h5>
              </div>
              <div class="card-body py-2">
                <p class="card-text small">{{ app.description }}</p>
                {% if app.app_active != 'N' %}
                  <a href="{{ app.url }}" class="stretched-link"></a>
                {% endif %}
              </div>
              <div class="card-footer bg-transparent border-0 py-1 px-3 text-end">
                {% if app.app_active == 'Y' %}
                  <small class="text-success">Active</small>
                {% elif app.app_active == 'B' %}
                  <small class="text-warning">In Beta</small>
                {% else %}
                  <small class="text-muted fst-italic">Coming Soon</small>
                {% endif %}
              </div>
            </div>
          </div>
        {% endfor %}
      </div>
    {% else %}
      <p class="text-muted fst-italic">Applications under ideation</p>
    {% endif %}
  {% endfor %}
</div>
`



_cp.init();
