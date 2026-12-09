_cp = _app.curr_page

_cp.init = function(){
	_cp.views.page = './fe/app/24004/mod01/web/book/book_dtl.htm';
	_cp.api.item = '/be/app/24004/api/mod01/book/';
	
	//If params then it is in EDIT mode. Else Add mode.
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

//FILTER
_cp.load = function(){
	//Users can add books to any catalog of the ORG.
	//If user has a circle, they can ONLY add books to the catalog of that CIRCLE.
	_filter = '?partner_id=' + _app.curr_ses.app.staff.org_id;
	_filter += '&lib=ORG'
	circle_id = _app.curr_ses.app.staff.circle_id
	
	//Grades and Subjects cannot be filtered by the Org as all Orgs can manage/maintain it.
	_app.get('/be/app/24004/api/mod01/grade/', function(data){
		_cp.data.grades = data.grades
		book_grade.init(_cp.data.grades,'Select a Grade...','_id','title',':auto')
			
		_app.get('/be/app/24004/api/mod01/subject/', function(data){
			_cp.data.subjects = data.subjects
			book_subject.init(_cp.data.subjects,'Select a Subject...','_id','title',':auto')
			
			if (_app.curr_ses.user.role_id !=='MEMBER' && !circle_id){				
				_app.get('/be/app/24004/api/mod00/library/'+_filter, function(data) {
					_app.log('library...')
					_app.log(data)
					_cp.data.libraries = data.libraries;
					// catalog.init(_cp.data.libraries, '--Select a Catalog--', '_id', 'catalog_name', ':auto');
					const librariesName = _cp.data.libraries.map(item => ({
						...item,
						display_name: `${item.catalog_name} - ${item.language_name || ''}`
					}));
					book_catalog.init(librariesName, 'Select a Catalog--', '_id', 'display_name', ':auto');				
				});		
				
			}else{
				_filter += '&circle_id=' + _app.curr_ses.app.staff.circle_id
				_app.get('/be/app/24004/api/mod00/circle/info/'+ _filter, function(data) {
					_app.log('circle_id...')
					_app.log(data.librarys)
					_cp.data.libraries = data.librarys;
					// catalog.init(_cp.data.libraries, '--Select a Catalog--', '_id', 'catalog_name', ':auto');
					const librariesName = _cp.data.libraries.map(item => ({
						...item,
						display_name: `${item.catalog_name} - ${item.language_name || ''}`
					}));
					book_catalog.init(librariesName, 'Select a Catalog--', 'catalog_id', 'display_name', ':auto');				
				});				
			}
		});	
	});
	_app.bind_event('#btnCancel','click',_cp.on.Cancel);
	_app.bind_event('#btnSave','click',_cp.on.Save);

	_app.bind_event('.btnUpload','click',_cp.on.SelectFile);
	_app.bind_event('.btnDelete','click',_cp.on.DeleteFile);
	_app.bind_event('#fileUpload','change',_cp.on.UploadFile);
	_app.bind_event('#imageUrl','input',_cp.on.PreviewFile);
	// _app.bind_event('#imageUrl','paste',_cp.on.PreviewFile);

	_cp.on.SetFile();
	//_app.bind_event('#imageUrl','input',_cp.on.PreviewIMG);
	//_app.bind_event('#btnUpload','click',_cp.on.SelectIMG);
	//_app.bind_event('#fileUpload','change',_cp.on.UploadIMG);
	
}


_cp.on.SetFile = function(){
	if ($('#imageUrl').val() === ''){
		$('.btnDelete[data-group="d"]').hide();
		$('.chkY[data-group="d"]').hide();
		$('.btnUpload[data-group="d"]').show();
		$('.chkN[data-group="d"]').show();
	}		
	else{
		$('.btnUpload[data-group="d"]').hide();
		$('.chkN[data-group="d"]').hide();
		$('.btnDelete[data-group="d"]').show();
		$('.chkY[data-group="d"]').show();
	}
}

//CANCEL
_cp.on.Cancel = function(){
	_app.nav_page('store.book_lst');
	return false;
}

_cp.on.SelectFile = function(){
	const fileUpload = document.getElementById('fileUpload');
	fileUpload.click();
}


_cp.on.UploadFile = function(){
	const img_file = fileUpload.files[0]; 
	if (img_file) { 
        const uniqueFileName = xUtils.getGUID() + '/' + img_file.name; 
        var formData = new FormData();
        formData.append('file', img_file, uniqueFileName);

        _app.post_file('/be/app/24004/upload/', formData, function(resp) {
			if (resp["success"] === "Y"){
				$('#imageUrl').val(resp["blob_url"])
				_cp.on.PreviewFile();   // now also calls SetFile() internally
			}
        }, function(err) {
            _app.log('File upload failed:', err);
        });
	}
	else {
		_cp.on.SetFile();
	}
}


_cp.on.PreviewFile = function(){
	const input = document.getElementById('imageUrl'); 
	const previewImage = document.getElementById('previewImage');
	const url = input.value.trim(); 
	const is_valid = _cp.on.ValidateUrl();   // <-- called here

	if (url && is_valid) { 
		previewImage.src = url; 
		previewImage.style.display = 'block'; 
	} else { 
		previewImage.src = ''; 
		previewImage.style.display = 'none'; 
	}
	_cp.on.SetFile();
}

_cp.on.ValidateUrl = function(){
	const input = document.getElementById('imageUrl');
	const url = input.value.trim();

	if (url === ''){
		$('.chkY[data-group="d"]').hide();
		$('.chkN[data-group="d"]').hide();
		input.setCustomValidity('');
		return true; // empty is not "invalid", just empty
	}

	let is_valid = false;
	try {
		const parsed = new URL(url);
		is_valid = (parsed.protocol === 'http:' || parsed.protocol === 'https:');
	} catch(e) {
		is_valid = false;
	}

	if (is_valid){
		$('.chkY[data-group="d"]').show();
		$('.chkN[data-group="d"]').hide();
		input.setCustomValidity('');
	} else {
		$('.chkY[data-group="d"]').hide();
		$('.chkN[data-group="d"]').show();
		input.setCustomValidity('Please enter a valid URL (must start with http:// or https://)');
	}

	return is_valid;
}

_cp.on.DeleteFile = function(){
	//alert('deleting file..');
	$('#imageUrl').val('');
	_cp.on.PreviewFile();
}

_cp.on.Manage_chapters = function(book_id){
	// _app.msg(book_id)
	_app.nav_page('store.chapter_lst');
	return false;
}

//SAVE
_cp.on.Save = function(){
	var form = $('#book_form')[0];
	if(!form.checkValidity()) {
		form.reportValidity();
		return false;
	}
	
	_app.post_form($('#book_form'), _cp.api.item + _cp.params, function(resp){
		_app.nav_page('store.book_lst');
	});	
	return false;
}

// _cp.on.upload_file = function(tid, fileInput) {
    // if (fileInput) {
        // var formData = new FormData();
        // const uniqueFileName = tid + '/' + fileInput.name; 
        // formData.append('file', fileInput, uniqueFileName);

        // _app.post_file('/be/app/24004/upload/', formData, function(resp) {
            // _app.log("File " + fileInput.name + " uploaded successfully!");
            // _app.nav_page('store.book_lst'); // Redirect after success
        // }, function(err) {
            // _app.log('File upload failed:', err); // Handle upload error
        // });
    // } else {
        // _app.nav_page('store.book_lst'); // Redirect if no file
    // }
// }

_cp.init();
