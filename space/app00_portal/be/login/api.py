from fastapi import APIRouter, Body, Request
from rubix.be.db import rubix_collecton
from rubix.be.login.model import my_login, my_key

from space.app00_portal.be.main.app import app as curr_app

import os    

app00_login_api = APIRouter()

#Default Pwd : Th1nk@rNeev
sys_users = {
'sysadmin@osaat.org':{
    'pwd':'123','display_name':'Teachbot Sys Admin','email':'sysadmin@osaat.org','phone':'0000','org_partner_id':'NONE','org_partner_name':'NONE',
    'members':[
        {'org_id':'b7fd7353-3ee1-46c0-bf65-351fcb02daaf','org_name':'OSAAT Portal','role_id':'ADMIN','role_name':'Administrator','display_name':'OSAAT Sys Admin','email':'sysadmin@osaat.org','phone':'0000'}
    ],
    'programs':[
        {'prog_id':'01','prog_name':'Neev','app_id':'neev100','app_name':'Neev','part_id':'001','part_name':'OSAAT','org_id':'b7fd7353-3ee1-46c0-bf65-351fcb02daaf','org_name':'Neev Portal','role_id':'ADMIN','role_name':'Administrator'}
    ]
  }
}


@app00_login_api.post("/sso/")
async def login_web(request: Request, p_login: my_login):
    return do_login(request, p_login.userid, p_login.pwd, 'SSO')

@app00_login_api.post("/web/")
async def login_web(request: Request, p_login: my_login):
    return do_login(request, p_login.userid, p_login.pwd, 'web')

@app00_login_api.post("/mob/")
async def login_mob(request: Request, p_login: my_login):
    print("mobile login..............")
    return do_login(request, p_login.userid, p_login.pwd, 'mob') 

@app00_login_api.post("/tab/")
async def login_tab(request: Request, p_login: my_login):
    return do_login(request, p_login.userid, p_login.pwd, 'tab')

@app00_login_api.post("/regkey/")
async def register_key(request: Request, p_key: my_key):
    key_id = p_key.key_id
    # org = list(request.app.database["orgs"].find({"org_code": key_id}))
    org = list(rubix_collecton(curr_app.database, "orgs").find_list({"org_code": key_id}))
    
    if len(org) == 1:

        # Add program details if missing
        if "prog_id" not in org[0] or org[0]["prog_id"] is None:
            org[0]["prog_id"] = "PRG201"

        if "prog_name" not in org[0] or org[0]["prog_name"] is None:
            org[0]["prog_name"] = "Neev Health"

        return {
            "success": True,
            "message": "ORG",
            "data": org[0]
        }
    
        return {"success": True, "message": "ORG", "data": org[0]}
    else:
        return {"success": False, "message": "Invalid Key"}

def is_email(uid):
    pattern = r'^[\w\.-]+@[\w\.-]+\.\w+$'
    return re.match(pattern, uid) is not None
    
def do_login(request, uid, pwd, mode):
    print('LOGIN...')
    user_list = []

    user_list = list(rubix_collecton(curr_app.database, "user_accounts").find_list({
        "$or": [{"email": uid}, {"phone": uid}]
    }))

    print('No. of users found:', uid, len(user_list))


    if len(user_list) == 1:
        user_info = user_list[0]
        #Check the password
        if (user_info['pwd'] != pwd and mode!='SSO'):
            ret_val = {"success": False,"message": "INV_CREDS"}
        else:        
            
            member_list = list(rubix_collecton(curr_app.database, "users").find_list({
                "$or": [{"email": uid}, {"phone": uid}]
            }))
            user_info['members'] = member_list

            # Step 2: Extract org_ids
            org_ids = list({member["org_id"] for member in member_list})  # Use set to avoid duplicates

            program_list = list(rubix_collecton(curr_app.database, "programs").find_list({"org_id": {"$in": org_ids}}))
            user_info['programs'] = program_list
            
            print (user_info)
            print ("user_info.................")
            ret_val = {"success": True, "message": "Valid", "data": user_info}
    elif len(user_list) > 1:
        ret_val = {"success": False,"message": "INV_CREDS"}
    else:
        #len of user is 0 - check in hardcoded list.
        ret_val = do_sys_login(uid, pwd)

    return ret_val

def do_sys_login(uid, pwd):
    print('SYS LOGIN...')
    if (uid in sys_users):
        if (sys_users[uid]['pwd'] == pwd):
            print ('1', sys_users[uid])
            return {"success": True,"message": "User Exists","data": sys_users[uid]}
        else:
            print ('2')
            return {"success": False,"message": "INV_CRED"}
    else: 
        print ('3 - User not in DB or in list.')
        return {"success": False,"message": "INV_CRED"}


@app00_login_api.post("/checkpassword")
async def check_password_and_roles(request: Request):
    print("POST /checkpassword called...................")
    data = await request.json()

    user_id = data.get("user_id")
    password = data.get("password")

    if not user_id or not password:
        return {"success": False, "message": "Missing credentials"}

    user_account = curr_app.database["user_accounts"].find_one({
        "_id": user_id
    })

    if not user_account:
        if user_id in sys_users:
            user_account = sys_users[user_id]
        else:
            return {"success": False, "message": "User not found"}

    if user_account["pwd"] != password:
        return {"success": False, "message": "Password invalid"}

    return {"success": True, "message": "Password verified"}
