class XSelect extends HTMLElement {
    constructor() {
        super();
	}

	init(l,lbl,m_id,m_txt,def){
		var me = this;
		this.clear_sel();
		if (lbl !== ''){this.add('',lbl)}
		$.each(l, function (idx,item) {
			me.add(item[m_id],item[m_txt]);
		});
		if (def === ':auto'){
			this.re_set();
		}
		else{
			this.set(def);			
		}		
	}

	add(v,t){
		const option = document.createElement('option');
		option.value = v;
		option.textContent = t;

		var _id = this.getAttribute("id")
		var sel_id = document.getElementById("sel_" + _id);
		sel_id.appendChild(option);
		
	}

	clear_sel(){
		var _id = this.getAttribute("id")
		var sel_id = document.getElementById("sel_" + _id);
		sel_id.options.length = 0;
	}

	clear(){
		var _id = this.getAttribute("id")
		clear_sel();
		var txt_id = document.getElementById("txt_id_" + _id);
		txt_id.value = '';
	}

	re_set(){
		var _id = this.getAttribute("id")
		var sel_id = document.getElementById("sel_" + _id);
		var txt_id = document.getElementById("txt_id_" + _id);
		
		sel_id.value = txt_id.value;

	}
	set(v){
		var _id = this.getAttribute("id")
		var sel_id = document.getElementById("sel_" + _id);
		var txt_id = document.getElementById("txt_id_" + _id);
		var txt_name = document.getElementById("txt_name_" + _id);

		sel_id.value = v;
		txt_id.value = v;
		
		if (sel_id.selectedIndex>-1){
			txt_name.value = sel_id.options[sel_id.selectedIndex].text;
		}	

	}	
	
	connectedCallback() {
		//this.add = this.add.bind(this);

		var _id = this.getAttribute("id")

		let _div = document.createElement('div');
        const sel_id = document.createElement('select');
		sel_id.id = "sel_" + _id;
		sel_id.className = this.className;
		this.removeAttribute("class");
		//this.className = "none";
		sel_id.innerHTML = this.innerHTML;
		
		if(this.hasAttribute('required')){
			sel_id.setAttribute('required', '');
		}
		
        const txt_id = document.createElement('input');
		txt_id.id = "txt_id_" + _id;
		txt_id.name = this.getAttribute("x-name-id");
		
        const txt_name = document.createElement('input');
		txt_name.id = "txt_name_" + _id;
		txt_name.name = this.getAttribute("x-name-disp");

		if (this.getAttribute("x-debug") !== null){
			txt_id.hidden = false;
			txt_name.hidden = false;
		}
		else{
			txt_id.hidden = true;
			txt_name.hidden = true;			
		}
		
		_div.appendChild(txt_id);
		_div.appendChild(txt_name);
		_div.appendChild(sel_id);
				
        sel_id.addEventListener('change', () => {
			console.log('x-sel changed....');
			//txt_id.value = sel_id.value;
			//txt_name.value = sel_id.options[sel_id.selectedIndex].text;
			this.set(sel_id.value, sel_id.options[sel_id.selectedIndex].text);

            this.dispatchEvent(new CustomEvent('changed', {
                bubbles: true,
                composed: true
            }));
        });
				
		this.innerHTML = "";
		this.appendChild(_div);
		
		const _v = this.getAttribute("x-value-id");
		txt_id.value = this.getAttribute("x-value-id");
		txt_name.value = this.getAttribute("x-value-disp");
		this.re_set();
    }
}

// Define the custom element
customElements.define('x-select', XSelect);

class XFilter extends HTMLElement {
    constructor() {
        super();
	}

	init(l,lbl,m_id,m_txt,def){
		var me = this;
		this.clear();
		if (lbl !== ''){this.add('',lbl)}
		$.each(l, function (idx,item) {
			me.add(item[m_id],item[m_txt]);
		});
		if (def !== undefined){
			me.set(def)
		}
	}

	add(v,t){
		const option = document.createElement('option');
		option.value = v;
		option.textContent = t;

		var _id = this.getAttribute("id")
		var sel_id = document.getElementById("sel_" + _id);
		sel_id.appendChild(option);
		
	}

	clear(){
		var _id = this.getAttribute("id")
		var sel_id = document.getElementById("sel_" + _id);
		sel_id.options.length = 0;
	}

	set(v){
		var _id = this.getAttribute("id")
		var sel_id = document.getElementById("sel_" + _id);
		sel_id.value = v;
	}	
	
	connectedCallback() {
		//this.add = this.add.bind(this);

		var _id = this.getAttribute("id")

		let _div = document.createElement('div');
        const sel_id = document.createElement('select');
		sel_id.id = "sel_" + _id;
		sel_id.className = this.className;
		this.removeAttribute("class");
		//this.className = "none";
		sel_id.innerHTML = this.innerHTML;
		
		_div.appendChild(sel_id);
				
        sel_id.addEventListener('change', () => {
			console.log('x-sel changed....');
            this.dispatchEvent(new CustomEvent('changed', {
                bubbles: true,
                composed: true
            }));
        });
				
		this.innerHTML = "";
		this.appendChild(_div);		
    }
}

// Define the custom element
customElements.define('x-filter', XFilter);

