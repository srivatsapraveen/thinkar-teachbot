_cp = _app.curr_page;

_cp.init = function(){

	_cp.views.page = './fe/app/24004/mod03/web/export/dtl_export.htm';	
	_cp.api.list = '/be/app/24004/activities/logs/';

	_cp.render_page(_cp.views.page,'');

	if (_app.curr_ses.user.role_id == 'MEMBER'){
		return;   // just stop here
	}

	// Only for Admin/Staff
	_cp.on.load();

	_app.bind_event('#exportCSV','click',_cp.on.export_csv);
	_app.bind_event('#exportJSON','click',_cp.on.export_json);
	_app.bind_event('#collectionSelect','change',_cp.on.coll_change);
	_cp.on.coll_change();
};

_cp.on.load = function(){
	
	// var today = new Date();
    // var formattedDate = today.toISOString().split('T')[0]; 
    // $('#fromDate').val(formattedDate);
	var today = new Date();
	var formattedDate = today.toISOString().split('T')[0]; 

	$('#fromDate').val(formattedDate);
	$('#fromDate').attr('max', formattedDate);
	
	//Load the catalogs into the combo
	_filter = '?partner_id=' + _app.curr_ses.user.org_id
	_filter += '&lib=' + $('#sel_cat_type').val()
	_app.get('/be/app/24004/api/mod00/library/'+_filter, function(data) {
		_app.log('library...')
		_app.log(data)
		const librariesName = data.libraries.map(item => ({
			...item,
			display_name: `${item.catalog_name} - ${item.language_name || ''}`
		}));
		catSelect.init(librariesName, '', '_id', 'display_name', ':auto');				
		catSelect.set(librariesName[0]['_id'])		
	});
	
}

_cp.on.coll_change = function(){
	let val = $("#collectionSelect").val();
	if (val === "activity_log" || val === "engagement_log") {
		$(".logFilters").show();
		$(".catFilters").hide();
		$("#exportCSV").show();
	} else if (val === "catalogs"){
		$(".catFilters").show();
		$(".logFilters").hide();
		$("#exportCSV").hide();
	} else {
		$(".catFilters").hide();
		$(".logFilters").hide();
		$("#exportCSV").show();
	}	
}

_cp.on.export_csv = function(){ _cp.on.export_data('csv');}
_cp.on.export_json = function(){ _cp.on.export_data('json');}

_cp.on.export_data = function(file_type){
	let collection = $("#collectionSelect").val();
	//let params = { collection: collection };

	_filter = "?org_id=" + _app.curr_ses.user['org_id']
	_filter += "&file_type=" + file_type
	_filter += "&coll_name=" + collection
	
	if (collection === "activity_log" || collection === "engagement_log") {
		_filter += "&from_date=" + $("#fromDate").val()
		_filter += "&dur=" + $("#durationDays").val()		
	}

	if (collection === "catalogs") {
		// _app.msg($("#sel_catSelect").val())
		_filter += "&cat_id=" + $("#sel_catSelect").val()
		
	}
	
	
	window.open('/be/app/24004/export/'+_filter, "_blank");
	/*
	alert(_filter);
	$("#statusArea").html("<p>Export started. Please wait...</p>");
	_app.get('/be/app/24004/export/'+_filter, function(data) {
		$("#statusArea").html("<p>Export data ready. Downloading...</p>");
	});
	*/
	
}
	

_cp.init();