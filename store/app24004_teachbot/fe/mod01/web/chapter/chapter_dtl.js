_cp = _app.curr_page


_cp.init = function(){
	_cp.views.page = './fe/app/24004/mod01/web/chapter/chapter_dtl.htm';
	_cp.api.item = '/be/app/24004/api/mod01/chapter/';
	
	//If params then it is in EDIT mode. Else Add mode.
	if (_cp.params !== ''){
		_app.get(_cp.api.item + _cp.params, function(item_data){
			_cp.render_page(_cp.views.page,item_data);
			_cp.on.filter_list();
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
	id=_app.curr_ses.app.curr_book.book_id
	_app.get('/be/app/24004/api/mod01/book/'+id, function(book_data){	
		_app.log(book_data)
		$('#book_id').val(book_data._id)
		$('#txt_book_name').val(book_data.title)
		$('#subject_id').val(book_data.subject_id)
		$('#txt_subject_name').val(book_data.subject_name)
		$('#grade_id').val(book_data.grade_id)
		$('#txt_grade_name').val(book_data.grade_name)

		//$('#book_name').text(book_data.title)
		
		// grade.set(book_data.grade_id);
		// subject.set(book_data.subject_id);
    });
	
	$('#sel_grade').prop('disabled', true);
	$('#sel_subject').prop('disabled', true);
 	
	_app.bind_event('#btnCancel','click',_cp.on.Cancel);
	_app.bind_event('#btnSave','click',_cp.on.Save);
	_app.bind_event('#uploadOtherFiles','click',_cp.on.Save_otherfile);
	_app.bind_event('#sel_book','change',_cp.on.SelectBook);

	_app.bind_event('.btnUpload','click',_cp.on.SelectFile);
	_app.bind_event('.btnDelete','click',_cp.on.DeleteFile);
	_app.bind_event('.fileUpload','change',_cp.on.UploadFile);
	$('#otherFileType').change(function() {
		let type = $(this).val();
		let accept = "";

		if (type === "Document") accept = ".pdf";
		if (type === "Notes") accept = ".md";
		if (type === "Video") accept = "video/mp4";
		if (type === "Image") accept = "image/*";

		$('#otherFilesUpload').attr('accept', accept);
	});
	//$(".btnUpload").on("click", _cp.on.UploadFile);
	//$(".btnDelete").on("click", _cp.on.DeleteFile);
	
	// _cp.on.SetFile('d');_cp.on.SetFile('v');_cp.on.SetFile('n');
	
	// $('#doc, #video, #markdown').on('paste', function() {
		// let self = this;
		// let type = self.id === 'doc' ? 'doc' : (self.id === 'video' ? 'video' : 'notes');
		// setTimeout(function() {
			// let result = _cp.on.ValidateFieldURL($(self).val(), type);
			// if (!result.valid) {
				// _app.show(result.msg);
			// }
		// }, 50);
	// });
	
	_cp.on.SetFile('d');_cp.on.SetFile('v');_cp.on.SetFile('n');_cp.on.SetFile('o');   // add 'o'

	$('#otherFileType').change(function() {
		let type = $(this).val();
		let accept = "";

		if (type === "Document") accept = ".pdf";
		if (type === "Notes") accept = ".md";
		if (type === "Video") accept = "video/mp4";
		if (type === "Image") accept = "image/*";

		$(".fileUpload[data-group='o']").attr('accept', accept);   // target the group's file input
	});
	
	$('#otherFileUpload').on('paste', function() {
	setTimeout(function() {
		let typeMap = { 'Document':'doc', 'Video':'video', 'Notes':'notes', 'Image':'image' };
		let type = typeMap[$('#otherFileType').val()] || '';
		let result = _cp.on.ValidateFieldURL($('#otherFileUpload').val(), type);
		if (!result.valid) _app.show(result.msg);
	}, 50);
	});
	
	// $('#video').on('input paste', function() {
		// setTimeout(function() {
			// let val = $('#video').val().trim();
			
			// //If iframe pasted, extract src URL only
			// let srcMatch = val.match(/src=["']([^"']+)["']/);
			// if (srcMatch) {
				// $('#video').val(srcMatch[1]);
				// _cp.on.SetFile('v');
			// }
			
			// //If still contains < or >, clear it completely
			// if ($('#video').val().indexOf('<') !== -1) {
				// $('#video').val('');
				// _cp.on.SetFile('v');
				// _app.show("Please paste a video URL, not an iframe embed code.");
			// }
		// }, 50);
	// });
}


// Validation helper for URL fields
_cp.on.ValidateFieldURL = function(val, type) {
    val = val.trim();
    
    if (val === '') return { valid: true, msg: '' };
    
    if (!/^https?:\/\//i.test(val)) {
        return { valid: false, msg: 'URL must start with http:// or https://' };
    }
	if (/["'<>]/.test(val)) {
		return { valid: false, msg: 'URL contains invalid characters.' };
	}
    
    try {
        new URL(val);
    } catch (e) {
        return { valid: false, msg: 'Please enter a valid URL.' };
    }
    
    // Field-specific checks
    if (type === 'doc' && !/\.pdf(\?.*)?$/i.test(val)) {
        return { valid: false, msg: 'Document URL must point to a .pdf file.' };
    }
    
    if (type === 'notes' && !/\.md(\?.*)?$/i.test(val)) {
        return { valid: false, msg: 'Notes URL must point to a .md file.' };
    }
    
    // Video: allow .mp4 OR YouTube/Vimeo links
    if (type === 'video') {
		let isMp4 = /^https?:\/\/[^\s"'<>]+\.mp4(\?[^\s"'<>]*)?$/i.test(val);
		let isYouTubeWatch = /^https?:\/\/(www\.)?youtube\.com\/watch\?v=[a-zA-Z0-9_-]{11}(&[^\s"'<>]*)?$/i.test(val);
		let isYouTubeEmbed = /^https?:\/\/(www\.)?youtube\.com\/embed\/[a-zA-Z0-9_-]{11}(\?[^\s"'<>]*)?$/i.test(val);
		let isYouTubeShort = /^https?:\/\/youtu\.be\/[a-zA-Z0-9_-]{11}(\?[^\s"'<>]*)?$/i.test(val);
		
		if (!isMp4 && !isYouTubeWatch && !isYouTubeEmbed && !isYouTubeShort) {
			return { valid: false, msg: 'Video URL must be a .mp4 file or a valid YouTube link.' };
		}
	}
		// Image: must point to an image file
	if (type === 'image') {
		let isImg = /\.(jpg|jpeg|png|gif|webp|svg)(\?.*)?$/i.test(val);
		if (!isImg) {
			return { valid: false, msg: 'Image URL must point to an image file.' };
		}
	}
		
    return { valid: true, msg: '' };
};

_cp.on.SetFile = function(groupId){
	let $group = $(".input-group[data-group='" + groupId + "']");

	if ($group.find(".txtURL").val() === ''){
		$group.find(".btnDelete").hide();
		$group.find(".chkY").hide();
		$group.find(".btnUpload").show();
		$group.find(".chkN").show();
	}		
	else{
		$group.find(".btnDelete").show();
		$group.find(".chkY").show();
		$group.find(".btnUpload").hide();
		$group.find(".chkN").hide();
	}
}

_cp.on.SelectFile = function () {
	let groupId = $(this).data("group"); 
	let $group = $(".input-group[data-group='" + groupId + "']");
	//let $group = $(this).closest(".input-group");
	$group.find(".fileUpload").click();	
}
_cp.on.UploadFile = function () {
	let groupId = $(this).data("group"); 
	let $group = $(".input-group[data-group='" + groupId + "']");
	//alert(groupId);
	//let $group = $(this).closest(".input-group");
	const img_file = $group.find(".fileUpload")[0].files[0]; 
	if (img_file) {
		$group.find(".txtURL").val('Uploading file....');
		//alert(groupId + ' : ' +img_file.name);
        const uniqueFileName = xUtils.getGUID() + '/' + img_file.name; 
		//alert(uniqueFileName);
        var formData = new FormData();
        //const uniqueFileName = tid + '/' + fileInput.name; 
        formData.append('file', img_file, uniqueFileName);

        _app.post_file('/be/app/24004/upload/', formData, function(resp) {
			if (resp["success"] === "Y"){
				//$('#imageUrl').val(resp["blob_url"])
				$group.find(".txtURL").val(resp["blob_url"]);
				//_cp.on.PreviewFile();
			}
        }, function(err) {
            _app.log('File upload failed:', err); // Handle upload error
        });
	}	
	_cp.on.SetFile(groupId);
	return false;
}

_cp.on.DeleteFile = function () {
	let groupId = $(this).data("group"); 
	let $group = $(".input-group[data-group='" + groupId + "']");
	//let $group = $(this).closest(".input-group");
	$group.find(".txtURL").val('').trigger('change');
	_cp.on.SetFile(groupId);
	return false;
}


//CANCEL
_cp.on.Cancel = function(){
	_app.nav_page('store.chapter_lst');
	return false;
}

//SAVE
_cp.on.Save = function(){
	
	var form = $('#chapter_form')[0];
	if(!form.checkValidity()) {
		form.reportValidity();
		return false;
	}
	
	// Block save if any URL field is invalid
	let fields = [
		{ sel: '#doc', label: 'Document', type: 'doc' },
		{ sel: '#video', label: 'Video', type: 'video' },
		{ sel: '#markdown', label: 'Notes', type: 'notes' }
	];

	for (let f of fields) {
		let result = _cp.on.ValidateFieldURL($(f.sel).val(), f.type);
		if (!result.valid) {
			_app.show(f.label + ': ' + result.msg);
			$(f.sel).focus();
			return false;
		}
	}
	
	_app.post_form($('#chapter_form'), _cp.api.item + _cp.params, function(resp){
		_app.nav_page('store.chapter_lst');
	});	
	return false;
}


// Otherfile upload code
_cp.on.upload_otherfile = function(tid, fileInput) {
	var formData = new FormData();
	const uniqueFileName = tid + '/' + fileInput.name; 
	formData.append('file', fileInput, uniqueFileName);

	_app.post_file('/be/app/24004/upload/', formData, function(resp) {
		_app.log("File " + fileInput.name + " uploaded successfully!");
		// _app.nav_page('store.chapter_lst');
	}, function(err) {
		_app.log('File upload failed:', err);
	});   
};


// _cp.on.Save_otherfile = function() {

    // var fileType = document.getElementById("otherFileType").value;
    // var fileTitle = document.getElementById("otherFileTitle").value;
    // var fileInput = document.getElementById("otherFilesUpload");
    // var file = fileInput.files[0];
    // var fileName = file ? file.name : null;

    // if (!fileType || !fileTitle || !file) {
        // _app.show("Please select type, enter title, and choose a file");
        // return;
    // }

    // $('#uploadOtherFiles').prop('disabled', true).text('Uploading...');
    // $('body').css('pointer-events', 'none'); // prevent clicks

    // let ext = fileName.split('.').pop().toLowerCase();

    // if (fileType === "Document" && ext !== "pdf") {
        // _app.show("Only PDF files are allowed for Document");
        // resetUploadState();
        // return;
    // }

    // if (fileType === "Notes" && ext !== "md") {
        // _app.show("Only .md files are allowed for Notes");
        // resetUploadState();
        // return;
    // }

    // if (fileType === "Video" && ext !== "mp4") {
        // _app.show("Only .mp4 files are allowed for Video");
        // resetUploadState();
        // return;
    // }

    // var uploadData = {
        // type: fileType,
        // title: fileTitle,
        // file: fileName
    // };

    // _app.post(
        // '/be/app/24004/api/mod01/chapter/' + _cp.params + '/otherfile',
        // JSON.stringify(uploadData),
        // function(response) {

            // _cp.on.upload_otherfile(_cp.params, file);

            // setTimeout(function(){
                // _cp.on.filter_list();
                // _cp.on.resetUploadState();
                // _cp.on.clearOtherFileInputs(); // clear inputs
            // }, 800);
        // },
        // function(){
            // resetUploadState();
        // }
    // );
// };


_cp.on.Save_otherfile = function() {
	var fileType  = $('#otherFileType').val();
	var fileTitle = $('#otherFileTitle').val().trim();
	var fileUrl   = $('#otherFileUpload').val().trim();

	if (!fileType || !fileTitle || !fileUrl) {
		_app.show("Please select type, enter title, and provide a file (upload or paste a link)");
		return false;
	}

	// Extension check based on type (works for both uploaded blob URL and pasted link)
	let cleanUrl = fileUrl.split('?')[0];
	let ext = cleanUrl.split('.').pop().toLowerCase();

	if (fileType === "Document" && ext !== "pdf") {
		_app.show("Only PDF files/links are allowed for Document");
		$('#otherFileUpload').focus();
		return false;
	}

	if (fileType === "Notes" && ext !== "md") {
		_app.show("Only .md files/links are allowed for Notes");
		$('#otherFileUpload').focus();
		return false;
	}

	if (fileType === "Video") {
		let isYouTube = /youtube\.com|youtu\.be/i.test(fileUrl);
		if (ext !== "mp4" && !isYouTube) {
			_app.show("Only .mp4 files/links or YouTube links are allowed for Video");
			$('#otherFileUpload').focus();
			return false;
		}
	}

	if (fileType === "Image" && !['jpg','jpeg','png','gif','webp','svg'].includes(ext)) {
		_app.show("Only image files/links are allowed for Image");
		$('#otherFileUpload').focus();
		return false;
	}

	// Structural URL validation (protocol, invalid chars, well-formed, etc.)
	let typeMap = { 'Document': 'doc', 'Video': 'video', 'Notes': 'notes', 'Image': 'image' };
	let result = _cp.on.ValidateFieldURL(fileUrl, typeMap[fileType]);
	if (!result.valid) {
		_app.show(result.msg);
		$('#otherFileUpload').focus();
		return false;
	}

	$('#uploadOtherFiles').prop('disabled', true).text('Saving...');

	var uploadData = {
		type: fileType,
		title: fileTitle,
		file: fileUrl
	};

	_app.post(
		'/be/app/24004/api/mod01/chapter/' + _cp.params + '/otherfile',
		JSON.stringify(uploadData),
		function(response) {
			_cp.on.filter_list();
			_cp.on.resetUploadState();
			_cp.on.clearOtherFileInputs();
		},
		function(){
			_cp.on.resetUploadState();
		}
	);
	return false;
};


_cp.on.resetUploadState = function (){
	$('#uploadOtherFiles').prop('disabled', false).html('<i class="bi bi-upload me-1"></i> Upload');
}

_cp.on.clearOtherFileInputs = function (){
	$('#otherFileType').val('');
	$('#otherFileTitle').val('');
	$('#otherFileUpload').val('');   // ← changed
	_cp.on.SetFile('o');
}

_cp.on.remove_otherfile = function (id) {
    let _url = '/be/app/24004/api/mod01/chapter/' + _cp.params + '/otherfile/' + id;
    _app.del(_url, function (response) {
		_cp.on.filter_list();
    });
    return false;
};

_cp.on.filter_list = function(){
    _app.get(_cp.api.item + _cp.params, function( data ) {	
		_app.log('-----data-----');
		_app.log(data.otherfiles);
		_cp.render_view(_cp.views.tableView,data, 'x-otherfiles');
		_cp.table = _cp.display_table('#tbl_otherfiles');
	});	
};

_cp.views.tableView = `
<div class="table-responsive">
	<table class="table table-sm table-striped w-100" id="tbl_otherfiles" style="table-layout: auto;">
	  
	  <thead>
		<tr>
		  <th style="width:15%">Type</th>
		  <th style="width:25%">Title</th>			  
		  <th style="width:40%">File</th>			  
		  <th class="text-center" style="width:20%">Actions</th>
		</tr>
	  </thead>

	  <tbody>
	  
	  {% for item in otherfiles %}
		<tr>
		  <td class="align-middle">{{item.type}}</td>

		  <td class="align-middle text-wrap">
			{{item.title}}
		  </td>

		  <td class="align-middle text-break">
			{{item.file}}
		  </td>
		 
		  <td class="text-center align-middle">
			<button type="button" 
				class="btn btn-danger btn-sm"
				onclick='_cp.on.remove_otherfile("{{item._id}}");'>
				<i class="bi bi-trash"></i> Delete
			</button>
		  </td>
		</tr>
	  {% endfor %}

	  </tbody>
	</table>
</div>
`;

_cp.init();
