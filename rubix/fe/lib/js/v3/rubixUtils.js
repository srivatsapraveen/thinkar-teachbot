class xUtils {
	static b64tos(p_b64) {
		return atob(p_b64);
	}
	
	static dttos(p_dt){
		if (p_dt === '') return '';
		if (p_dt === undefined) return '';
		
		var d = new Date(p_dt);
		var datestring = ("0" + d.getDate()).slice(-2) + "-" + ("0"+(d.getMonth()+1)).slice(-2) + "-" + d.getFullYear() + " " + ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
		return datestring;
	}
	
	static n2s(p_num){
		return p_num.toFixed(2);
	}

	static exEx(ex_url, ex_line){
		var from = ex_url.indexOf('/', 0);	
		var to = ex_url.indexOf('/', from + 1);
		if (to === -1) to = from + 5;
		var msg = "In Exercise : " + ex_url.substring(from + 1, to);	
		if (ex_line !== undefined) msg += " at line no : " + ex_line
		return msg;
	}
	
	static getGUID() {
	  return ([1e7]+-1e3+-4e3+-8e3+-1e11).replace(/[018]/g, c =>
		(c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16)
	  );
	}
	
	static getAge(dob){
		if (!dob) return '';
		var birth = new Date(dob);
		var now = new Date();
		var years = now.getFullYear() - birth.getFullYear();
		var months = now.getMonth() - birth.getMonth();
		if (months < 0) {
			years--;
			months += 12;
		}
		if (years === 0) return months + ' months';
		if (months === 0) return years + ' yr';
		return years + ' yr ' + months + ' months';
	}
	
	static formatDateRange(startDate, endDate){
		if (!startDate || !endDate) return '';
		var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
					  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

		function format(dateStr) {
			var parts = dateStr.split('-');
			var day   = parseInt(parts[2]);
			var month = months[parseInt(parts[1]) - 1];
			var year  = parts[0];
			return day + ' ' + month + ' ' + year;
		}

		return format(startDate) + ' – ' + format(endDate);
	}
}