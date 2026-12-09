from fastapi import  APIRouter, Body, Request, Form, Response, HTTPException, status
from fastapi.encoders import jsonable_encoder
from typing import List
import uuid, json
from store.app24004_teachbot.be.mod00.user.model import  m_appUserCreate,m_appUserUpdate

from space.app00_portal.be.mod01.user.model import  m_userCreate,m_userUpdate
# from space.app00_portal.be.mod01.user.api import  create_user,update_user,delete_user
from space.app00_portal.be.main.app import app as curr_app   # add this import at top of file

from rubix.be.db import rubix_collecton
# from store.db import rubix_collecton

app24004_mod00_app_user_api = APIRouter()

#CREATE
@app24004_mod00_app_user_api.post("/", response_description="Create a new user", status_code=status.HTTP_201_CREATED)
async def create_app_user(request: Request, p_user: m_appUserCreate = Body(...)):
    from space.app00_portal.be.mod01.user.api import create_user
    app_user = jsonable_encoder(p_user)

    print('app user..',app_user)

    # ses = request.headers['x-ses']          
    # j_ctx = json.loads(ses)
    # print('j_ctx',j_ctx)
    
    user_data = {
        "org_id": app_user['org_id'],
        "org_name": app_user['org_name'],        
        "org_partner_id": app_user['org_partner_id'],
        "org_partner_name": app_user['org_partner_name'],
        "role_id": "STAFF",
        "role_name":"Staff", 

        "user_id":app_user["user_id"],
        "display_name": app_user["display_name"],
        "email": app_user["email"],
        "phone": app_user["phone"],
        "pwd":app_user["pwd"],

        "circle_id": app_user["circle_id"],
        "circle_name":app_user["circle_name"],   
        "district_id": app_user["district_id"],
        "district_name":app_user["district_name"]   
    }
    created_user = await create_user(request, p_item=m_userCreate(**user_data)) 
    print (json.dumps(created_user,indent=2))
    app_user["user_id"]= created_user["user_id"]

    xc_app_users = rubix_collecton(request.app.database, "app04_users")
    app_user_list = list(xc_app_users.find_list({'user_id':app_user["user_id"],'org_id':app_user['org_id']}))

    #Users does NOT exist in the app_user - add user to the app
    if len(app_user_list) == 0:
        if ('pwd' in app_user):
            #j_item.pop('pwd', None)
            app_user['pwd'] = ''
        
        created_app_user= xc_app_users.create(app_user)
        return {'success':'Y',"user_id":app_user["user_id"]}

    #Users exists in the app - update the app_user info.
    else:
        if ('_id' in app_user): app_user.pop('_id', None)
        _id = app_user_list[0]['_id']
        updated_user = xc_app_users.update(_id,app_user)
        return {'success':'N','msg':'Existing user updated.',"user_id":app_user["user_id"]}
    
#LIST 
@app24004_mod00_app_user_api.get("/", response_description="List all user")
def list_app_user(request: Request,org:str='',circle:str='',district:str = '', hub:str='',app_role:str=''):
    #Can ONLY get staff data here.
    qry = {'role_id': 'STAFF'}
    
    #Ideally MUST ALWAYS have org
    if org!='':
         qry['org_id'] = org         
    if circle!='':
         qry['circle_id'] = circle
    if district!='':
         qry['district_id'] = district
    if hub!='':
         qry['hub_id'] = hub
    if app_role!='':
        qry['app_role_id'] = app_role
         
    xc_users = rubix_collecton(request.app.database, "app04_users")
    users = xc_users.find_list(qry)
    return {"users":users}


@app24004_mod00_app_user_api.get("/info/{user_id}", response_description="List all user")
def user_role(user_id: str,request: Request):
    qry = {} 
    qry['user_id'] = user_id    
    xc_users = rubix_collecton(request.app.database, "app04_users")
    users = xc_users.find_list(qry)
    print('users....',users)
    
    if users:        
        return {'success':'Y','user':users[0]}
    else:
        return {'success':'N'}


#DELETE
@app24004_mod00_app_user_api.delete("/{id}", response_description="Delete a user")
def delete_app_user(id: str, request: Request, response: Response):
    from space.app00_portal.be.mod01.user.api import  delete_user
    xc_users = rubix_collecton(request.app.database, "app04_users")
    deleted_count = xc_users.delete(id)
    #deleted_user = delete_user(id, request, response)

    if deleted_count == 1:
        response.status_code = status.HTTP_204_NO_CONTENT
        return response
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"user with ID {id} not found")

#FIND
@app24004_mod00_app_user_api.get("/{id}", response_description="Get a single user by id")
def find_app_user(id: str, request: Request):
    xc_users = rubix_collecton(request.app.database, "app04_users")
    user = xc_users.find_item(id)
    return user
  
#UPDATE 
# @app24004_mod00_app_user_api.post("/{id}", response_description="Update a user")
# async def update_app_user(id: str, request: Request, partner: m_appUserUpdate = Body(...)):
    # from space.app00_portal.be.mod01.user.api import update_user
    # p = await request.json()
    # xc_users = rubix_collecton(request.app.database, "app04_users")
    # updated_user = xc_users.update(id,p)
    # return {'success':'Y','user':updated_user}


#UPDATE
@app24004_mod00_app_user_api.post("/{id}", response_description="Update a user")
async def update_app_user(id: str, request: Request, p_user: m_appUserUpdate = Body(...)):
    xc_app_users = rubix_collecton(request.app.database, "app04_users")   # app04_users table
    xc_user_account = rubix_collecton(curr_app.database, "user_accounts")  # user_accounts table (different db)
    existing_user = xc_app_users.find_item(id)   # find the user by id
    if not existing_user:
        raise HTTPException(status_code=404, detail="user not found")   # stop if not found
    p_user_dict = jsonable_encoder(p_user, exclude_unset=True)   # convert model to dict, only fields actually sent
    # app04_users: update with WHATEVER came in the request, EXCEPT pwd
    app_user_data = {k: v for k, v in p_user_dict.items() if k != 'pwd' and v is not None}
    if app_user_data:
        xc_app_users.update(id, app_user_data)

    # user_accounts: only display_name/email/phone/pwd allowed here, pwd included
    update_data = {}
    if p_user.display_name:
        update_data["display_name"] = p_user.display_name
    if p_user.email:
        update_data["email"] = p_user.email
    if p_user.phone:
        update_data["phone"] = p_user.phone
    if p_user.pwd:
        update_data["pwd"] = p_user.pwd

    account = xc_user_account.find_item(existing_user["user_id"])   # find linked account
    if account and update_data:
        account.update(update_data)                              # all 4 fields go here, pwd included
        xc_user_account.update(existing_user["user_id"], account) # save account back

    return {'success': 'Y'}