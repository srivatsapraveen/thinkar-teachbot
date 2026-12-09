_cp = _app.curr_page

_cp.init = function(){
	_cp.views.page = './fe/app/24004/mod02/web/student/student_dtl.htm';
	_cp.api.item = '/be/app/24004/api/mod02/student/';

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
		_cp.data.grades = data.grades
		gradeid.init(_cp.data.grades,'Select a Grades...','_id','title',':auto')
	 });
	_cp.loadMode();
	_app.bind_event('#btnCancel','click',_cp.on.Cancel);
	_app.bind_event('#btnSave','click',_cp.on.Save);
	
    _app.bind_event('#txt_email', 'change', _cp.on.chkEmail);
    _app.bind_event('#txt_phone', 'change', _cp.on.chkPhone);
	_app.bind_event('#btnBulkStudentUpload','click',_cp.on.BulkStudentUpload);

	
}

_cp.loadMode = function () {

    // Single mode
    if (_cp.params == '') {
        $('#single_section').show();
        $('#bulk_section').hide();
        $('#btnSave').show();
        return;
    }

    // Edit mode
    if (_cp.params != 'bulk') {
        return;
    }

    // Bulk mode
    $('#single_section').hide();
    $('#bulk_section').show();
    $('#btnSave').hide();

    const fixedHeader = 'display_name,email,phone,pwd,gender(M/F/O),dob(YYYY-MM-DD)';
    const textarea = $('#bulk_student_data')[0];

    // Ensure header exists
    let lines = (textarea.value || '').split('\n');

    if (lines.length === 0 || lines[0] !== fixedHeader) {
        lines[0] = fixedHeader;
    }

    textarea.value = lines.join('\n');

    // Add one blank line after header if only header exists
    if (textarea.value.trim() === fixedHeader) {
        textarea.value += '\n';
    }

    // Put cursor below header
    setTimeout(function () {
        const pos = fixedHeader.length + 1;
        textarea.focus();
        textarea.selectionStart = pos;
        textarea.selectionEnd = pos;
    }, 0);

    $('#bulk_student_data')
        .off('.fixedHeader')

        // Prevent editing header
        .on('keydown.fixedHeader', function (e) {

            const headerEnd = fixedHeader.length;
            const pos = textarea.selectionStart;

            // Allow shortcuts
            if (e.ctrlKey || e.metaKey) {

                // Ctrl+A should select only rows below header
                if (e.key.toLowerCase() === 'a') {
                    e.preventDefault();

                    textarea.selectionStart = headerEnd + 1;
                    textarea.selectionEnd = textarea.value.length;
                }

                return;
            }

            // If cursor is inside header, move it below
            if (pos <= headerEnd) {

                const allowed = [
                    'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
                    'Tab', 'Shift', 'Control', 'Alt', 'Home', 'End'
                ];

                if (
                    e.key === 'Backspace' ||
                    e.key === 'Delete' ||
                    e.key === 'Enter' ||
                    (!allowed.includes(e.key) && e.key.length === 1)
                ) {
                    e.preventDefault();

                    textarea.selectionStart = headerEnd + 1;
                    textarea.selectionEnd = headerEnd + 1;
                }
            }
        })

        // Clicking inside header moves cursor below it
        .on('click.fixedHeader', function () {
            setTimeout(function () {
                const headerEnd = fixedHeader.length;

                if (textarea.selectionStart <= headerEnd) {
                    textarea.selectionStart = headerEnd + 1;
                    textarea.selectionEnd = headerEnd + 1;
                }
            }, 0);
        })

        // Prevent deleting/replacing header while pasting
        .on('paste.fixedHeader', function () {
            setTimeout(function () {

                let currentLines = textarea.value.split('\n');

                if (currentLines[0] !== fixedHeader) {
                    currentLines[0] = fixedHeader;
                    textarea.value = currentLines.join('\n');
                }
            }, 0);
        });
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
	_app.nav_page('store.student_lst');
	return false;
}

_cp.on.Save = function(){
	var form = $('#student_form')[0];
	if(!form.checkValidity()) {
		form.reportValidity();
		return false;
	}
	
	
	_j = _app.form_json($('#student_form'))
	_app.log(_j)
	
	_app.post_form($('#student_form'), _cp.api.item + _cp.params, function(resp){
		_app.nav_page('store.student_lst');
	});
	
	return false;
}

_cp.on.BulkStudentUpload = function () {

    let text = $('#bulk_student_data').val().trim();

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

    // max 100 student rows excluding header
    if (rows.length - 1 > 100) {
        _app.show('Maximum 100 records allowed');
        return;
    }

    // only these fields come from UI
    const fixedHeader = 'display_name,email,phone,pwd,gender,dob';
    const headers = fixedHeader.split(',');

    let data = [];
    let errors = [];
    let errorMap = {};

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[0-9]{10}$/;
    const dobRegex = /^\d{4}-\d{2}-\d{2}$/; // YYYY-MM-DD
    const allowedGender = ['M', 'F', 'O'];

    for (let i = 1; i < rows.length; i++) {

        let originalRow = rows[i];

        // remove previous error marker before re-validating
        let cleanRow = originalRow.replace(/^❌\s*\[.*?\]\s*/, '');

        let values = cleanRow.split(',').map(v => v.trim());

        let displayRow = i + 1;
        let rowErrors = [];

        // must contain exactly 6 values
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

        // validate email if entered
        if (obj.email && !emailRegex.test(obj.email)) {
            rowErrors.push('Invalid email');
        }

        // validate phone if entered
        if (obj.phone && !phoneRegex.test(obj.phone)) {
            rowErrors.push('Phone must be 10 digits');
        }

        // password optional but validate if entered
        // if (obj.pwd && obj.pwd.length < 4) {
            // rowErrors.push('Password must be at least 4 characters');
        // }

        // gender required and only M/F/O
         // gender validation
        if (!obj.gender) {
            rowErrors.push('Gender is required');
        } else {
            obj.gender = obj.gender.toUpperCase();

            if (!allowedGender.includes(obj.gender)) {
                rowErrors.push('Gender must be M, F or O');
            }
        }

        // ✅ DOB OPTIONAL
        if (obj.dob) {
            if (!dobRegex.test(obj.dob)) {
                rowErrors.push('DOB must be in YYYY-MM-DD format');
            } else {
                let dobDate = new Date(obj.dob);

                if (isNaN(dobDate.getTime())) {
                    rowErrors.push('Invalid DOB');
                }
            }
        }

        if (rowErrors.length > 0) {

            errorMap[i] = {
                errors: rowErrors,
                row: cleanRow
            };

            errors.push(`Row ${displayRow}: ${rowErrors.join(', ')}`);
            continue;
        }

        // keep corrected row without old error text
        rows[i] = cleanRow;

        data.push({
            // values entered in UI
            display_name: obj.display_name,
            email: obj.email,
            phone: obj.phone,
            pwd: obj.pwd,
            gender_id: obj.gender,
            gender_name:
                obj.gender === 'M' ? 'Male' :
                obj.gender === 'F' ? 'Female' : 'Other',
            dob: obj.dob,

            // auto-filled required fields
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

            role_id: 'MEMBER',
            role_name: 'Member',

            app_role_id: 'STUDENT',
            app_role_name: 'Student'
        });
    }

    // rewrite textarea with current errors only
    let newText = rows.map((line, index) => {

        if (index === 0) {
            return line;
        }

        if (errorMap[index]) {
            return `❌ [${errorMap[index].errors.join(' | ')}] ${errorMap[index].row}`;
        }

        return line;

    }).join('\n');

    $('#bulk_student_data').val(newText);

    if (errors.length > 0) {
        _app.show(errors.join('\n'));
        return;
    }

    _app.post(
        '/be/app/24004/api/mod02/student/bulk/',
        JSON.stringify(data),
        function (resp) {
            alert('Bulk upload successful');
            _app.nav_page('store.student_lst');
        }
    );
};

_cp.init();
