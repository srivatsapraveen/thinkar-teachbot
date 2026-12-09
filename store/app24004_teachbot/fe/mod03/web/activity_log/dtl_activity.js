_cp = _app.curr_page;

_cp.init = function(){

	_cp.views.page = './fe/app/24004/mod03/web/activity_log/dtl_activity.htm';	
	_cp.api.list = '/be/app/24004/activities/logs/';

	_cp.render_page(_cp.views.page,'');

	if (_app.curr_ses.user.role_id == 'MEMBER'){
		return;   // just stop here
	}

	// Only for Admin/Staff
	_cp.on.load();

	_app.bind_event('#sel_filter_circle','change',_cp.on.filter_district);
	_app.bind_event('#sel_filter_district','change',_cp.on.filter_hub);
	_app.bind_event('#sel_filter_hub','change',_cp.on.filter_school);
};


// HELPER (Handles Hidden Dropdowns)

_cp.get_value = function(type){

	// If dropdown exists → take selected value
	if ($('#sel_filter_' + type).length){
		return $('#sel_filter_' + type).val();
	}

	// Else → take staff fixed id
	if (_app.curr_ses.app.staff){
		if (_app.curr_ses.app.staff[type + '_id']){
			return _app.curr_ses.app.staff[type + '_id'];
		}
	}

	return '';
};


// LOAD INITIAL DATA

_cp.on.load = function(){

	_filter = '?partner=' + _app.curr_ses.user['org_id'];

	// Load Circles
	_app.get('/be/app/24004/api/mod00/circle/' + _filter, function(data){

		_cp.data.circles = data.circles;

		if (!_app.curr_ses.app.staff.circle_id){
			filter_circle.init(_cp.data.circles,'All Circles','circle_id','circle_name','');
		}

		// Load Hubs AFTER circles
		_app.get('/be/app/24004/api/mod00/hub/' + _filter, function (hub_data){

			_cp.data.hubs = hub_data.hubs;

			// Now start filtering chain
			_cp.on.filter_district();
		});
	});

	return false;
};


// DISTRICT FILTER

_cp.on.filter_district = function(){

	let _sel_circle = _cp.get_value('circle');

	let _districts = [
		...new Map(
			_cp.data.hubs
			.filter(hub => hub.circle_id === _sel_circle)
			.map(hub => [
				hub.district_id,
				{ district_id: hub.district_id, district_name: hub.district_name }
			])
		).values()
	];

	if (!_app.curr_ses.app.staff.district_id){
		filter_district.init(_districts, 'All Districts', 'district_id', 'district_name', '');
	}

	// Reset lower dropdowns
	if ($('#sel_filter_hub').length)
		filter_hub.init([], 'All Hubs', '_id', 'hub_name', '');

	filter_school.init([], 'All Schools', '_id', 'school_name', '');

	_cp.on.filter_hub(); // continue chain
};


// HUB FILTER

_cp.on.filter_hub = function(){

	let _sel_circle = _cp.get_value('circle');
	let _sel_district = _cp.get_value('district');

	let _hubs = [
		...new Map(
			_cp.data.hubs
			.filter(hub =>
				hub.circle_id === _sel_circle &&
				hub.district_id === _sel_district
			)
			.map(hub => [
				hub._id,
				{ _id: hub._id, hub_name: hub.hub_name }
			])
		).values()
	];

	if (!_app.curr_ses.app.staff.hub_id){
		filter_hub.init(_hubs, 'All Hubs', '_id', 'hub_name', '');
	}

	// Reset school
	filter_school.init([], 'All Schools', '_id', 'school_name', '');

	_cp.on.filter_school(); // continue chain
};


// SCHOOL FILTER

_cp.on.filter_school = function(){

	let _sel_hub = _cp.get_value('hub');

	if (!_sel_hub){
		filter_school.init([], 'All Schools', '_id', 'school_name', '');
		return;
	}

	_filter = '?partner=' + _app.curr_ses.user['org_id'];

	_app.get('/be/app/24004/api/mod02/school/' + _filter, function(data){

		let _filtered_schools = data.schools.filter(
			school => school.hub_id === _sel_hub
		);

		if (!_app.curr_ses.app.staff.school_id){
			filter_school.init(_filtered_schools, 'All Schools', '_id', 'school_name', '');
		}
	});
};


// REPORT RUN

_cp.on.showReport = function(){

	let circle   = '';
	let district = '';
	let hub      = '';
	let school   = '';
	let user     = '';
	let org = _app.curr_ses.app?.staff?.org_id || '';

	// If MEMBER → ignore all filters
	if (_app.curr_ses.user.role_id == 'MEMBER'){
		user = _app.curr_ses.user.id;
	}
	else{
		circle   = _cp.get_value('circle');
		district = _cp.get_value('district');
		hub      = _cp.get_value('hub');
		school   = _cp.get_value('school');
	}

	let st_date = $('#st_date').val();
	let en_date = $('#en_date').val();

	let filter = `?circle=${circle}&org=${org}&district=${district}&hub=${hub}&school=${school}&user_id=${user}&start_date=${st_date}&end_date=${en_date}`;

	_app.get(_cp.api.list + filter, function(data){
		_cp.render_view(_cp.views.tableView,data,'x-activities');
		_cp.table = _cp.display_table('#tbl_activities');
	});
};


// TOGGLE SESSION ACTIVITIES

_cp.on.toggleActivities = function(id){
	const el = document.getElementById("act-" + id);
	el.classList.toggle("d-none");
};


_cp.views.tableView = `
<div class="mt-3 mb-4">

{% for session in sessions %}
<div class="border rounded p-3 mb-3 bg-light">
  <!-- SESSION HEADER (Horizontal) -->
  <div class="d-flex justify-content-between align-items-center">

    <div class="d-flex gap-5 flex-wrap">

      <div>
        <strong>User:</strong> {{session.user_name}}
      </div>

      <div>
        <strong>Session Created:</strong> {{session.session_created_at}}
      </div>

      <div>
        <strong>Last Activity:</strong> {{session.last_activity_datetime}}
      </div>
	  
	  <div>
		<strong>Activity Count:</strong> {{session.activities.length}}
	  </div>

    </div>

    <button class="btn btn-primary btn-sm"
        onclick="_cp.on.toggleActivities('{{session.session_id}}')">
        See More
    </button>

  </div>

  <!-- ACTIVITIES TABLE (Old Style) -->
  <div id="act-{{session.session_id}}" class="mt-3 d-none">

    <table class="table table-sm table-striped mt-3">
      <thead>
        <tr>
          <th>Activity Type</th>
          <th>Activity Detail</th>
          <th>Date & Time</th>
        </tr>
      </thead>
      <tbody>
        {% for act in session.activities %}
        <tr>
          <td>{{act.activity_type}}</td>
          <td>{{act.activity_detail}}</td>
          <td>{{act.activity_datetime}}</td>
        </tr>
        {% endfor %}
      </tbody>
    </table>

  </div>
</div>
{% endfor %}
</div>
`;


_cp.init();