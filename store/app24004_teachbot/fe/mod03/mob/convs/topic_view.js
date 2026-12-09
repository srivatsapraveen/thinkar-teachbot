_cp = _app.curr_page

_cp.init = function(){
	//Define the page URL and the base API
	_cp.views.page = './fe/app/24004/mod03/mob/convs/topic_view.htm';
	_cp.api.item = '/be/app/24004/api/mod01/chapter/';
	
	_app.get(_cp.api.item + _cp.params, function(item_data){
		_cp.render_page(_cp.views.page,item_data);
		_cp.data.book_id = item_data.book_id;
		_app.bind_event('#btnClose','click',_cp.on.Close);						

		//$.getScript('/app04/fe/main/lib/js/test.js?v1b');

		$.getScript('/fe/app/24004/lib/js/v1/listen.js?v1d');
		$.getScript('/fe/app/24004/lib/js/v1/speak.js?v1d');
		$.getScript('/fe/app/24004/lib/js/v1/bot.js?v1d');
		$.getScript('/fe/app/24004/lib/js/v1/quiz.js?v1d');
		$.getScript('/fe/app/24004/lib/js/v1/translate.js?v1d');
		
		$('#home').show();
		$('#view').hide();

		
		//if (isMobile) hdr.innerHTML = _cp.translate_key("chapter_detail_m")
		//else hdr.innerHTML = _cp.translate_key("chapter_detail_w")
	});

}

_cp.on.v2 = function(){
	_app.nav_page('store.teach_topic_view_v2',_cp.params)	
}

_cp.on.Close = function(){
	_cp.on.reset_speech(); //Stop talking
	_cp.on.stop_listening(); //Stop listening
	_app.nav_page('store.teach_chapter_lst',_cp.data.book_id)
	return false;
}

_cp.on.go = function(to){
	_cp.on.clear_state();
	
	if (to === 'home'){
		$('#home').show();
		$('#view').hide();
	}
	else {
		$('#home').hide();
		$('#view').show();		
	}
}

_cp.on.showdesc = function(){
	_cp.on.go('v');
	desc_url = $('#id_descurl').val();
	desc_url+= '<p class="mt-2"> Topics include : ' + $('#id_bot_prompt').val() + ' <p>';
	$('#content_view_id').html(desc_url);
}

_cp.on.showdoc = function(){
	_cp.on.go('v');
	// doc = $('#id_docurl').val().trim();
	// if (
		// doc.startsWith('http://') || doc.startsWith('https://') || doc.startsWith('/')
	// ) {
		// doc_url = '<object class="w-100" style="height:500px" data="' + $('#id_docurl').val() + '" type="application/pdf"></object>'
		// $('#content_view_id').html(doc_url);
	// }else{
		// _app.get('/be/app/24004/get_video_url/' + _cp.params + '/' + doc, function(data){
			// _app.log(data)
			
			// doc_url = '<object class="w-100" style="height:500px" data="' + data.video_url + '" type="application/pdf"></object>'
			// $('#content_view_id').html(doc_url);
		  	
		// });
	// }
	
	let doc = $('#id_docurl').val().trim();

	if (!doc) {
		$('#content_view_id').html('<p class="text-danger">Content Not Available.</p>');
	} else if (
		doc.startsWith('http://') || doc.startsWith('https://') || doc.startsWith('/')
	) {
		let doc_url = `
			<object class="w-100" style="height:500px"
				data="${doc}"
				type="application/pdf"
				onerror="$('#content_view_id').html('<p class=text-danger>Content Not Available.</p>')">
				<p class="text-danger text-center mt-3">Content Not Available.</p>
			</object>`;
		$('#content_view_id').html(doc_url);
	} else {
		_app.get('/be/app/24004/get_video_url/' + _cp.params + '/' + doc, function(data) {
			_app.log(data);

			if (data && data.video_url) {
				let doc_url = `
					<object class="w-100" style="height:500px"
						data="${data.video_url}"
						type="application/pdf"
						onerror="$('#content_view_id').html('<p class=text-danger>Content Not Available.</p>')">						
					</object>`;
				$('#content_view_id').html(doc_url);
			} else {
				$('#content_view_id').html('<p class="text-danger">Content Not Available.</p>');
			}
		})
	}
	//e.preventDefault();
}

_cp.on.showvid = function(){
	_app.log('Showing new ver....');
	_cp.on.go('v');
	// video = $('#id_vidurl').val().trim();	
	// if (
		// video.startsWith('http://') || video.startsWith('https://') || video.startsWith('/')
	// ) {
		// vid_url = '<iframe class="w-100" style="height:450px" class="embed-responsive-item" src="' + $('#id_vidurl').val() + '" allowfullscreen></iframe>'	
		// $('#content_view_id').html(vid_url);
	// }else{
		// _app.get('/be/app/24004/get_video_url/' + _cp.params + '/' + video, function(data){
			// _app.log(data)			
			// vid_url = '<iframe class="w-100" style="height:450px" class="embed-responsive-item" src="' + data.video_url + '" allowfullscreen></iframe>'	
			// $('#content_view_id').html(vid_url);
		  	
		// });
	// }
	
	let video = $('#id_vidurl').val()?.trim();

	if (!video) {
		$('#content_view_id').html('<p class="text-danger">Content Not Available.</p>');
	} else if (
		video.startsWith('http://') || video.startsWith('https://') || video.startsWith('/')
	) {
		let vid_url = `
			<iframe class="w-100" style="height:450px"
				src="${video}"
				allowfullscreen
				onerror="$('#content_view_id').html('<p class=text-danger>Content Not Available.</p>')">
			</iframe>`;
		$('#content_view_id').html(vid_url);
	} else {
		_app.get('/be/app/24004/get_video_url/' + _cp.params + '/' + video, function(data) {
			_app.log(data);

			if (data && data.video_url) {
				let vid_url = `
					<iframe class="w-100" style="height:450px"
						src="${data.video_url}"
						allowfullscreen
						onerror="$('#content_view_id').html('<p class=text-danger>Content Not Available.</p>')">
					</iframe>`;
				$('#content_view_id').html(vid_url);
			} else {
				$('#content_view_id').html('<p class="text-danger">Content Not Available.</p>');
			}
		});
	}
};


_cp.renderNotesUI = function () {
  $('#content_view_id').html(`
    <div class="container p-3" style="height:500px; overflow-y:auto;">
      <div class="row">
        <!-- Lesson Text -->
        <div class="col-md-6 mb-3">
          <label class="form-label fw-bold">Lesson Text</label>
          <div class="border rounded p-3 bg-light" id="lesson_text" style="height:400px; overflow-y:auto;">
            Loading...
          </div>
          <textarea id="lesson_text_plain" style="display:none"></textarea>
        </div>

        <!-- Spoken Text -->
        <div class="col-md-6 mb-3">
          <label class="form-label fw-bold">Your Spoken Text</label>
          <textarea class="form-control" id="spoken_text" rows="15" placeholder="Speak or type here..." style="height:400px;"></textarea>
        </div>
      </div>

      <!-- Control Buttons -->
      <div class="d-flex gap-2 mt-3">
        <button class="btn btn-primary" onclick="_cp.on.listenMd()">Listen</button>
        <button class="btn btn-secondary" onclick="_cp.on.pauseMd()">Pause</button>
        <button class="btn btn-info" onclick="_cp.on.readMd()">Read</button>
        <button class="btn btn-success" onclick="_cp.on.submitMd()">Submit</button>
      </div>

      <div id="score" class="mt-3 p-2 border rounded bg-light"></div>
    </div>
  `);
};


_cp.on.showmd = function () {
  // Navigate to the view tab
  _cp.on.go('v');

  // Recreate Notes UI every time
  _cp.renderNotesUI();

  // Now load markdown content into #lesson_text and mdPlainText
  _cp.loadMarkdownContent();
};


_cp.loadMarkdownContent = function () {
  let doc = $('#id_markdown').val()?.trim();
  //if ($('#markdownVerifiedValue').val() !== 'true') return renderMdError();
  if (!doc) return renderMdError();

  function isMarkdown(u) {
    const clean = (u || '').split('?')[0].toLowerCase();
    return clean.endsWith('.md') || clean.endsWith('.markdown') || clean.endsWith('.mdx');
  }

  function fetchAndRenderMarkdown(remoteUrl) {
    const proxyUrl = '/be/app/24004/fetch_md_proxy?url=' + encodeURIComponent(remoteUrl);
    fetch(proxyUrl)
      .then(async (res) => {
        const text = await res.text();
        if (!res.ok || /^<!doctype html>|^<html[\s>]/i.test(text)) return renderMdError();

        const html = marked.parse(text);
        if (!document.getElementById('lesson_text')) _cp.renderNotesUI();

        $('#lesson_text').html(html);
        mdPlainText = $('<div>').html(html).text().trim();
        $('#lesson_text_plain').val(mdPlainText);

        mdTextWords = mdPlainText.match(/\S+/g) || [];
        _cp.buildMdWordMap();

        mdUtterance = null;
        mdCurrentIndex = 0;
        mdPaused = false;
      })
      .catch(() => renderMdError());
  }

  if ((doc.startsWith('http://') || doc.startsWith('https://') || doc.startsWith('/')) && isMarkdown(doc)) {
    return fetchAndRenderMarkdown(doc);
  }

  _app.get('/be/app/24004/get_video_url/' + _cp.params + '/' + doc, function (data) {
    const mdUrl = data?.video_url || '';
    if (!mdUrl || !isMarkdown(mdUrl)) return renderMdError();
    fetchAndRenderMarkdown(mdUrl);
  });

  function renderMdError() {
    $('#content_view_id').html(`
      <div class="d-flex justify-content-center align-items-center" style="height:500px;">
        <p class="text-danger text-center">Content Not Available.</p>
      </div>
    `);
    mdUtterance = null;
    mdCurrentIndex = 0;
    mdTextWords = [];
    mdPlainText = "";
    mdWordMap = [];
    mdPaused = false;
  }
};

_cp.buildMdWordMap = function () {
  mdWordMap = [];
  const container = document.getElementById('lesson_text');
  if (!container) return;

  const walker = document.createTreeWalker(
    container,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode: (node) => /\S/.test(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
    }
  );

  let wordIndex = 0;
  let n;
  while ((n = walker.nextNode())) {
    const text = n.nodeValue;
    const regex = /\S+/g;
    let match;
    while ((match = regex.exec(text)) !== null) {
      mdWordMap.push({
        node: n,
        startInNode: match.index,
        length: match[0].length,
        wordIndex: wordIndex
      });
      wordIndex++;
    }
  }
};

_cp.clearMdHighlights = function () {
  const container = document.getElementById('lesson_text');
  if (!container) return;

  const highlighted = container.querySelectorAll('span.highlighted');
  highlighted.forEach(span => {
    const textNode = document.createTextNode(span.textContent);
    span.parentNode.replaceChild(textNode, span);
  });

  // Merge adjacent text nodes back together
  container.normalize();
};

_cp.on.highlightMdWord = function (index) {
  const container = document.getElementById('lesson_text');
  if (!container || !mdTextWords.length) return;

  // Clear previous highlight and normalize
  _cp.clearMdHighlights();

  // Rebuild word map for current DOM
  _cp.buildMdWordMap();

  // Find entry for target index
  const entry = mdWordMap.find(e => e.wordIndex === index);
  if (!entry || !entry.node || !entry.node.parentNode) return;

  const { node, startInNode, length } = entry;
  const fullText = node.nodeValue;

  // Split into [before, highlight, after]
  const before = document.createTextNode(fullText.slice(0, startInNode));
  const highlightSpan = document.createElement('span');
  highlightSpan.className = 'highlighted';
  highlightSpan.textContent = fullText.substr(startInNode, length);
  const after = document.createTextNode(fullText.slice(startInNode + length));

  const parent = node.parentNode;
  parent.insertBefore(before, node);
  parent.insertBefore(highlightSpan, node);
  parent.insertBefore(after, node);
  parent.removeChild(node);
};




_cp.on.clear_state = function(){
  try { speechSynthesis.cancel(); } catch(e) {}
  mdUtterance = null;
  mdCurrentIndex = 0;
  mdPaused = false;
  if (_cp.recognition) {
    try { _cp.recognition.stop(); } catch(e) {}
    _cp.recognition = null;
  }
};




_cp.on.listenMd = function () {
  if (!mdPlainText) {
    alert("Lesson text is empty.");
    return;
  }

  mdTextWords = mdPlainText.match(/\S+/g) || [];

  if (mdPaused && speechSynthesis.paused) {
    speechSynthesis.resume();
    mdPaused = false;
    return;
  }

  if (speechSynthesis.speaking) {
    console.log("Already speaking.");
    return;
  }

  if (mdCurrentIndex >= mdTextWords.length) {
    mdCurrentIndex = 0;
  }

  mdUtterance = new SpeechSynthesisUtterance(mdTextWords.slice(mdCurrentIndex).join(" "));
  mdUtterance.lang = "en-US";

  mdUtterance.onboundary = function (event) {
    if (event.name === "word" || event.charIndex !== undefined) {
      let runningCharCount = 0;
      for (let i = 0; i < mdTextWords.length; i++) {
        runningCharCount += mdTextWords[i].length + 1;
        if (event.charIndex < runningCharCount) {
          mdCurrentIndex = i;
          _cp.on.highlightMdWord(i);
          break;
        }
      }
    }
  };

  mdUtterance.onend = function () {
    mdCurrentIndex = mdTextWords.length;
  };

  speechSynthesis.speak(mdUtterance);
};

_cp.on.pauseMd = function () {
  if (speechSynthesis.speaking && !speechSynthesis.paused) {
    speechSynthesis.pause();
    mdPaused = true;
  }
};

_cp.on.readMd = function () {
  const spokenEl = document.getElementById("spoken_text");
  if (!spokenEl) {
    alert("Spoken text box not found.");
    return;
  }

  if (_cp.recognition) {
    try { _cp.recognition.stop(); } catch(e) {}
    _cp.recognition = null;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    alert("Speech recognition not supported in this browser.");
    return;
  }

  const recognition = new SpeechRecognition();
  _cp.recognition = recognition;

  recognition.lang = "en-US";
  recognition.interimResults = true;
  recognition.continuous = false;

  let finalTranscript = "";

  // helper to detect autocorrect
  function hasSignificantChange(oldText, newText) {
    if (!oldText || !newText) return false;
    const oldWords = oldText.trim().split(/\s+/);
    const newWords = newText.trim().split(/\s+/);
    let diffCount = 0;
    const len = Math.min(oldWords.length, newWords.length);
    for (let i = 0; i < len; i++) {
      if (oldWords[i] !== newWords[i]) diffCount++;
    }
    return diffCount >= 2 && len >= 4;
  }

  recognition.onstart = function () {
    spokenEl.value = "Listening...";
    lastTranscript = "";
    autocorrectCount = 0;
  };

  recognition.onresult = function (event) {
    let interimTranscript = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript.trim();
      if (event.results[i].isFinal) {
        finalTranscript += " " + transcript;
        if (lastTranscript && hasSignificantChange(lastTranscript, transcript)) {
          autocorrectCount++;
          console.log("🔁 Autocorrect detected");
        }
        lastTranscript = "";
      } else {
        interimTranscript = transcript;
        lastTranscript = transcript;
      }
    }
    spokenEl.value = (finalTranscript + " " + interimTranscript).trim();
  };

  recognition.onspeechend = function () {
    recognition.stop();
  };

  recognition.onend = function () {
    _cp.recognition = null;
    console.log("Recognition stopped. Autocorrect count:", autocorrectCount);
  };

  recognition.onerror = function (event) {
    console.error("Recognition error:", event.error);
    recognition.stop();
  };

  recognition.start();
};

_cp.on.submitMd = function () {
  if (_cp.recognition) {
    try { _cp.recognition.stop(); } catch(e) {}
    _cp.recognition = null;
  }

  let recognitionScore = 0;
  let pronunciationScore = 0;
  let clarityScore = 0;

  const in_text = ($('#lesson_text_plain').val() || "")
  .toLowerCase().replace(/[.,!?;:()"'`]/g, '');

  const out_text = (document.getElementById('spoken_text')?.value || "")
    .toLowerCase().replace(/[.,!?;:()"'`]/g, '');

  const diff_len = levenshtein_compare(in_text, out_text);
  recognitionScore = ((in_text.length - diff_len) / in_text.length) * 100;

  let correctWords = 0;
  const recognizedStems = out_text.split(/\s+/).map(w => stemmer(w.toLowerCase()));
  recognizedStems.forEach((stem) => {
    const result = find_similar(stem, 0.90) || [[], []];
    const [similarWords, similarScores] = result;
    if (similarWords.length > 0 && similarScores[0] >= 0.90) correctWords++;
  });
  pronunciationScore = recognizedStems.length > 0
    ? (correctWords / recognizedStems.length) * 100
    : 0;

  clarityScore = recognizedStems.length > 0
    ? 100 - ((autocorrectCount / recognizedStems.length) * 100)
    : 0;

  document.getElementById('score').innerHTML = `
    Recognition Score: ${recognitionScore.toFixed(2)}% <br/>
    Pronunciation Score: ${pronunciationScore.toFixed(2)}% <br/>
    Clarity Score: ${clarityScore.toFixed(2)}%
  `;
};


// --- Helper: Levenshtein Distance ---
function levenshtein_compare(s1, s2) {
  const len1 = s1.length;
  const len2 = s2.length;
  const matrix = Array.from({ length: len1 + 1 }, () => Array(len2 + 1).fill(0));
  for (let i = 0; i <= len1; i++) matrix[i][0] = i;
  for (let j = 0; j <= len2; j++) matrix[0][j] = j;

  for (let i = 1; i <= len1; i++) {
    for (let j = 1; j <= len2; j++) {
      const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }
  return matrix[len1][len2];
}


scrs = [
"/fe/app/24004/lib/js/v2/word_list.js",
"/fe/app/24004/lib/js/v2/kmp.js",
"/fe/app/24004/lib/js/v2/stemmer.js",
"/fe/app/24004/lib/js/v2/spell_checker.js",
]

loadExtScripts(scrs, 0, function(){
	// alert('All scripts loaded');
	set_valid_word_list(english_word_list);
});


function loadExtScripts(scrs, index, callback) {
    if (index >= scrs.length) {
        callback();
        return;
    }

    let script = document.createElement('script');
    script.src = scrs[index];
    script.onload = function () {
        loadExtScripts(scrs, index + 1, callback);
    };
    script.onerror = function () {
        console.error('Failed to load script:', scrs[index]);
    };
    document.head.appendChild(script);
}


// _cp.on.clear_state = function(){
	
// }

_cp.on.checkMobile = function(){
	var nVer = navigator.appVersion;
	var mobile = /Mobile|mini|Fennec|Android|iP(ad|od|hone)/.test(nVer);
	return mobile;
}

var isMobile = _cp.on.checkMobile();
_cp.init();
