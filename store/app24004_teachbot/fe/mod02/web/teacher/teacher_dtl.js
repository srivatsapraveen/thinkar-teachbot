_cp = _app.curr_page
_cp.init = function(){
	_cp.views.page = './fe/app/24004/mod02/web/teacher/teacher_dtl.htm';
	_cp.api.item = '/be/app/24004/api/mod02/teacher/';
	
	//If params then it is in EDIT mode. Else Add mode.
	if (_cp.params !== '' && _cp.params !== 'bulk'){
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

_cp.load = function(){
	_app.get('/be/app/24004/api/mod01/grade/', function(data){
		_cp.data.grades =data.grades
		filter_grade.init(_cp.data.grades,'Select a Grade','_id','title',':auto')
	});
	_cp.loadMode();
	_app.bind_event('#btnCancel','click',_cp.on.Cancel);
	_app.bind_event('#btnSave','click',_cp.on.Save);
	
    _app.bind_event('#txt_email', 'change', _cp.on.chkEmail);
    _app.bind_event('#txt_phone', 'change', _cp.on.chkPhone);
	_app.bind_event('#btnBulkUpload','click',_cp.on.BulkUpload);

	
}

_cp.loadMode = function(){

    // Single mode
    if (_cp.params == ''){
        $('#single_section').show();
        $('#bulk_section').hide();
        $('#btnSave').show();
        return;
    }

    // Ignore other edit modes
    if (_cp.params != 'bulk'){
        return;
    }

    // Bulk mode
    $('#single_section').hide();
    $('#bulk_section').show();
    $('#btnSave').hide();

    const fixedHeader = 'display_name,email,phone,pwd';
    const textarea = $('#bulk_data')[0];

    // Ensure fixed header exists
    let lines = (textarea.value || '').split('\n');

    if (lines.length === 0 || lines[0] !== fixedHeader){
        lines[0] = fixedHeader;
    }

    textarea.value = lines.join('\n');

    // Add blank line after header if needed
    if (textarea.value.trim() === fixedHeader){
        textarea.value += '\n';
    }

    // Cursor always below header
    setTimeout(function(){
        const pos = fixedHeader.length + 1;
        textarea.focus();
        textarea.selectionStart = pos;
        textarea.selectionEnd = pos;
    }, 0);

    $('#bulk_data')
        .off('.fixedHeader')

        // Prevent editing header row
        .on('keydown.fixedHeader', function(e){

            const headerEnd = fixedHeader.length;
            const pos = textarea.selectionStart;

            // Allow Ctrl/Cmd shortcuts
            if (e.ctrlKey || e.metaKey){

                // Ctrl+A selects only data rows
                if (e.key.toLowerCase() === 'a'){
                    e.preventDefault();

                    textarea.selectionStart = headerEnd + 1;
                    textarea.selectionEnd = textarea.value.length;
                }

                return;
            }

            // If cursor is in header row, move it below
            if (pos <= headerEnd){

                const allowed = [
                    'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
                    'Tab', 'Shift', 'Control', 'Alt', 'Home', 'End'
                ];

                if (
                    e.key === 'Backspace' ||
                    e.key === 'Delete' ||
                    e.key === 'Enter' ||
                    (!allowed.includes(e.key) && e.key.length === 1)
                ){
                    e.preventDefault();

                    textarea.selectionStart = headerEnd + 1;
                    textarea.selectionEnd = headerEnd + 1;
                }
            }
        })

        // Clicking header moves cursor below it
        .on('click.fixedHeader', function(){
            setTimeout(function(){
                const headerEnd = fixedHeader.length;

                if (textarea.selectionStart <= headerEnd){
                    textarea.selectionStart = headerEnd + 1;
                    textarea.selectionEnd = headerEnd + 1;
                }
            }, 0);
        })

        // Paste always goes below header
};

_cp.on.chkEmail = function() {
	//If user enters email and then makes it blank.
	if (txt_email.value == ''){
		if (txt_user_id.value !== ''){
			txt_user_id.value = '';
			txt_phone.value = '';
			txt_display_name.value = '';
			txt_pwd.value = '';
		}
		txt_display_name.readOnly = false;
		txt_pwd.readOnly = false;
	}
	else {
		_app.log('Checking if email exists');
		_app.get('/be/app/00/api/mod01/user/account/email/' + txt_email.value, function (user_data){
			if (user_data['exists'] == 'Y'){
				_app.log('email exists');
				txt_user_id.value = user_data.user['_id']
				txt_phone.value = user_data.user['phone']
				txt_display_name.value = user_data.user['display_name']
				txt_pwd.value = user_data.user['pwd']
				txt_display_name.readOnly = true;
				txt_pwd.readOnly = true;
			}
		});
	}
}

_cp.on.chkPhone = function() {

	//If user enters email and then makes it blank.
	if (txt_phone.value == ''){
		if (txt_user_id.value !== ''){
			txt_user_id.value = '';
			txt_email.value = '';
			txt_display_name.value = '';
			txt_pwd.value = '';
		}
		txt_display_name.readOnly = false;
		txt_pwd.readOnly = false;
	}
	else {
		_app.log('Checking if phone exists');
		_app.get('/be/app/00/api/mod01/user/account/phone/' + txt_phone.value, function (user_data){
			if (user_data['exists'] == 'Y'){
				_app.log('phone exists');
				txt_user_id.value = user_data.user['_id']
				txt_email.value = user_data.user['email']
				txt_display_name.value = user_data.user['display_name']
				txt_pwd.value = user_data.user['pwd']
				txt_display_name.readOnly = true;
				txt_pwd.readOnly = true;
			}
		});
	}
}

_cp.on.Cancel = function(){
	_app.nav_page('store.teacher_lst');
	return false;
}

_cp.on.Save = function(){
	var form = $('#teacher_form')[0];
	if(!form.checkValidity()) {
		form.reportValidity();
		return false;
	}
	
	_j = _app.form_json($('#teacher_form'))
	_app.log(_j)
	
	
	_app.post_form($('#teacher_form'), _cp.api.item + _cp.params, function(resp){
		_app.nav_page('store.teacher_lst');
	});
	
	return false;
}

_cp.on.BulkUpload = function () {

    let text = $('#bulk_data').val().trim();

    if (!text) {
        _app.show('Please paste data');
        return;
    }

    let rows = text.split('\n')
        .map(r => r.trim())
        .filter(r => r !== '');

    if (rows.length <= 1) {
        _app.show('No data found');
        return;
    }

    // max 100 records excluding header
    if (rows.length - 1 > 100) {
        _app.show('Maximum 100 records allowed');
        return;
    }

    const fixedHeader = 'display_name,email,phone,pwd';
    const headers = fixedHeader.split(',');

    let data = [];
    let errors = [];
    let errorMap = {};

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[0-9]{10}$/;
    const allowedGender = ['M', 'F', 'O'];

    for (let i = 1; i < rows.length; i++) {

        let originalRow = rows[i];

        // remove previous error line if edited
        let cleanRow = originalRow.replace(/^❌\s*\[.*?\]\s*/, '');

        let values = cleanRow.split(',').map(v => v.trim());

        let displayRow = i + 1;
        let rowErrors = [];

        // must contain exactly 5 values now
        if (values.length !== headers.length) {
            rowErrors.push(`Expected ${headers.length} values, found ${values.length}`);
        }

        let obj = {};

        for (let j = 0; j < headers.length; j++) {
            obj[headers[j]] = values[j] || '';
        }

        // display name required
        if (!obj.display_name) {
            rowErrors.push('Display name is required');
        } else if (obj.display_name.length > 50) {
            rowErrors.push('Display name cannot exceed 50 characters');
        }

        // either email or phone required
        if (!obj.email && !obj.phone) {
            rowErrors.push('Either email or phone is required');
        }

        // validate email if present
        if (obj.email && !emailRegex.test(obj.email)) {
            rowErrors.push('Invalid email');
        }

        // validate phone if present
        if (obj.phone && !phoneRegex.test(obj.phone)) {
            rowErrors.push('Phone must be 10 digits');
        }

        // password optional but minimum 4 chars if present
        if (obj.pwd && obj.pwd.length < 4) {
            rowErrors.push('Password must be at least 4 characters');
        }

        // gender required
		// if (!obj.gender) {
			// rowErrors.push('Gender is required');
		// } else {
			// obj.gender = obj.gender.toUpperCase();

			// if (!allowedGender.includes(obj.gender)) {
				// rowErrors.push('Gender must be M, F or O');
			// }
		// }

        if (rowErrors.length > 0) {
            errorMap[i] = {
                errors: rowErrors,
                row: cleanRow
            };

            errors.push(`Row ${displayRow}: ${rowErrors.join(', ')}`);
            continue;
        }

        rows[i] = cleanRow;

        data.push({
            display_name: obj.display_name,
            email: obj.email,
            phone: obj.phone,
            pwd: obj.pwd,
            // gender: obj.gender,

            org_id: $('#org_id').val(),
            org_name: $('#org_name').val(),

            circle_id: $('#circle_id').val(),
            circle_name: $('#circle_name').val(),

            district_id: $('#district_id').val(),
            district_name: $('#district_name').val(),

            hub_id: $('#hub_id').val(),
            hub_name: $('#hub_name').val(),

            org_partner_id: $('#partner_id').val(),
            org_partner_name: $('#partner_name').val(),

            role_id: "MEMBER",
            role_name: "Member",
            app_role_id: "TEACHER",
            app_role_name: "Teacher"
        });
    }

    // rebuild textarea with current errors
    let newText = rows.map((line, index) => {

        if (index === 0) {
            return line;
        }

        if (errorMap[index]) {
            return `❌ [${errorMap[index].errors.join(' | ')}] ${errorMap[index].row}`;
        }

        return line;

    }).join('\n');

    $('#bulk_data').val(newText);

    if (errors.length > 0) {
        _app.show(errors.join('\n'));
        return;
    }

    _app.post(
        '/be/app/24004/api/mod02/teacher/bulk/',
        JSON.stringify(data),
        function (resp) {
            alert('Bulk upload successful');
            _app.nav_page('store.teacher_lst');
        }
    );
};


_cp.init();
