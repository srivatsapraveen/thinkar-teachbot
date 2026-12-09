from fastapi import APIRouter, Body, Request, Form, Response, HTTPException, status
from fastapi.encoders import jsonable_encoder
from typing import List
import datetime as dt
import uuid, os, json
import requests
from store.app24004_teachbot.be.mod03.convs.model import Txt2Trans
from store.app24004_teachbot.be.mod03.convs.openai5 import call_prompt
from rubix.be.db import rubix_collecton

app24004_teachbot_be_mod03_convs_api = APIRouter()

@app24004_teachbot_be_mod03_convs_api.post("/ask", response_description="")
async def ask(request: Request):
    q = await request.json()   
    print (q)
    
    
    #if (q['q_lang'] == 'kn-IN'):
    #    resp = 'ಇದು ಸದ್ಯಕ್ಕೆ ಪ್ಲೇಸ್‌ಹೋಲ್ಡರ್ ಪ್ರತಿಕ್ರಿಯೆಯಾಗಿದೆ.'
    #else :
    #    resp = 'This is a place holder response for now.'
    return resp
    
def get_str(value):
    """
    Converts the input to a stripped string.
    Returns an empty string if the input is None, blank, or falsy.
    """
    return str(value or '').strip()
    
@app24004_teachbot_be_mod03_convs_api.post("/askGPT", response_description="")
async def askGPT(request: Request):
    q = await request.json()   
    resp = await complete_a_prompt(q);
    
    c_id = str(uuid.uuid4())
    ses = request.headers['x-ses']        
    j_ctx = json.loads(ses)
    
    print ('USERS ROLE IS j_ctx..: ', j_ctx)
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
        
        school= get_str(j_ctx.get('school_id'))
        
        if school:
            part_info = {
                "part_id": get_str(j_ctx["members"][0].get('org_id')),
                "part_name": get_str(j_ctx["members"][0].get('org_name')),
                "org_id": get_str(j_ctx.get('school_id')),
                "org_name": get_str(j_ctx.get('school_name')),
                "role_id": "Teacher",
                "role_name": "Teacher"
            }
        else:
            part_info = {
                "part_id": get_str(j_ctx["members"][0].get('org_partner_id')),
                "part_name": get_str(j_ctx["members"][0].get('org_partner_name')),
                "org_id": get_str(j_ctx["members"][0].get('org_id')),
                "org_name": get_str(j_ctx["members"][0].get('org_name')),
                "role_id": get_str(j_ctx.get('curr_role_id')),
                "role_name": get_str(j_ctx.get('curr_role_name'))
            }
        
        j_conv = {        
            '_id':c_id,
            "mode" : q['mode'],    
            "circle_id":get_str(j_ctx.get('circle_id')),
            "circle_name":get_str(j_ctx.get('circle_name')),
            "hub_id":get_str(j_ctx.get('hub_id')),
            "hub_name":get_str(j_ctx.get('hub_name')),
            "user_id" : get_str(j_ctx["members"][0].get('_id')),
            "user_name" : get_str(j_ctx["members"][0].get('display_name')),
            "grade_id" : get_str(q.get('grd_id')),
            "grade_name" : get_str(q.get('grd_name')),
            "subject_id" : get_str(q.get('sub_id')),
            "subject_name" : get_str(q.get('sub_name')),
            "chapter_id" : get_str(q.get('chap_id')),
            "chapter_name" : get_str(q.get('chap_name')),
            **part_info,
            'q':q_text, 
            'a':a_text,
            "ts" : dt.datetime.utcnow() + dt.timedelta(hours=5, minutes=30)
        }
        
        print('j_conv...:',j_conv)
        
        xc_convs = rubix_collecton(request.app.database, "convs")
        created_conv = xc_convs.create(j_conv)
            
    # print('RESP CONTENT : ', resp)
    return  resp

@app24004_teachbot_be_mod03_convs_api.post("/translate", response_description="")
def translate(request: Request, p_txt: Txt2Trans = Body(...)):
    j_txt = jsonable_encoder(p_txt)
    #j_txt['txt_body'] = 'So, to quote you, you said : ' + j_txt['txt_body']
    #print (j_txt)
    
    resp = translate_a_text(j_txt)
    return resp
    
@app24004_teachbot_be_mod03_convs_api.post("/translate-quiz", response_description="")
async def translate(request: Request, to_lang:str):
    j_txt = await request.json()   
    print ('e-quiz is : ', j_txt)
    
    #j_txt = jsonable_encoder(p_txt)
    #j_txt['txt_body'] = 'So, to quote you, you said : ' + j_txt['txt_body']
    #print (j_txt)
    
    resp = translate_a_quiz('en',to_lang,j_txt)
    return resp
    
#list
@app24004_teachbot_be_mod03_convs_api.get("/list/", response_description="List all conversations")
def list_cls(request: Request, hub : str = '',org : str = '',cls : str = '',sub : str = '', st : str = '', en : str = ''):
    qry = {}
    if 'x-ses' in request.headers:
        #print ('FILTERING ...')
        ses = request.headers['x-ses']        
        j_ctx = json.loads(ses)                
        user_role = str(j_ctx['curr_role_id'])
            
        if 'school_id' in j_ctx and j_ctx['school_id']:
            qry['org_id'] = str(j_ctx['school_id'])
        else:
            if (user_role == 'STAFF'): qry['part_id'] = str(j_ctx['org_id']) 
            elif (user_role == 'Circle_Admin' or user_role == 'Content_Admin'): qry['circle_id'] = str(j_ctx['circle_id'])
            elif (user_role == 'Hub_Admin'): qry['hub_id'] = str(j_ctx['hub_id'])
            elif (user_role == 'Teacher'): qry['org_id'] = str(j_ctx['org_id'])
            else :
                qry['user_id'] = str(j_ctx['id'])            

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

    count = request.app.database["convs"].count_documents(qry)
    request.app.database["convs"].create_index([('ts', 1)])
    convs = list(request.app.database["convs"].find(qry).sort('ts',-1).limit(100))
    # print('CONVS COUNT IS : ',count)
    return {"doc_count":count,"convs":convs}
        
@app24004_teachbot_be_mod03_convs_api.get("/smry/", response_description="Get Summary Report")
def conv_stats(request: Request, part_id : str = '', hub_id : str = '', org_id : str = '', user_id : str = ''):
    col_conversations = request.app.database["convs"]

    qry = {}
    ses = request.headers['x-ses']          
    j_ctx = json.loads(ses)
    print('j_ctx',j_ctx)
    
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
