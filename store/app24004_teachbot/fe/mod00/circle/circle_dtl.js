_cp = _app.curr_page

_cp.init = function(){
	_cp.views.page = './fe/app/24004/mod00/circle/circle_dtl.htm';	
	_cp.api.item = '/be/app/24004/api/mod00/circle/'
	_app.log(_cp.params);	
	if (_cp.params !== ''){
		_app.get(_cp.api.item + _cp.params, function(item_data){
			_cp.render_page(_cp.views.page,item_data);
			_cp.load();			
		});
	}
	else{
		_cp.render_page(_cp.views.page,'');		
		_cp.load();			
	}	
}

//SAVE & CANCEL BTN BUTTONS 
_cp.load = function(){	
	$('#partner_id').val(_app.curr_ses.user['org_id']);
	$('#partner_name').val(_app.curr_ses.user.members[0].org_name);
	
	_app.get('/fe/app/00/lib/data/districts.json?2', function (loc_data) {
			const activeCircles = loc_data.circles.filter(circle => circle.active === "Y");
			circle_select.init(activeCircles, 'Select a Circles', 'code', 'name', ':auto');
		});
	
	if (_cp.params !== '') {
		_filter = '?partner_id=' + _app.curr_ses.user['org_id'];
		_app.get('/be/app/24004/api/mod00/library/'+_filter, function(data) {		
			_cp.data.libraries = data.libraries;
			category.init([], 'Select a Catalog--', '_id', 'catalog_name', ':auto'); 
		});
		$("#sel_circle_select").prop("disabled", true);
		$("#btnSave").hide();
		
    }
	 $('#sel_lang').val('');
	_app.bind_event('#sel_language', 'change', _cp.on.Language);
    _app.bind_event('#btnCancel','click',_cp.on.Cancel);
    _app.bind_event('#btnSave','click',_cp.on.Save);   
}

//Language
_cp.on.Language = function() {
    let lang = $('#sel_language').val();
    if (!lang) {
        // Clear catalog list if no language selected
        category.init([], '--Select a Catalog--', '_id', 'catalog_name', ':auto');
        return;
    }
    let list = _cp.data.libraries.filter(lib => lib.language_id == lang);
    category.init(list, '--Select a Catalog--', '_id', 'catalog_name', ':auto');
};


//CANCEL
_cp.on.Cancel = function(){
	_app.nav_page('store.circle_lst');
	return false;
}

//SAVE
_cp.on.Save = function(){
	var form = $('#circle_form')[0];
	if(!form.checkValidity()) {
		form.reportValidity();
		return false;
	}
	
	_j = _app.form_json($('#circle_form'))
	_app.log(_j)
	
	_app.post_form($('#circle_form'), _cp.api.item + (_cp.params || ''), function(resp){
	_app.nav_page('store.circle_lst');
	});
	return false;
}

//Add Catalog
_cp.on.AddCatalog = function() {
    var langId = $('#sel_language').val();
    var catId = $('#sel_category').val();
    if (!langId || !catId) return; 
    var circleId = _cp.params;
    var catData = {
        catalog_id: catId,
        catalog_name: $('#sel_category option:selected').text(),
        language_id: langId,
        language_name: $('#sel_language option:selected').text()
    };
    _app.log("catData:", catData);

    _app.post('/be/app/24004/api/mod00/circle/' + circleId + '/catalog', 
        JSON.stringify(catData), 
        function(response) {
            _cp.init();
        }
    );
};

//Delete Catalog
_cp.on.removeCatalog = function (catalogId) {
    if (!_cp.params) {
        _app.log('Error: Participant ID is missing.');
        return false;
    }

    let _url = '/be/app/24004/api/mod00/circle/' + _cp.params + '/catalog/' + catalogId;
    _app.del(_url, function (response) {
        // _app.nav_page('store.circle_dtl', _cp.params);
		_cp.init();
    });
    return false;
};

// ADD LANGUAGE
_cp.on.Addlang = function() {
    var langId = $('#sel_lang').val();
    if (!langId || !langId) return; 
    var circleId = _cp.params;
    var langData = {
        lang_id: langId,
        lang_name: $('#sel_lang option:selected').text(),
    };
    _app.log("langData:", langData);

    _app.post('/be/app/24004/api/mod00/circle/' + circleId + '/language', 
        JSON.stringify(langData), 
        function(response) {
            _cp.init();
        }
    );
};

// REMOVE LANGUAGE
_cp.on.removeLanguage = function (langId, btn) {
    if (!_cp.params) {
        _app.log('Error: Circle ID missing.');
        return false;
    }
    _cp.api.item = '/be/app/24004/api/mod00/circle/' + _cp.params + '/language/' + langId;
    _app.del(_cp.api.item, function () {
        // $(btn).closest('tr').remove(); 
		_cp.init();
    });
    return false;
};


_cp.init();
