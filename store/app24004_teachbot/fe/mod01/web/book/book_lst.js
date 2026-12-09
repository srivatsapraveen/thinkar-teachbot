_cp = _app.curr_page

_cp.init = function(){
	_app.curr_ses.app['curr_book'] = {}
	_app.curr_ses.app.curr_book.book_id=''
	_app.curr_ses.app.curr_book.book_name=''
	_app.curr_ses.app.curr_book.book_org=''	
	_app.curr_ses.app.curr_book.book_lang=''
	//Define the page URL and the base API
	_cp.views.page = './fe/app/24004/mod01/web/book/book_lst.htm';
	_cp.api.list = '/be/app/24004/api/mod01/book/';
	_cp.api.cat_list = '/be/app/24004/api/mod00/library/'

	//Render the page.
	_cp.render_page(_cp.views.page,'');		
	
	_cp.on.load_catalogs();
	
	//Bind events for add and search. 
	//NOTE : Events for edit and delete are defined in their respective onclick events in the view.
	_app.bind_event('#btnAdd','click',_cp.on.Add);
	_app.bind_event('#sel_cat_type', 'change', _cp.on.load_catalogs);
	_app.bind_event('#sel_lib_catalog', 'change', _cp.on.load_books);
	
	_app.bind_event('#sel_fil_grade', 'change', _cp.on.filter_list);
	_app.bind_event('#sel_fil_subject', 'change', _cp.on.filter_list);
	_app.bind_event('#sel_fil_year', 'change', _cp.on.load_books);
	_app.bind_event('#txtSearch','keyup',_cp.on.Search);

}

_cp.on.load_catalogs = function(){
	// This loads either MY catalog or the PUBLIC catalog and defaults to the 1st to get the books.
	lib_catalog.clear();
	if (_app.curr_ses.app.staff.app_role_id == 'EDU' && _app.curr_ses.app.staff.circle_id){
		$('#sel_cat_type').hide();
	}
	

	_filter = '?partner_id=' + _app.curr_ses.user.org_id
	_filter += '&lib=' + $('#sel_cat_type').val()

	if ($('#sel_cat_type').val() === 'ORG'){
		circle_id = _app.curr_ses.app.staff.circle_id
		if (_app.curr_ses.user.role_id !=='MEMBER' && !circle_id){	
			_app.get('/be/app/24004/api/mod00/library/'+_filter, function(data) {
				_app.log('library...')
				_app.log(data)
				_cp.data.libraries = data.libraries;
				if (!_cp.data.libraries.length){
					_cp.on.Show_msg();
				}
				// catalog.init(_cp.data.libraries, '--Select a Catalog--', '_id', 'catalog_name', ':auto');
				const librariesName = _cp.data.libraries.map(item => ({
					...item,
					display_name: `${item.catalog_name} - ${item.language_name || ''}`
				}));
				lib_catalog.init(librariesName, '', '_id', 'display_name', ':auto');				
				lib_catalog.set(librariesName[0]['_id'])
				_cp.on.load_books();
			});					
		}else{
			_filter += '&circle_id=' + _app.curr_ses.app.staff.circle_id
			_app.get('/be/app/24004/api/mod00/circle/info/'+ _filter, function(data) {
				_app.log('circle_id...')
				_app.log(data.librarys)
				_cp.data.libraries = data.librarys;
				if (!_cp.data.libraries.length){
					_cp.on.Show_msg();
				}
				// catalog.init(_cp.data.libraries, '--Select a Catalog--', '_id', 'catalog_name', ':auto');
				const librariesName = _cp.data.libraries.map(item => ({
					...item,
					display_name: `${item.catalog_name} - ${item.language_name || ''}`
				}));
				lib_catalog.init(librariesName, '', 'catalog_id', 'display_name', ':auto');
				lib_catalog.set(librariesName[0]['catalog_id'])
				_cp.on.load_books();
				
			});				
		}
	}else{ // $('#sel_cat_type').val() === 'PUB'

		_app.log(_filter);

		_app.get(_cp.api.cat_list + _filter, function( catalog_data ) {	
			_app.log(catalog_data.libraries);
			lib_catalog.init(catalog_data.libraries, '', '_id', 'catalog_name', ':auto');
			lib_catalog.set(catalog_data.libraries[0]['_id'])
			_cp.on.load_books();
		});
	}
}

_cp.on.Show_msg = function () {
	const booksContainer = document.getElementById('x-books');
	booksContainer.innerHTML = '';

	if (!_cp.data.libraries.length) {
		booksContainer.innerHTML = `
			<div class="col-12">
				<h4 class="text-primary mt-4 mb-0 mx-3">
					No catalogs available
				</h4>
			</div>
		`;
		return;
	}
};





_cp.on.load_books = function(){	
	cat_id = $('#sel_lib_catalog').val()
	_filter = "?catalog=" + cat_id
	_filter += "&year=" + $('#sel_fil_year').val()
	
	fil_grade.clear();
	fil_subject.clear();
	
	//This loads all the books for the selected catalog.	
	//We get the list of subjects and grades also from the book list.
	
	//If the book_org = user_org and if the user_app_role = 'PUB' if the user_circle_id = book_circle_id OR the user_circle_id = '') then the user can edit the book. Else they can ONLY view the book.
	_app.get(_cp.api.list + _filter, function(book_data) { 
		_app.log(book_data);
		_cp.data.book_data = book_data;
		// Extract distinct subjects
		const _subjects = Array.from(
		  new Map(
			book_data.books.map(book => [
			  book.subject_id, 
			  { subject_id: book.subject_id, subject_name: book.subject_name }
			])
		  ).values()
		).sort((a, b) => a.subject_name.localeCompare(b.subject_name));
		fil_subject.init(_subjects,'All Subjects','subject_id','subject_name',"")

		// Extract distinct grades
		const _grades = Array.from(
		  new Map(
			book_data.books.map(book => [
			  book.grade_id, 
			  { grade_id: book.grade_id, grade_name: book.grade_name }
			])
		  ).values()
		).sort((a, b) => a.grade_name.localeCompare(b.grade_name));
		fil_grade.init(_grades,'All Grades','grade_id','grade_name',"") 

        _cp.render_view(_cp.views._card, book_data, 'x-books');
	});

}

_cp.on.filter_list = function(){    
    const _grade = $('#sel_fil_grade').val();
    const _subject = $('#sel_fil_subject').val();

    // Filter the books from book_data.books
    const filtered = _cp.data.book_data.books.filter(book => {
        const gradeMatch = _grade === '' || book.grade_id === _grade;
        const subjectMatch = _subject === '' || book.subject_id === _subject;
        return gradeMatch && subjectMatch;
    });

    // Wrap the filtered array inside an object with a "books" property
    const fil_books = { books: filtered };

    // Now pass fil_books.books to render_view
    _cp.render_view(_cp.views._card, fil_books, 'x-books');
}

/*
_cp.on.Fill_Catalog = function(id){
	//This page is ONLY for staff. So just check if staff.circle_id = ""	
	_filter = "?partner_id=" + _app.curr_ses.app.staff.org_id
	
	if (_app.curr_ses.app.staff.circle_id !== ''){
		_filter += "&circle_id=" + _app.curr_ses.app.staff.circle_id
		
		_app.get('/be/app/24004/api/mod00/circle/info/' + _filter, function(data) {
			_app.curr_ses.app["languages"] = data.languages
			_cp.data.libraries = data.librarys;
			const librariesName = _cp.data.libraries.map(item => ({
				...item,
				display_name: `${item.catalog_name} - ${item.language_name || ''}`
			}));
			circle_catalog.init(librariesName, '', 'catalog_id', 'display_name', ':auto');
			_cp.on.load_grades();
		});		
	}
	else{
		_app.get('/be/app/24004/api/mod00/library/' + _filter, function(data) {
			_app.curr_ses.app["languages"] = []
			_cp.data.libraries = data.librarys;
			const librariesName = _cp.data.libraries.map(item => ({
				...item,
				display_name: `${item.catalog_name} - ${item.language_name || ''}`
			}));
			circle_catalog.init(librariesName, 'All Catalogs', 'catalog_id', 'display_name', '');
			_cp.on.load_grades();		
		});		
	}
	
	
	
	
	///// *
	if (_app.curr_ses.user.app04.curr_role === 'STAFF' || _app.curr_ses.user.app04.curr_role==='Content_Admin' && !_app.curr_ses.user.app04.circle_id){
		_filter = '?partner=' + _app.curr_ses.user.members[0].org_id;
		_app.get('/be/app/24004/api/mod00/library/'+_filter, function(data) {
			_cp.data.libraries = data.libraries;
			const librariesName = _cp.data.libraries.map(item => ({
				...item,
				display_name: `${item.catalog_name} - ${item.language_name || ''}`
			}));
			circle_catalog.init(librariesName, '--Select a Catalog--', '_id', 'display_name', '');
			_cp.on.load_grades();
		});
	}else{
		circle_id = _app.curr_ses.user.app04.circle_id
		_app.get('/be/app/24004/api/mod00/circle/'+ circle_id, function(data) {
			_cp.data.libraries = data.librarys;
			const librariesName = _cp.data.libraries.map(item => ({
				...item,
				display_name: `${item.catalog_name} - ${item.language_name || ''}`
			}));
			circle_catalog.init(librariesName, '--Select a Catalog--', 'catalog_id', 'display_name', '');
			_cp.on.load_grades();
		});
	}
	return false;
	***** /
};
*/

_cp.on.load_grades = function (){
	_app.get('/be/app/24004/api/mod01/subject/', function(data){
		  _cp.data.subjects = data.subjects
		  subject.init(_cp.data.subjects,'All Subjects','_id','title',"")
		  
		_app.get('/be/app/24004/api/mod01/grade/', function(data){
			_cp.data.grades = data.grades
			grade.init(_cp.data.grades,'All Grades','_id','title',"") 
			_cp.on.filter_list();	
		});
		  
	});
	
	 		
};

// Assuming cp.on.filter_list function is defined

/*
_cp.on.filter_list = function(){	
    _filter = '?grade=' + $('#sel_grade').val();
    _filter += '&subject=' + $('#sel_subject').val();
    _filter += '&catalog=' + $('#sel_circle_catalog').val();
	if ($('#sel_catalog').val()==='MY'){
		_filter += '&org=' + _app.curr_ses.app.staff.org_id }
		
    _app.log(_filter);
    
    _app.get(_cp.api.list + _filter, function(data) {  
		catalogs = _app.curr_ses.user.app04.catalogs
        _app.log(catalogs);
		const filteredBooks = data.books.filter(book => catalogs.includes(book.catalog_id));
		_app.log(filteredBooks);
		
		var accountName = 'tlabenv01astorage';
        var container = 'images';

        // Preprocess each book's image URL
        var processedBooks = filteredBooks.map(item => {
            let final_imgurl = item.imgurl || '';

            if (
                final_imgurl.trim().startsWith('http://') ||
                final_imgurl.trim().startsWith('https://') ||
                final_imgurl.trim().startsWith('/')
            ) {
                // leave as-is
            } else {
                // prepend blob URL
                final_imgurl = `https://${accountName}.blob.core.windows.net/${container}/${item._id}/${item.imgurl}`;
            }

            return { ...item, final_imgurl };
        });

        // Replace original data with modified books array
        data.books = processedBooks;
		_app.log('>>>>>>>>>>>>>>');
		_app.log(data.books);
        _cp.render_view(_cp.views._card, data, 'x-books');
        //_cp.render_view(_cp.views._table, data, 'x-books');
        //_cp.table = _cp.display_table('#tbl_books');
    });
};
*/

//ADD 
_cp.on.Add = function(){
	_app.nav_page('store.book_dtl')
	return false;
}

//EDIT
_cp.on.Edit = function(id,name,book_org, book_lang){
	_app.curr_ses.app['curr_book']['book_id']=id
	_app.curr_ses.app['curr_book']['book_name']=name
	_app.curr_ses.app['curr_book']['book_org']=book_org	
	_app.curr_ses.app['curr_book']['book_lang']=book_lang	
	/*
	_act={
	'act_type':'BOOK EDIT',
	'act_params':_app.curr_ses.user.user_name,
	'act_dtl':'user clicked on book edit',
	'act_dt':new Date().toISOString(),
	'ses_id':_app.curr_ses.ses.id,
	'last_act_dt':_app.curr_ses.ses.last_act_dt
	}
	_app.log_activity(_act);
	*/
	_app.nav_page('store.book_dtl',id)
	return false;
}

_cp.on.View = function(id,name,book_org, book_lang){
	_act={
		'act_type':'Book Open',
		'act_dtl':'User opened the book ['+ name+']',
		'act_dt':new Date().toISOString(),
		'ses_id':_app.curr_ses.app.ses.id,
		'last_act_dt':_app.curr_ses.app.ses.last_act_dt
	}
	_app.log_activity(_act);
	_app.curr_ses.app['curr_book']['book_id']=id
	_app.curr_ses.app['curr_book']['book_name']=name
	_app.curr_ses.app['curr_book']['book_org']=book_org	
	_app.curr_ses.app['curr_book']['book_lang']=book_lang	
	_app.nav_page('store.chapter_lst')
	return false;
}

//DELETE
_cp.on.Delete = function(id){
	_app.del(_cp.api.list + id, function(data){
		_cp.init();
	});
	return false;
}

//SEARCH
_cp.on.Search = function(){
	_cp.table.search(this.value).draw();
	return false;
}


_cp.views._card = `
<div class="row g-3 mt-2 mb-5">
{% if books.length == 0 %}
  <div class="col-12 py-0">
    <h4 class="text-primary mb-0 mx-3">No books for the selected filter</h4>
  </div>
{% endif %}

  {% for item in books %}
    <div class="col-12 col-sm-6 col-md-4 col-lg-3 col-xl-2">
      <div class="card border-success h-100 d-flex flex-column">
        <div class="card-header bg-transparent border-success py-2 px-2">
          <p class="card-title m-0" style="display:none">{{ item.grade_name }} > {{ item.subject_name }}</p>
          <p class="card-title m-0">{{ item.title }}</p>
        </div>

        <div class="card-body px-0 py-0 m-0">
          <a href="#">
            <img class="w-100" style="max-height:250px; object-fit:cover;" src="{{ item.imgurl }}">
          </a>
        </div>

        <div class="card-footer border-success m-0 px-0">
          {% if ses.app.staff.org_id == item.org_id and ses.app.staff.app_role_id != 'EDU' %}
            <button type="button" class="btn btn-danger btn-sm float-end me-2" onclick='_cp.on.Delete("{{ item._id }}");'>
              <i class="bi bi-trash"></i> Delete
            </button>
            <button type="button" class="btn btn-primary btn-sm float-end me-2" onclick='_cp.on.Edit("{{ item._id }}","{{ item.title }}","{{ item.org_id }}","{{item.lang_id}}");'>
              <i class="bi bi-pencil-square"></i> Edit
            </button>
          {% else %}
            <button type="button" class="btn btn-primary btn-sm float-end mx-2" 
              onclick='_cp.on.View("{{ item._id }}","{{ item.title }}","{{ item.org_id }}","{{item.lang_id}}");'>
              <i class="bi bi-eye"></i> Open
            </button>
          {% endif %}
        </div>
      </div>
    </div>
  {% endfor %}
</div>
`;




_cp.init();
