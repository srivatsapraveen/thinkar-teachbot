from fastapi import APIRouter, Body, Request, Form, Response, HTTPException, status
from fastapi.encoders import jsonable_encoder
from typing import List
import uuid, json
from rubix.be.db import rubix_collecton
from space.app00_portal.be.mod01.user.model import m_userCreate,m_userUpdate, m_userAccount
from space.app00_portal.be.main.app import app as curr_app

app00_mod01_user_api = APIRouter()

####################### User account operations
# THIS NEEDS TO BE BEFORE SO THAT /USER/ACCOUNTS TAKES PRECEDENCE OVER /USER/{ID}
# User_Accounts are created along with create_user
# User_Accounts are never deleted

#LIST 
@app00_mod01_user_api.get("/account/", response_description="List all user accounts")
def list_user_accounts(request: Request,email:str='',phone:str=''):
    print ('Getting all user accounts')
    qry = {}
    if email!='':
        qry['email'] = email
    if phone!='':
        qry['phone'] = phone
        
    xc_user_accounts = rubix_collecton(curr_app.database, "user_accounts")
    user_accounts = xc_user_accounts.find_list(qry)
    return {"user_accounts":user_accounts}

#FIND
@app00_mod01_user_api.get("/account/{id}", response_description="Get a single user by id")
def find_user_account(id: str, request: Request):
    xc_users = rubix_collecton(curr_app.database, "user_accounts")
    users = xc_users.find_item(id)
    return users

@app00_mod01_user_api.get("/account/{idtype}/{id}", response_description="Get a single user by id")
def find_user_account_by(idtype:str,id: str, request: Request):
    xc_users = rubix_collecton(curr_app.database, "user_accounts")
    if idtype == 'email':
        users = xc_users.find_list({'email':id})
        if users:            
            return {'exists':'Y','user':users[0]}
        else:
            return {'exists':'N'}

    if idtype == 'phone':
        users = xc_users.find_list({'phone':id})
        if users:            
            return {'exists':'Y','user':users[0]}
        else:
            return {'exists':'N'}

# UPDATE 
@app00_mod01_user_api.post("/account/{id}", response_description="Update a user account",)
async def update_user_account(id: str, request: Request, user: m_userAccount = Body(...)):
    j_item = await request.json()
    print('prr....userupdate',j_item)
        
    j_ua = {'display_name':j_item['display_name'],'email':j_item['email'],'phone':j_item['phone'],'pwd':j_item['pwd']}
    xc_user_account = rubix_collecton(curr_app.database, "user_accounts")
    updated_user_account = xc_user_account.update(id,j_ua)
    print('updated user account....',updated_user_account)

    return updated_user_account
  
# DELETE 
@app00_mod01_user_api.delete("/account/{id}", response_description="Delete a user account",)
async def delete_user_account(id: str, request: Request):  
    xc_user_accounts = rubix_collecton(curr_app.database, "user_accounts")
    deleted_count = xc_user_accounts.delete(id)
  

####################### User account operations

#CREATE
@app00_mod01_user_api.post("/", response_description="Create a new user", status_code=status.HTTP_201_CREATED)
async def create_user(request: Request, p_item: m_userCreate = Body(...)):
    j_item = jsonable_encoder(p_item)

    #Check if user account exists
    # NOTE : Front end checks that at least one of email or phone is given.
    xc_user_account = rubix_collecton(curr_app.database, "user_accounts")
    if (j_item['email'] == ''):
        user_acc_list = list(xc_user_account.find_list({"phone": j_item['phone']}))
    elif (j_item['phone'] == ''):
        user_acc_list = list(xc_user_account.find_list({"email": j_item['email']}))    
    else:
        #if both are not blank and given.
        user_acc_list = list(xc_user_account.find_list({"$or": [{"email": j_item['email']}, {"phone": j_item['phone']}]}))
    
    #User account does NOT exist - create user account and also add them to org
    if len(user_acc_list) == 0:
        print ('>>>>>> User Creation : ', j_item)
        j_ua = {'display_name':j_item['display_name'],'email':j_item['email'],'phone':j_item['phone'],'pwd':j_item['pwd']}
        created_user_account = xc_user_account.create(j_ua)
        j_item['user_id'] = created_user_account['_id']
    else:
        #This only happens if email or phone is blank and is now entered.
        _id = user_acc_list[0]['_id']
        j_ua = {'display_name':j_item['display_name'],'email':j_item['email'],'phone':j_item['phone']}
        if (j_item['pwd'] != '***'):
            j_ua['pwd'] = j_item['pwd']
            
        updated_user_account = xc_user_account.update(_id,j_ua)
        j_item['user_id'] = _id  
    
    #Check if user exists in org
    xc_users = rubix_collecton(curr_app.database, "users")
    org_user_list = list(xc_users.find_list({'user_id':j_item['user_id'],'org_id':j_item['org_id']}))

    #Clear off pwd info for all other operations.
    if ('pwd' in j_item):
        #j_item.pop('pwd', None)
        j_item['pwd'] = '***'

    #Users does NOT exist in the org - add user to the org
    if len(org_user_list) == 0:        
        created_user = xc_users.create(j_item)
        return {'success':'Y',"user_id":j_item['user_id']}
    #Users exists in the org - update the org_user info.
    else:
        if ('_id' in j_item): j_item.pop('_id', None)
        _id = org_user_list[0]['_id']
        updated_user = xc_users.update(_id,j_item)
        return {'success':'N','msg':'Existing user updated',"user_id":j_item['user_id']}
    
  
#LIST 
@app00_mod01_user_api.get("/", response_description="List all user")
def list_user(request: Request,email:str='',phone:str='',org:str='',role:str='',partner:str='',user_id:str=''):
    qry = {}

    if org!='':
        qry['org_id'] = org
        #qry['org_id'] = {'$ne':partner,'$eq':org}
    #else:
    #    qry['org_id'] = {'$ne':partner}

    if role!='':
        if role=='EMP':
            qry['role_id'] = {"$in": ['ADMIN','STAFF']}
        elif role=='MEM':
            qry['role_id'] = {"$in": ['MEMBER']}
        else:
            qry['role_id'] = role
        
    if email!='':
        qry['email'] = email
    if phone!='':
        qry['phone'] = phone
    if user_id!='':
        qry['user_id'] = user_id
        
    xc_users = rubix_collecton(curr_app.database, "users")
    users = xc_users.find_list(qry)
    
    print (json.dumps(users,indent=2))
    return {"users":users}
  
#FIND
@app00_mod01_user_api.get("/{id}", response_description="Get a single user by id")
def find_user(id: str, request: Request):
    xc_users = rubix_collecton(curr_app.database, "users")
    users = xc_users.find_item(id)
    return users

#DELETE
@app00_mod01_user_api.delete("/{id}", response_description="Delete a user")
def delete_user(id: str, request: Request, response: Response):

    #Note : To actually delete a user - call delete user_account. Here we ONLY delete the user from the org.
    #xc_user_accounts = rubix_collecton(curr_app.database, "user_accounts")
    #deleted_count = xc_user_accounts.delete(id)

    xc_users = rubix_collecton(curr_app.database, "users")
    deleted_count = xc_users.delete(id)
    if deleted_count == 1:
        response.status_code = status.HTTP_204_NO_CONTENT
        return response
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"user with ID {id} not found")

# UPDATE 
@app00_mod01_user_api.post("/{user_id}", response_description="Update a user",)
async def update_user(user_id: str, request: Request, p_item: m_userUpdate = Body(...)):
    #j_item = await request.json()
    j_item = jsonable_encoder(p_item)

    #First update user in the users collection.
    xc_users = rubix_collecton(curr_app.database, "users")
    xc_user_list = xc_users.find_list({'user_id':user_id})
    if len(xc_user_list) > 0:
        xc_user = xc_user_list[0] 
        j_ua = {'display_name':j_item['display_name'],'email':j_item['email'],'phone':j_item['phone']}
        if (j_item['pwd'] != '***'):
            j_ua['pwd'] = j_item['pwd']
            j_item['pwd'] = '***'
            
        print ('j_item in update >>>>>>> ',j_item)
        j_user = {'display_name':j_item['display_name'],'email':j_item['email'],'phone':j_item['phone']}
        updated_user = xc_users.update(xc_user['_id'],j_user)
        print('updated_user....',updated_user)

        #Then update the user in the user_accounts.
        xc_users = rubix_collecton(curr_app.database, "user_accounts")
        updated_user = xc_users.update(user_id,j_ua)
        print('updated_user....',updated_user)

        return {'success':'Y'}
    else:
        return {'success':'N'}
    
    '''
    #Check if user account exists
    xc_user_account = rubix_collecton(curr_app.database, "user_accounts")
    user_acc_list = xc_user_account.find_list({})
    updated_user_account = xc_user_account.update(id,j_item)

    user_acc_list = list(xc_user_account.find_list({"$or": [{"email": j_item['email']}, {"phone": j_item['phone']}]}))

    #User account does NOT exist - create user account
    if len(user_acc_list) == 0:
        print ('>>>>>> User Creation : ', j_item)
        j_ua = {'display_name':j_item['display_name'],'email':j_item['email'],'phone':j_item['phone'],'pwd':j_item['pwd']}
        created_user_account = xc_user_account.create(j_ua)
        j_item['user_id'] = created_user_account['_id']

    if ('pwd' in j_item):
        #j_item.pop('pwd', None)
        j_item['pwd'] = ''

    # user_dict = user.dict(exclude_unset=True)
    # user_dict = {k: v for k, v in user.model_dump().items() if v is not None}
    # print('user_dict....',user_dict)        
    #j_ua = #{'display_name':j_item['display_name'],'email':j_item['email'],'phone':j_item['phone']}
    #xc_user_account = rubix_collecton(curr_app.database, "user_accounts")
    #updated_user_account = xc_user_account.update(id,j_ua)


    #return updated_user
    return {'success':'Y'}
    '''

