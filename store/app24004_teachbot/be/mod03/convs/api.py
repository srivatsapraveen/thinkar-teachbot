from fastapi import APIRouter, Body, Request, Form, Response, HTTPException, status
from fastapi.encoders import jsonable_encoder
from typing import List
import uuid, os, json,base64,re, time, requests, logging, concurrent.futures
from rubix.be.azopenai_resp.api import az_openai_response, PromptBuilder5
from rubix.be.aztranslate.api import translate_texts
from rubix.be.db import rubix_collecton
from datetime import datetime, timedelta

app24004_teachbot_be_mod03_convs_api = APIRouter()

# --- Configure logging ---
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s"
)


def ist_now():
    return (datetime.utcnow() + timedelta(hours=5, minutes=30)).strftime("%Y-%m-%dT%H:%M:%S.%f")
    
def qs_to_json(quiz_str: str):
    """
    Convert a quiz string with | separated fields and ~ separated questions
    into structured JSON. Always returns valid JSON, skipping malformed parts.
    """
    quiz_json = []
    # Split into individual questions
    questions = quiz_str.strip().split("~")
    
    for q_line in questions:
        if not q_line.strip():
            continue
        try:
            parts = [p.strip() for p in q_line.strip().split("|")]
            if len(parts) < 7:
                logging.warning(f"Skipping malformed question line: {q_line}")
                continue  # skip malformed lines

            # Extract fields safely
            question = parts[0].strip() if parts[0] else ""

            options = {}
            for i in range(1, 5):
                try:
                    options[str(i)] = parts[i].strip()
                except IndexError:
                    options[str(i)] = ""  # fallback if missing

            # Answer index (numeric)
            answer_idx = None
            try:
                answer_part = parts[5].strip()
                if answer_part.lower().startswith("answer:"):
                    answer_idx = int(answer_part.replace("Answer:", "").strip())
            except Exception:
                logging.error(f"Invalid answer index in line: {q_line}")
                answer_idx = None

            # Answer notes
            answer_notes = ""
            try:
                notes_part = parts[6].strip()
                if notes_part.lower().startswith("answer notes:"):
                    answer_notes = notes_part.replace("Answer Notes:", "").strip()
                else:
                    answer_notes = notes_part
            except Exception:
                answer_notes = ""

            quiz_json.append({
                "question": question,
                "options": options,
                "answer": answer_idx,
                "answer_notes": answer_notes
            })

        except Exception as e:
            logging.error(f"Error parsing question line: {q_line} | {e}")
            continue

    return quiz_json


def get_str(value):
    """
    Converts the input to a stripped string.
    Returns an empty string if the input is None, blank, or falsy.
    """
    return str(value or '').strip()

def build_data_url_from_base64(base64_str, mime_type="image/jpeg"):
    # Strip off any prefix like "data:image/jpeg;base64," if present
    match = re.match(r"^data:(.*?);base64,(.*)$", base64_str)
    if match:
        mime_type = match.group(1)
        base64_str = match.group(2)

    # Ensure it's a clean base64 string
    base64_str = base64_str.strip()

    # Construct data URL
    return f"data:{mime_type};base64,{base64_str}"

@app24004_teachbot_be_mod03_convs_api.post("/ask", response_description="")
async def ask(request: Request):
    q = await request.json()   
    #print (q)
        
    print ('..................q[j_ses]................................')
    print (q['j_ses'])
    _lang = q['q_lang']
    _slang = _lang[:2]
    _text = q['q_text']
    
    _grade = q['j_ses']['grade']['name']
    _subject = q['j_ses']['subject']['name']
    _chapter = q['j_ses']['chapter']['name']
    _topics = q['j_ses']['topics']
    #print (_grade,' | ',_subject,' | ',_chapter,' | ',_topics)

    if (_slang != 'en'):
        _text = translate_texts(_slang,'en',[_text])[0]

    builder = PromptBuilder5()    

    if ('q_image_b64' in q and get_str(q['q_image_b64']) !=  ''):
        #If image is there - don't limit answers to the topic.
        builder.set_system_message("You are a high school teacher.", "en-IN") \
               .set_pre_prompt_context("You are teaching grade " + _grade + " in " + _subject +
                ". The focus topics are: " + _topics +
                ".", "en-IN") \
                .set_prompt_text(_text, "en-IN") 

        print ('Processing image')
        base64_str = q['q_image_b64']  # Should be a base64-encoded JPEG string
        image_data_url = build_data_url_from_base64(base64_str, mime_type="image/jpeg")   
        #print (image_data_url)
        
        # ✅ Use add_base64_image to pass base64 images 
        builder.add_image_url(image_data_url, "en-IN")
        #builder.add_base64_image(image_data_url, "en-IN")
    else:
        #If image is NOT there - limit answers to the topic.
        builder.set_system_message("You are a high school teacher.", "en-IN") \
               .set_pre_prompt_context("You are teaching grade " + _grade + " in " + _subject +
                ". The focus topics are: " + _topics +
                ". Provide answers strictly within these topics.", "en-IN") \
                .set_prompt_text(_text, "en-IN") \
                .set_post_prompt_context("If the question is outside the given topics, reply only with: "
                    'This is not covered in the list of topics for this chapter.', "en-IN")
    
    
    if ('q_md_url' in q and get_str(q['q_md_url']) !=  ''):
        print ('Processing MD URL')
        builder.embed_file_from_url(q['q_md_url'])

    # Default length policy: 3 sentences
    resp = az_openai_response(
        messages=builder.build_input()
    )
    
    if (_slang != 'en'):
        resp = translate_texts('en',_slang,[resp])[0]
    
    #print("Response:", resp)
    
    #curr_ses = request.headers['x-curr-ses']          
    #j_curr_ctx = json.loads(curr_ses)
    curr_ses_b64 = request.headers['x-curr-ses']
    curr_ses_bytes = base64.b64decode(curr_ses_b64)
    curr_ses_str = curr_ses_bytes.decode('utf-8')
    j_curr_ctx = json.loads(curr_ses_str)
    #print('j_curr_ctx!!!!!!!!!!!',j_curr_ctx)
    conv_id = j_curr_ctx["app"]["conv_id"]

    #j_conv = {'conv_id':q['conv_id'],'l':q['q_lang'],'q':q['q_text'],'a':resp[0]}
    j_conv = {'conv_id':conv_id,'type':'ASK','l':q['q_lang'],'q':q['q_text'],'a':resp}
    log_conv(request,j_conv)
    return resp
    
@app24004_teachbot_be_mod03_convs_api.post("/quiz", response_description="")
async def quiz(request: Request):
    q = await request.json()   
    print (q)

    # --- Inputs ---
    _lang = q['q_lang']                 # e.g., 'en-IN' or 'ta-IN'
    _slang = _lang[:2]                  # e.g., 'en' or 'ta'
    _q_count = int(q['q_count'])             # number of questions)

    _grade = q['j_ses']['grade']
    _subject = q['j_ses']['subject']
    _chapter = q['j_ses']['chapter']
    _topics = q['j_ses']['topics']

    # --- Config ---
    batch_size = 1   # questions per thread
    batches = (_q_count + batch_size - 1) // batch_size

    # --- Worker function: generate a batch of questions in English ---
    def generate_batch(batch_id, q_count):
        logging.info(f"Starting batch {batch_id} with {q_count} questions")
        builder = PromptBuilder5()
        builder.set_system_message("You are a high school teacher.", "en-IN") \
               .set_pre_prompt_context(f"You are teaching {_grade} in {_subject}.", "en-IN") \
               .set_post_prompt_context(
                   "Return only the quiz content. Use '|' between fields and '~' between questions. "
                   "Do not add commentary, numbering, or notes.",
                   "en-IN"
               ) \
               .set_output_format(
                   "What is Earth?|Option A : Planet|Option B : Star|Option C : Galaxy|Option D : Asteroid|Answer: 1|Answer Notes: Earth orbits the Sun.~"
                   "Which planet is known as the Red Planet?|Option A : Mercury|Option B : Venus|Option C : Mars|Option D : Jupiter|Answer: 3|Answer Notes: Mars appears red due to iron oxide on its surface.",
                   "en-IN",
                   "text"
               )

        # --- If markdown URL is provided, embed it ---
        if 'q_md_url' in q and q['q_md_url'].strip() != '':
            logging.info("📄 Processing MD URL")
            builder.embed_file_from_url(q['q_md_url'])
            prompt_text = (
                f"Generate {q_count} multiple-choice questions in English based on the content provided "
                f"in the attached markdown file. Focus on {_chapter} and topics around {_topics}. "
                f"Each question must have 4 options labeled 'Option A :', 'Option B :', 'Option C :', 'Option D :'. "
                f"Return the correct answer as its numeric index (1–4). Include a short one-sentence explanation "
                f"as 'Answer Notes'. Do not prefix questions with Qn or any numbering. Use '|' between fields "
                f"in a question and '~' between questions."
            )
        else:
            prompt_text = (
                f"Generate {q_count} multiple-choice questions in English about {_chapter}, "
                f"including topics around {_topics}. Each question must have 4 options labeled "
                f"'Option A :', 'Option B :', 'Option C :', 'Option D :'. Return the correct answer "
                f"as its numeric index (1–4). Include a short one-sentence explanation as 'Answer Notes'. "
                f"Do not prefix questions with Qn or any numbering. Use '|' between fields in a question "
                f"and '~' between questions."
            )

        builder.set_prompt_text(prompt_text, "en-IN")

        response_text = az_openai_response(messages=builder.build_input())
        raw_questions = response_text.strip().split("~")

        # ✅ Filter out invalid/malformed questions immediately
        valid_questions = []
        for q_line in raw_questions:
            parts = q_line.strip().split("|")
            if len(parts) >= 7 and parts[0].strip() != "":
                valid_questions.append(q_line.strip())
            else:
                logging.warning(f"Batch {batch_id}: Skipping invalid question line: {q_line}")

        logging.info(f"Finished batch {batch_id} with {len(valid_questions)} valid questions")
        return valid_questions

    # --- Run in parallel ---
    start_tm = time.time()
    aggregated_quiz = []
    with concurrent.futures.ThreadPoolExecutor() as executor:
        futures = [executor.submit(generate_batch, i, batch_size) for i in range(batches)]
        for future in concurrent.futures.as_completed(futures):
            try:
                batch_result = future.result()
                if batch_result:  # ✅ only extend if non-empty
                    aggregated_quiz.extend(batch_result)
                else:
                    logging.warning("Received empty batch result, skipping.")
            except Exception as e:
                logging.error(f"⚠️ Error in batch execution: {e}")

    # --- Aggregate into one string (~ separated) ---
    aggregated_str = "~".join(aggregated_quiz)

    mid_tm = time.time()
    logging.info("✅ Raw Quiz String (~ separated):")
    logging.info(aggregated_str)

    # --- Translate if target language is not English ---
    if _slang != 'en':
        logging.info(f"Translating quiz to target language: {_slang}")
        all_text_blocks = []
        question_map = []
        for q_line in aggregated_quiz:
            parts = q_line.split("|")
            if len(parts) < 7:
                logging.warning(f"Skipping malformed line during translation: {q_line}")
                continue
            text_blocks = [parts[0], parts[1], parts[2], parts[3], parts[4], parts[-1]]
            all_text_blocks.extend(text_blocks)
            question_map.append((parts, len(text_blocks)))

        translated_all = translate_texts("en", _slang, all_text_blocks)

        translated_questions = []
        idx = 0
        for parts, block_count in question_map:
            translated_blocks = translated_all[idx: idx + block_count]
            idx += block_count
            new_line = (
                f"{translated_blocks[0]}|{translated_blocks[1]}|{translated_blocks[2]}|"
                f"{translated_blocks[3]}|{translated_blocks[4]}|{parts[5]}|{translated_blocks[5]}"
            )
            translated_questions.append(new_line)

        aggregated_str = "~".join(translated_questions)

    # --- Convert to JSON ---
    if not aggregated_quiz:
        logging.error("No valid quizzes generated. Returning empty list.")
        return []

    logging.info("Converting quiz string to JSON")
    quiz_json = qs_to_json(aggregated_str)

    end_tm = time.time()
    logging.info(f"⏱️ Total Parallel Quiz Generation took {mid_tm - start_tm:.2f} seconds")
    logging.info(f"⏱️ Total Translation took {end_tm - mid_tm:.2f} seconds")
    return quiz_json

def parse_questions(output_text: str) -> list[str]:
    """
    Splits a string of questions separated by '|' into a list of questions.
    Cleans up whitespace and ignores empty entries.
    """
    return [q.strip() for q in output_text.split("|") if q.strip()]
    
@app24004_teachbot_be_mod03_convs_api.post("/test", response_description="")
async def test(request: Request):
    q = await request.json()   
    print (q)
        
    # --- Inputs ---
    #_lang = q['q_lang']                 # e.g., 'en-IN' or 'ta-IN'
    _lang = 'en-IN'
    _slang = _lang[:2]                  # e.g., 'en' or 'ta'
    _q_count = int(q['q_count'])             # number of questions)

    #_grade = q['j_ses']['grade']
    #_subject = q['j_ses']['subject']
    #_chapter = q['j_ses']['chapter']
    #_topics = q['j_ses']['topics']
    
    builder = PromptBuilder5()
    builder.set_system_message("You are a high school teacher.", "en-IN") \
       .set_prompt_text(
           f"Generate {_q_count} open-ended questions from the given markdown. "
           f"Return them as a single string separated by '|'.", "en-IN"
       ) \
       .set_output_format("Output must be a list of questions separated by '|'.", "en-IN", output_type="markdown")

    if ('q_md_url' in q and get_str(q['q_md_url']) !=  ''):
        print ('Processing MD URL')
        builder.embed_file_from_url(q['q_md_url'])

    response = az_openai_response(
        messages=builder.build_input()
    )

    j_qlist = parse_questions(response) 

    return j_qlist 
    
    
def parse_evaluation(output_text: str) -> dict:
    """
    Safe parser for evaluation output into structured JSON.
    Always returns valid JSON, ignoring malformed parts.
    """
    evaluations = []
    grammar_total = 0
    accuracy_total = 0
    count = 0

    for line in output_text.strip().splitlines():
        if not line.strip():
            continue
        parts = [p.strip() for p in line.split("|")]
        entry = {}
        for p in parts:
            try:
                if p.lower().startswith("question:"):
                    entry["question"] = p.split(":", 1)[1].strip()
                elif p.lower().startswith("answer:"):
                    entry["answer"] = p.split(":", 1)[1].strip()
                elif p.lower().startswith("grammar:"):
                    score = p.split(":", 1)[1].strip()
                    grammar_score = int(score.split("/")[0])
                    entry["grammar"] = grammar_score
                    grammar_total += grammar_score
                elif p.lower().startswith("accuracy:"):
                    score = p.split(":", 1)[1].strip()
                    accuracy_score = int(score.split("/")[0])
                    entry["accuracy"] = accuracy_score
                    accuracy_total += accuracy_score
                elif p.lower().startswith("mistakes:"):
                    mistakes_raw = p.split(":", 1)[1].strip()
                    mistakes = [m.strip() for m in mistakes_raw.split("~") if m.strip()]
                    entry["mistakes"] = mistakes
                elif p.lower().startswith("suggestion:"):
                    suggestions_raw = p.split(":", 1)[1].strip()
                    suggestions = [s.strip() for s in suggestions_raw.split("~") if s.strip()]
                    entry["suggestions"] = suggestions
            except Exception:
                # Skip malformed part but continue parsing
                continue

        if entry:  # only append if something was parsed
            evaluations.append(entry)
            count += 1

    # Compute percentages safely
    overall_grammar = (grammar_total / (10 * count)) * 100 if count else 0
    overall_accuracy = (accuracy_total / (10 * count)) * 100 if count else 0

    return {
        "evaluations": evaluations,
        "summary": {
            "overall_grammar": round(overall_grammar, 2),
            "overall_accuracy": round(overall_accuracy, 2)
        }
    }

    
@app24004_teachbot_be_mod03_convs_api.post("/eval", response_description="")
async def eval(request: Request):
    q = await request.json()   
    print (q)
     
   
    # --- Inputs ---
    #_lang = q['q_lang']                 # e.g., 'en-IN' or 'ta-IN'
    _lang = 'en-IN'
    _slang = _lang[:2]                  # e.g., 'en' or 'ta'
    #_q_count = int(q['q_count'])             # number of questions)

    #_grade = q['j_ses']['grade']
    #_subject = q['j_ses']['subject']
    #_chapter = q['j_ses']['chapter']
    #_topics = q['j_ses']['topics']

    builder = PromptBuilder5()
    builder.set_system_message("You are a high school teacher grading student answers.", "en-IN") \
        .set_prompt_text(
            f"This text is from a English textbook used in schools in India.\n"
            f"It is safe, educational, and intended only for literary analysis.\n"
            f"Please evaluate the student’s answer based on the contents’s themes, language, and literary devices.\n"
            f"Evaluate the following answers. For each answer, provide:\n"
            f"- A grammatical score out of 10\n"
            f"- An accuracy score out of 10\n"
            f"- Mistakes in the answer that need to be corrected\n\n"
            f"- Suggestions on how to rewrite the answer for improvement\n\n"
            f"Give multiple mistakes and suggestions separated by a ~"
            f"Input JSON:\n{q}\n\n",
            "en-IN"
        ) \
        .set_output_format(
            f"Return the output as a '|' separated string for each answer in the format:\n"
            f"Question: <q> | Answer: <a> | Grammar: <score> | Accuracy: <score> | Mistakes: <text>~<text>~<text> | Suggestion: <text>~<text>~<text>", 
            "en-IN", output_type="markdown"
        )

    response = az_openai_response(
        messages=builder.build_input()
    )

    j_eval = parse_evaluation(response)

    #curr_ses = request.headers['x-curr-ses']          
    #j_curr_ctx = json.loads(curr_ses)
    curr_ses_b64 = request.headers['x-curr-ses']
    curr_ses_bytes = base64.b64decode(curr_ses_b64)
    curr_ses_str = curr_ses_bytes.decode('utf-8')
    j_curr_ctx = json.loads(curr_ses_str)
    print('j_curr_ctx',j_curr_ctx)
    conv_id = j_curr_ctx["app"]["conv_id"]

    for ev in j_eval['evaluations']:
        j_conv = {'conv_id':conv_id,'type':'TEST','l':_slang,'q':ev['question'],
            'a':ev['answer'],'s':ev['grammar'],
            'n':ev['mistakes']
        }
        log_conv(request,j_conv)
    return j_eval
    

@app24004_teachbot_be_mod03_convs_api.post("/log", response_description="Log the conversation for reporting")
def log_conv(request: Request,j_conv:dict):
    
    #print('j_conv........',json.dumps(j_conv,indent=2))
    
    ses = request.headers['x-ses']          
    j_ctx = json.loads(ses)
    print('j_ctx........')
    print(j_ctx)

    curr_ses_b64 = request.headers['x-curr-ses']
    curr_ses_bytes = base64.b64decode(curr_ses_b64)
    curr_ses_str = curr_ses_bytes.decode('utf-8')
    j_curr_ctx = json.loads(curr_ses_str)
    #print('j_curr_ctx >>>>>>>>>>>>',j_curr_ctx)
                    
    conv_id = j_conv.get('conv_id')

    # The element you want to push
    conv_element = {
        "mode": j_conv.get('type'),  # ASK, QUIZ, READ, TEST
        "l": j_conv.get('l'),
        "q": j_conv.get('q'),
        "a": j_conv.get('a'),
        "s": j_conv.get('s'),
        "n": j_conv.get('n'),
        "ts": ist_now()
    }

    # The base document if it doesn't exist
    _conv = {
        "_id": conv_id,
        "circle_id": get_str(j_ctx.get('circle_id')),
        "circle_name": get_str(j_ctx.get('circle_name')),
        "district_id": get_str(j_ctx.get('district_id')),
        "district_name": get_str(j_ctx.get('district_name')),
        # "hub_id": get_str(j_ctx.get('hub_id')),
        "hub_id": get_str(j_curr_ctx.get("app", {}).get("member", {}).get("hub_id")),
        # "hub_name": get_str(j_ctx.get('hub_name')),
        "hub_name": get_str(j_curr_ctx.get("app", {}).get("member", {}).get("hub_name")),
        "user_id": get_str(j_ctx.get('id')),
        "user_name": get_str(j_ctx.get('display_name')),

        "grade_id": get_str(j_curr_ctx.get("app", {}).get("curr_book", {}).get("grade_id")),
        "grade_name": get_str(j_curr_ctx.get("app", {}).get("curr_book", {}).get("grade_name")),
        "subject_id": get_str(j_curr_ctx.get("app", {}).get("curr_book", {}).get("subject_id")),
        "subject_name": get_str(j_curr_ctx.get("app", {}).get("curr_book", {}).get("subject_name")),
        "chapter_id": get_str(j_curr_ctx.get("app", {}).get("curr_book", {}).get("chapter_id")),
        "chapter_name": get_str(j_curr_ctx.get("app", {}).get("curr_book", {}).get("chapter_name")),

        "part_id": get_str(j_ctx.get('org_partner_id')),
        "part_name": get_str(j_ctx.get('org_partner_name')),
        "org_id": get_str(j_ctx.get('org_id')),
        "org_name": get_str(j_ctx.get('org_name')),
        "role_id": get_str(j_ctx.get('role_id')),
        "role_name": get_str(j_ctx.get('role_name')),
        "ts": ist_now(),

        # Initialize the array with the first element
        "convs": [conv_element]
    }
    
    print ('_CONV>>>>>>',_conv)
    conv_log = request.app.database["conv_log"]
    conv = conv_log.find_one({"_id": conv_id})

    if conv:
        conv_log.update_one(
            {"_id": conv_id},  # use _id as ses_id
            {"$push": {"convs": jsonable_encoder(conv_element)}}
        )            
    else:
        conv_log.insert_one(_conv)
        
    
#list
@app24004_teachbot_be_mod03_convs_api.get("/list/", response_description="List all conversations")
def list_cls(request: Request, hub : str = '',org : str = '',cls : str = '',sub : str = '', st : str = '', en : str = ''):
    qry = {}
    if 'x-ses' in request.headers:
        #print ('FILTERING ...')
        ses = request.headers['x-ses']        
        j_ctx = json.loads(ses)                
        user_role = str(j_ctx['role_id'])
          
        '''
        if 'school_id' in j_ctx and j_ctx['school_id']:
            qry['org_id'] = str(j_ctx['school_id'])
        else:
            if (user_role == 'STAFF'): qry['part_id'] = str(j_ctx['org_id']) 
            elif (user_role == 'Circle_Admin' or user_role == 'Content_Admin'): qry['circle_id'] = str(j_ctx['circle_id'])
            elif (user_role == 'Hub_Admin'): qry['hub_id'] = str(j_ctx['hub_id'])
            elif (user_role == 'Teacher'): qry['org_id'] = str(j_ctx['org_id'])
            else :
                qry['user_id'] = str(j_ctx['id'])  
        '''

    #Filter by all the query string filter params.
    # if (hub != '') : qry['hub_id'] = hub
    # if (org != '') : qry['org_id'] = org
    if (cls != '') : qry['grade_id'] = cls
    if (sub != '') : qry['subject_id'] = sub
        
    stdt = dt.datetime.strptime('2023-01-01','%Y-%m-%d')
    if (st != '') : stdt = dt.datetime.strptime(st,'%Y-%m-%d')
    endt = dt.datetime.strptime('2030-01-01','%Y-%m-%d')
    if (en != '') : endt = dt.datetime.strptime(en,'%Y-%m-%d') + dt.timedelta(days=1)
    
    qry['ts'] = {'$gte':stdt,'$lte': endt}
    
    #print ('START : ', stdt)
    #print ('END : ', endt)
    print ('FINAL QRY IS : ', qry)

    count = request.app.database["conv_log"].count_documents(qry)
    request.app.database["conv_log"].create_index([('ts', 1)])
    convs = list(request.app.database["conv_log"].find(qry).sort('ts',-1).limit(100))
    # print('CONVS COUNT IS : ',count)
    return {"doc_count":count,"convs":convs}
        
@app24004_teachbot_be_mod03_convs_api.get("/smry/", response_description="Get Summary Report")
def conv_stats(request: Request, part_id : str = '', hub_id : str = '', org_id : str = '', user_id : str = ''):
    
    #print ('req-hdrs : ',request.headers)
    #for k, v in request.headers.items():
    #    print(k)
    
    col_conversations = request.app.database["conv_log"]

    qry = {}
    ses = request.headers['x-ses']          
    j_ctx = json.loads(ses)
    print('j_ctx',j_ctx)

    #curr_ses = request.headers['x-curr-ses']          
    #j_curr_ctx = json.loads(curr_ses)
    curr_ses_b64 = request.headers['x-curr-ses']
    curr_ses_bytes = base64.b64decode(curr_ses_b64)
    curr_ses_str = curr_ses_bytes.decode('utf-8')
    j_curr_ctx = json.loads(curr_ses_str)
    print('j_curr_ctx',j_curr_ctx)
    
    part_id = get_str(j_ctx["members"][0].get('org_partner_id'))
    hub_id = get_str(j_ctx.get('hub_id'))
    org_id = get_str(j_ctx["members"][0].get('org_id'))
    user_id = get_str(j_ctx["members"][0].get('_id'))
    
    j_grp = {"subject":"$subject_name"}
    if (part_id != '') : 
        qry['part_id'] = part_id
        j_grp = {"gb":"$hub_id"}
    if (hub_id != '') : 
        qry['hub_id'] = hub_id
        j_grp = {"gb":"$org_name"}
    if (org_id != '') : 
        qry['org_id'] = org_id
        j_grp = {"gb":"$grade_name"}
    if (user_id != '') : 
        qry['user_id'] = user_id
        j_grp = {"gb":"$subject_name"}
           
    print ('Filtered by : ',qry, ' | Grouped by : ', j_grp)
    #print(list(col_conversations.find({},{'ngo_name':1,'school_name':1,'grade_name':1,'subject_name':1,'topic_name':1,'mode':1,'ts':1})))       
    agg_qry = [
        {
          "$match": qry
        }, 
        {
          "$group" :  
            {"_id" : j_grp,  
             "conv_count" : {"$sum" : 1} 
             }} 
        ]
        
    agg_result = col_conversations.aggregate(agg_qry)     

    result = {}
    result['total_count'] = col_conversations.count_documents(qry)
    result['total_summary'] = list(col_conversations.aggregate(agg_qry))


    no_of_days = 15
    curr_time = dt.datetime.utcnow() + dt.timedelta(hours=5, minutes=30)
    curr_date = curr_time.date()
    #Take current date + 1 as it takes midnight as the cutoff.
    endt = dt.datetime.strptime(str(curr_date),'%Y-%m-%d') + dt.timedelta(days=1)
    stdt = endt - dt.timedelta(days=no_of_days)
    qry['ts'] = {'$gte':stdt,'$lte': endt}

    recent_agg_qry = [
        {
          "$match": qry
        }, 
        {
          "$group" :  
            {"_id" : j_grp,  
             "conv_count" : {"$sum" : 1} 
             }} 
        ]
        
    recent_agg_result = col_conversations.aggregate(recent_agg_qry)     
    result['recent_count'] = col_conversations.count_documents(qry)
    result['recent_summary'] = list(col_conversations.aggregate(agg_qry))

    return result       