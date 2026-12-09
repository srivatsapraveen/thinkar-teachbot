from fastapi import APIRouter, Body, Request, Form, Response, HTTPException, status
from fastapi.encoders import jsonable_encoder
from typing import List
import uuid
import json
from store.app24004_teachbot.be.mod02.student.model import m_studentCreate,m_studentUpdate
# from store.app00.be.mod01.user.api  import create_user,list_user,find_user,delete_user,update_user
# from store.app00.be.mod01.user.model import m_userCreate,m_userUpdate

from space.app00_portal.be.mod01.user.model import  m_userCreate,m_userUpdate
from space.app00_portal.be.mod01.user.api import  create_user,update_user,delete_user

#from store.app00.be.main.app import app as curr_app

from rubix.be.db import rubix_collecton

app24004_teachbot_be_mod02_student_api = APIRouter()

#CREATE
@app24004_teachbot_be_mod02_student_api.post("/", response_description="Create a new student", status_code=status.HTTP_201_CREATED)
async def create_student(request: Request, p_student: m_studentCreate = Body(...)):
    app_user = jsonable_encoder(p_student)
    
    if not app_user.get("user_id"):
        app_user["user_id"] = str(uuid.uuid4())
    user_data = {
        "org_id": app_user["org_id"],
        "org_name": app_user["org_name"],
        "org_partner_id": app_user["org_partner_id"],
        "org_partner_name": app_user["org_partner_name"],
        "role_id": "MEMBER",
        "role_name":"Member" ,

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
    print (created_user)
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
@app24004_teachbot_be_mod02_student_api.get("/", response_description="List all student")
def list_student(request: Request,org:str='',grade:str='',user_id:str=''):
    qry = {}
    qry['role_id'] = 'MEMBER'
    qry['app_role_id'] = 'STUDENT'
    
    if org != '':
        qry['org_id'] = org
        
    if grade!='':
        qry['grade_id'] = grade
    if user_id != '':
        qry['user_id'] = user_id
        
    xc_students = rubix_collecton(request.app.database, "app04_users")
    students = xc_students.find_list(qry)

    return {"students":students}

@app24004_teachbot_be_mod02_student_api.post("/bulk/")
async def bulk_create_student(request: Request):
    payload = await request.json()

    for student in payload:
        await create_student(request, m_studentCreate(**student))

    return {"success": True}
    
#delete
@app24004_teachbot_be_mod02_student_api.delete("/{id}", response_description="Delete a student")
def delete_student(id: str, request: Request, response: Response):
    xc_students = rubix_collecton(request.app.database, "app04_users")
    deleted_count = xc_students.delete(id)
    # deleted_user = delete_user(id, request, response)

    if deleted_count == 1:
        response.status_code = status.HTTP_204_NO_CONTENT
        return response

    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"student with ID {id} not found")


#FIND
@app24004_teachbot_be_mod02_student_api.get("/{id}", response_description="Get a single student by id")
def find_student(id: str, request: Request):
    xc_students = rubix_collecton(request.app.database, "app04_users")
    student = xc_students.find_item(id)
    return student

#UPDATE
@app24004_teachbot_be_mod02_student_api.post("/{id}", response_description="Update a student")
async def update_student(id: str, request: Request, p_student: m_studentUpdate = Body(...)):
    p = await request.json()
    
    xc_students = rubix_collecton(request.app.database, "app04_users")
    updated_student = xc_students.update(id,p)

    return updated_student    
    
