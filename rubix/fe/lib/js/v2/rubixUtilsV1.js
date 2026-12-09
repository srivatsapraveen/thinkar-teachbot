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
}