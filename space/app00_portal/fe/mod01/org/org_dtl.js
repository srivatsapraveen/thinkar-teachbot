_cp = _app.curr_page;

_cp.init = function () {
	_cp.views.page = './fe/app/00/mod01/org/org_dtl.htm';
	_cp.api.item = '/be/app/00/api/mod01/org/';

	_cp.params = {id: _cp.params};
	if (_cp.params.id !== '') {
		_app.get(_cp.api.item + _cp.params.id, function (item_data) {
			_cp.data.item = item_data;
			_cp.render_page(_cp.views.page, item_data);			
			_cp.load();
		});
	} else {
		_cp.render_page(_cp.views.page, '');
		_cp.load();
	}
};

_cp.load = function () {
	//if ($('#txt_id_circle_select').val() === '') $('#txt_name_circle_select').val('All Circles')
	//if ($('#txt_id_dist_select').val() === '') $('#txt_name_dist_select').val('All Districts')
		
	_app.get('/fe/app/00/lib/data/districts.json?2', function (loc_data) {
			const activeCircles = loc_data.circles.filter(circle => circle.active === "Y");
			circle_select.init(activeCircles, 'All Circles', 'code', 'name', ':auto');
			_cp.on.filter_district();
		});
				
	_app.bind_event('#btnCancel', 'click', _cp.on.Cancel);
	_app.bind_event('#btnSave', 'click', _cp.on.Save);	
	_app.bind_event('#sel_circle_select', 'change', _cp.on.filter_district);
	_app.bind_event('#sel_otype', 'change', _cp.on.filter_mc);
	
};

//////////////////////////////////// Define all the custom events  ////////////////////

_cp.on.filter_mc = function(){
	const sel_otype = $("#sel_otype").val();
	//Based on otype, filter and set the MC - Managing Centers
	if (sel_otype === 'NC') mc_type = 'TC'	
	if (sel_otype === 'DA') mc_type = 'NC'
	if (sel_otype === 'IA') mc_type = 'DA'
	
	_app.get('/be/app/00/api/mod01/org/?org_type=' + mc_type, function (center_data) {
		_app.log(center_data)
		if (sel_otype === 'NC'){
			part_select.init(center_data.orgs, 'None', '_id', 'org_name', ':auto');
			$('#part_select').disabled = true;
		}
		else
			part_select.init(center_data.orgs, '', '_id', 'org_name', ':auto');
	});

}
_cp.on.filter_district = function(){
	
	const sel_circle = $("#sel_circle_select").val();

	_app.get('/fe/app/00/lib/data/districts.json?2', function (loc_data) {
		const circle = loc_data.circles.find(c => c.code === sel_circle);
		const activeDistricts = circle && Array.isArray(circle.districts) ? circle.districts.filter(d => d.active && d.active === "Y"): [];	
		dist_select.init(activeDistricts, 'All Districts', 'code', 'name', ':auto');		

		if ($('#sel_dist_select').val() === null) dist_select.set('')
	});	
}

_cp.on.Cancel = function(){
	_app.nav_page('space.org_lst');
}

_cp.on.Save = function() {
	
	//if ($('#sel_circle_select').val() === null) circle_select.set('')
	//if ($('#sel_dist_select').val() === null) dist_select.set('')
	//if ($('#sel_part_select').val() === null) part_select.set('')
	
	var form = $('#form_org')[0];
    if (!form.checkValidity()) {
        form.reportValidity();
        return false; 
    }

	_j = _app.form_json($('#form_org'))
	_app.log(_j)
	
    _app.post_form($('#form_org'), _cp.api.item + _cp.params.id, function(resp) {
		_app.nav_page('space.org_lst');
    });
    
    return false; 
}

_cp.init();
