from fastapi import APIRouter, Body, Request, Form, Response, HTTPException, status
from fastapi.encoders import jsonable_encoder
from typing import List
import datetime as dt
import uuid, os, json
import requests
from rubix.be.db import rubix_collecton
from fastapi import UploadFile, File, Form
from typing import Optional

from store.app24004_teachbot.be.mod04.convs.model import Txt2Trans, AskGPTPayload
from store.app24004_teachbot.be.mod04.convs.openai import complete_a_prompt


app24004_teachbot_be_mod04_convs_api = APIRouter()



@app24004_teachbot_be_mod04_convs_api.post("/askGPT", response_description="")
async def askGPT(request: Request, payload: AskGPTPayload = Body(...)):
    # q = await request.json()   
    q = jsonable_encoder(payload)
    print('q...',q)
    resp = await complete_a_prompt(q);
    
    '''
    c_id = str(uuid.uuid4())
    ses = request.headers['x-ses']        
    j_ctx = json.loads(ses)
    
    #user_role = str(j_ctx['role'])
    #print ('USERS ROLE IS : ', user_role)
    # print (q['pre_prompt'])
    if (q['log'] == 'T'):
        q_text = ''
        if (q['mode'] == 'QR'):
            a_text = json.loads(resp)
            q_text = q['l']
        elif (q['mode'] == 'ASK'):
            a_text = resp
            q_text = q['l']            
        else :
            a_text = resp
            q_text = q['q']
        
        j_conv = {'_id':c_id,
            "mode" : q['mode'],
            "part_id":str(j_ctx['partner_id']),
            "part_name":str(j_ctx['partner_name']),    
            "program_id":str(j_ctx['program_id']),
            "program_name":str(j_ctx['program_name']),
            "org_id":str(j_ctx['org_id']),
            "org_name":str(j_ctx['org_name']),
            "role_id": str(j_ctx['role_id']),
            "role_name": str(j_ctx['role_name']),
            "user_id" : str(j_ctx['id']),
            "user_name" : str(j_ctx['name']),
            "grade_id" : q['grd_id'],
            "grade_name" : q['grd_name'],
            "subject_id" : q['sub_id'],
            "subject_name" : q['sub_name'],
            "chapter_id" : q['chap_id'],
            "chapter_name" : q['chap_name'],
            
            'q':q_text, 
            'a':a_text,
            "ts" : dt.datetime.utcnow() + dt.timedelta(hours=5, minutes=30)
        }
        
        xc_convs = rubix_collecton(request.app.database, "convs")
        created_conv = xc_convs.create(j_conv)
    '''
    
    print('RESP CONTENT : ', resp)
    return  resp


@app24004_teachbot_be_mod04_convs_api.post("/askGPTen", response_description="")
async def askGPT(request: Request):
    q = await request.json()   
    print('q...',q)
    resp = await complete_a_prompt(q);

    print('RESP CONTENT : ', resp)
    return  resp
    
#list
@app24004_teachbot_be_mod04_convs_api.get("/list/", response_description="List all conversations")
def list_cls(request: Request, hub : str = '',org : str = '',cls : str = '',sub : str = '', st : str = '', en : str = ''):
    qry = {}
    if 'x-ses' in request.headers:
        #print ('FILTERING ...')
        ses = request.headers['x-ses']        
        j_ctx = json.loads(ses)
                
        user_role = str(j_ctx['role_id'])        
        if (user_role == 'partner_admin'): qry['part_id'] = str(j_ctx['part_id'])
        elif (user_role == 'hub_admin'): qry['hub_id'] = str(j_ctx['hub_id'])
        elif (user_role == 'org_admin'): qry['org_id'] = str(j_ctx['org_id'])
        else :
            #For teacher, student etc, filter by their user_id
            qry['user_id'] = str(j_ctx['id'])

    #Filter by all the query string filter params.
    if (hub != '') : qry['hub_id'] = hub
    if (org != '') : qry['org_id'] = org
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

    count = request.app.database["convs"].count_documents(qry)
    #request.app.database["convs"].create_index([('ts', 1)])
    convs = list(request.app.database["convs"].find(qry).sort('ts',-1).limit(100))
    # print('CONVS COUNT IS : ',count)
    return {"doc_count":count,"convs":convs}
        
@app24004_teachbot_be_mod04_convs_api.get("/smry/", response_description="Get Summary Report")
def conv_stats(request: Request, part_id : str = '', hub_id : str = '', org_id : str = '', user_id : str = ''):
    col_conversations = request.app.database["convs"]

    qry = {}
    j_grp = {"subject":"$subject_name"}
    if (part_id != '') : 
        qry['part_id'] = part_id
        j_grp = {"gb":"$hub_name"}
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


'''
@app24004_teachbot_be_mod04_convs_api.post("/askGPT", response_description="")
async def askGPT(request: Request, payload: AskGPTPayload = Body(...)):
    center = jsonable_encoder(payload)
    print('center...',center)
    # Build prompt input
    # input_payload = {
        # "pre_prompt": pre_prompt,
        # "post_prompt": post_prompt,
        # "q": q,
        # "l": l,
        # "mode": mode,
        # "log": log,
        # "grd_id": grd_id,
        # "grd_name": grd_name,
        # "sub_id": sub_id,
        # "sub_name": sub_name,
        # "chap_id": chap_id,
        # "chap_name": chap_name,
    # }

    ## if image_path:
        # input_payload["image_path"] = image_path

    # print('input_payload...', input_payload)

    ## Call GPT prompt handler
    # resp = await complete_a_prompt(input_payload)

    # #Log if required
    # if log == 'T':
        # ses = request.headers['x-ses']
        # j_ctx = json.loads(ses)
        # print('j_ctx..', j_ctx)

        # q_text = l if mode == 'ASK' else q
        # a_text = resp if mode != 'QR' else json.loads(resp)

        # j_conv = {
            # '_id': str(uuid.uuid4()),
            # "mode": mode,
            # "part_id": str(j_ctx['partner_id']),
            # "part_name": str(j_ctx['partner_name']),
            # "program_id": str(j_ctx['program_id']),
            # "program_name": str(j_ctx['program_name']),
            # "org_id": str(j_ctx['org_id']),
            # "org_name": str(j_ctx['org_name']),
            # "role_id": str(j_ctx['role_id']),
            # "role_name": str(j_ctx['role_name']),
            # "user_id": str(j_ctx['id']),
            # "user_name": str(j_ctx['name']),
            # "grade_id": grd_id,
            # "grade_name": grd_name,
            # "subject_id": sub_id,
            # "subject_name": sub_name,
            # "chapter_id": chap_id,
            # "chapter_name": chap_name,
            # "q": q_text,
            # "a": a_text,
            # "ts": dt.datetime.utcnow() + dt.timedelta(hours=5, minutes=30)
        # }

        # xc_convs = rubix_collecton(request.app.database, "convs")
        # created_conv = xc_convs.create(j_conv)

    # return resp

 

@app24004_teachbot_be_mod01_convs_api.post("/translate", response_description="")
def translate(request: Request, p_txt: Txt2Trans = Body(...)):
    j_txt = jsonable_encoder(p_txt)
    #j_txt['txt_body'] = 'So, to quote you, you said : ' + j_txt['txt_body']
    #print (j_txt)
    
    resp = translate_a_text(j_txt)
    return resp
  
    
'''