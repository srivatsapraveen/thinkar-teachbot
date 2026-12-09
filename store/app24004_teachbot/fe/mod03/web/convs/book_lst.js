_cp = _app.curr_page
_cp.comboFilled = false;

_cp.init = function(){
	_app.curr_ses.app["curr_book"] = {}
	_app.curr_ses.app.curr_book.book_lang=''
	_app.curr_ses.app.curr_book.book_id=''
	_app.curr_ses.app.curr_book.book_name=''
	_app.curr_ses.app.curr_book.book_grade_id=''
	_app.curr_ses.app.curr_book.book_grade_name=''
	_app.curr_ses.app.curr_book.book_sub_id=''
	_app.curr_ses.app.curr_book.book_sub_name=''
	//Define the page URL and the base API
	_cp.views.page = './fe/app/24004/mod03/web/convs/book_lst.htm';	
	_cp.api.list = '/be/app/24004/api/mod01/book/';

	_cp.render_page(_cp.views.page,'');
	
	_cp.on.load_catalogs();
	// _cp.on.filter_list();
	
	_app.bind_event('#btnView','click',_cp.on.View);
	_app.bind_event('#sel_fil_grade', 'change', _cp.on.filter_list);
	_app.bind_event('#sel_fil_subject', 'change', _cp.on.filter_list);
	_app.bind_event('#sel_lib_catalog', 'change', _cp.on.load_books);
	_app.bind_event('#sel_fil_year', 'change', _cp.on.load_books);


	
}

_cp.on.load_catalogs = function(id){
	_filter = '?partner_id=' + _app.curr_ses.app.member.org_partner_id
	_filter += '&circle_id=' + _app.curr_ses.app.member.circle_id
	
	_app.log('$$$$$$$>>>>>>>>' + _filter);
	
	_app.get('/be/app/24004/api/mod00/circle/info/'+ _filter, function(data) {
		_app.log('info data')
		_app.log(data)
		_app.curr_ses.app["languages"] = data.languages
		_cp.data.libraries = data.librarys;
		const librariesName = _cp.data.libraries.map(item => ({
			...item,
			display_name: `${item.catalog_name} - ${item.language_name || ''}`
		}));
		lib_catalog.init(librariesName, '--Select a Catalog--', 'catalog_id', 'display_name', '');
		lib_catalog.set(librariesName[0]['catalog_id'])
		_cp.on.load_books();			
	});
	return false;
}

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

//Filter
/*
_cp.on.filter_list = function(){
	grade=$('#sel_fil_grade').val()
	subject=$('#sel_fil_subject').val()
	if (grade=== null){
		grade=''
	}
	if (subject=== null){
		subject=''
	}
	
    _filter = '?grade=' + grade;
    _filter += '&subject=' + subject;
	_filter += '&catalog=' + $('#sel_circle_catalog').val();

    _app.log(_filter);
    
    _app.get(_cp.api.list + _filter, function(data) {  
		catalogs = _app.curr_ses.user.app04.catalogs
        _app.log('....catalogs....');
        _app.log(catalogs);
		const filteredBooks = data.books.filter(book => catalogs.includes(book.catalog_id));
		_app.log('....filteredBooks....');
		_app.log(filteredBooks);
		
		var accountName = 'tlabenv01astorage';
        var container = 'images';

        // Preprocess each book's image URL
        var processedBooks = filteredBooks.map(item => {
            let final_imgurl = item.imgurl || '';

            if (
                final_imgurl.startsWith('http://') ||
                final_imgurl.startsWith('https://') ||
                final_imgurl.startsWith('/')
            ) {
                // leave as-is
            } else {
                // prepend blob URL
                final_imgurl = `https://${accountName}.blob.core.windows.net/${container}/${item._id}/${item.imgurl}`;
            }

            return { ...item, final_imgurl };
        });
		
		let subjectSet = new Set();
		_cp.uniqueSubjects = [];
		filteredBooks.forEach(book => {
			let key = book.subject_id + '|' + book.subject_name;
			if (!subjectSet.has(key)) {
				subjectSet.add(key);
				_cp.uniqueSubjects.push({
					subject_id: book.subject_id,
					subject_name: book.subject_name
				});
			}
		});

		let gradeSet = new Set();
		_cp.uniqueGrades = [];
		filteredBooks.forEach(book => {
			let key = book.grade_id + '|' + book.grade_name;
			if (!gradeSet.has(key)) {
				gradeSet.add(key);
				_cp.uniqueGrades.push({
					grade_id: book.grade_id,
					grade_name: book.grade_name
				});
			}
		});

        data.books = processedBooks;
		
		if (!_cp.comboFilled) {
            _cp.on.Fill_Combo();
            _cp.comboFilled = true;
        }       
		//_cp.render_view(_cp.views._table, data, 'x-books');
        //_cp.table = _cp.display_table('#tbl_books');		
		_cp.render_view(_cp.views._card, data, 'x-books');
    });
};
*/

//View
_cp.on.View = function(book_lang,id,name,grade_id,grade_name,sub_id,sub_name){
	_act={
	'act_type':'Book Open',
	'act_dtl':'User opened the book ['+ name+']',
	'act_dt':new Date().toISOString(),
	'ses_id':_app.curr_ses.app.ses.id,
	'last_act_dt':_app.curr_ses.app.ses.last_act_dt
	}
	_app.log_activity(_act);
	
	_app.curr_ses.app['curr_book']['book_lang']=book_lang
	_app.curr_ses.app['curr_book']['book_id']=id
	_app.curr_ses.app['curr_book']['book_name']=name
	_app.curr_ses.app['curr_book']['book_grade_id']=grade_id
	_app.curr_ses.app['curr_book']['book_grade_name']=grade_name
	_app.curr_ses.app['curr_book']['book_sub_id']=sub_id
	_app.curr_ses.app['curr_book']['book_sub_name']=sub_name
	_app.nav_page('store.teach_chapter_lst',id)
	return false;
}


_cp.on.Fill_Combo = function(id){
	fil_grade.init(_cp.uniqueGrades,'Grade','grade_id','grade_name',"")
	fil_subject.init(_cp.uniqueSubjects,'Subject','subject_id','subject_name',"")

	return false;
}

//Search
_cp.on.Search = function(){
	_cp.table.search(this.value).draw();
	return false;
}

//List
_cp.views._table = `
		<table class="table table-sm table-striped" id="tbl_books">
		  <!-- <thead class="table-dark"> -->
		  <thead>
			<tr>
			  <th>Title</th>
			  <th>Subject</th>
			  <th>Grade</th>
			  <th>Book URL</th>
			  <th>Status</th>	
			  <th class="text-center">Actions</th>
			</tr>
		  </thead>
		  <tbody>
		  
		  {% for item in books %}
		  {% if item.status=='Approved'%}
			<tr>
			  <td class="col">{{item.title}}</td>
			  <td class="col">{{item.subject_name}}</td>
			  <td class="col">{{item.grade_name}}</td>
			  <td class="col">{{item.imgurl}}</td>
			  <td class="col">{{item.status}}</td>
			  <td class="text-center">
			  
				<button type="button" class="btn btn-primary btn-sm float-end mx-2" onclick='_cp.on.View("{{item._id}}");'><i class="bi bi-eye"></i> View</button>

			  </td>
			</tr>
		  {% endif %}
		  {% endfor %}
		  </tbody>
		</table>
`

_cp.views._card = `
	<div class="row g-3 mt-2 mb-5">
		
	{% if books.length == 0 %}
	  <div class="col-12 py-0">
		<h4 class="text-primary mb-0 mx-3">No books for the selected filter</h4>
	  </div>
	{% endif %}
	
	{% for item in books %}
		{% if item.status == 'Approved' %}
		<div class="col-12 col-sm-6 col-md-4 col-lg-3 col-xl-2">
			<div class="card border-success h-100 d-flex flex-column">
				<div class="card-header bg-transparent border-success py-2 px-2">
					<p class="card-title m-0" style="display:none">{{ item.grade_name }} > {{ item.subject_name }}</p>
					<p class="card-title m-0">{{ item.title }}</p>
				</div>
				<div class="card-body px-0 py-0 m-0">
					<a href="#"><img class="py-0 w-100" style="max-height:250px" src="{{ item.imgurl }}" onclick='_cp.on.View("{{ item._id }}");'></img></a>
				</div>
				<div class="card-footer border-success m-0 px-0">
					<button type="button" class="btn btn-primary btn-sm float-end mx-2" 
						onclick='_cp.on.View("{{ item.lang_id }}","{{ item._id }}","{{ item.title }}","{{ item.grade_id }}","{{ item.grade_name}}","{{ item.subject_id }}","{{ item.subject_name}}");'>
						<i class="bi bi-eye"></i> <span tkey="Open">Open</span>
					</button>
				</div>
			</div>
		</div>
		{% endif %}
	{% endfor %}
	</div>
`



_cp.init();
