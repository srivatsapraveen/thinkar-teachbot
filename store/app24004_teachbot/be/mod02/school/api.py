from fastapi import APIRouter, Body, Request, Form, Response, HTTPException, status
from fastapi.encoders import jsonable_encoder
from typing import List
import uuid,json
from rubix.be.db import rubix_collecton

from store.app24004_teachbot.be.mod02.school.model import m_schoolCreate,m_schoolUpdate

from space.app00_portal.be.mod01.org.model import  m_orgCreate,m_orgUpdate
from space.app00_portal.be.mod01.org.api import  create_org,update_org,delete_org

from space.app00_portal.be.mod01.program.model import  m_programCreate,m_programUpdate
from space.app00_portal.be.mod01.program.api import  create_program,update_program,delete_program

app24004_teachbot_be_mod02_school_api = APIRouter()
    
#CREATE
@app24004_teachbot_be_mod02_school_api.post("/", response_description="Create a new school", status_code=status.HTTP_201_CREATED)
async def create_school(request: Request,p_school: m_schoolCreate = Body(...)):
    #_j = await request.json()
    #print (_j)
    
    school = jsonable_encoder(p_school)
    xc_schools = rubix_collecton(request.app.database, "schools")
    
    org_code = str(uuid.uuid4())

    org_data = {
        "org_type_id": 'SCHOOL',  
        "org_type_name": 'School',
        "org_name": school["school_name"],
        "org_code":school["school_code"],
        "org_circle_id" : school["circle_id"],
        "org_circle_name" : school["circle_name"],
        "org_district_id" : school["district_id"],
        "org_district_name" : school["district_name"],
        "org_partner_id": school["partner_id"],
        "org_partner_name": school["partner_name"]
    }
          
    created_org = await create_org(request, p_item=m_orgCreate(**org_data))

    school["_id"]= created_org["_id"]
    created_school= xc_schools.create(school)
    
    program_data = {
        "prog_id": "PRG202",
        "prog_name": "Neev Education",  
        "app_id": "24004",
        "app_name": "StudyDesk",

        "org_type_id": 'SCHOOL',  
        "org_type_name": 'School',
        "org_id": created_org["_id"],
        "org_name":created_org["org_name"],
        "status_id": "Active",
        "status_name": "Active",
        "circle_id" : school["circle_id"],
        "circle_name" : school["circle_name"],
        "district_id" : school["district_id"],
        "district_name" : school["district_name"]
    }
            
    created_program = await create_program(request, p_program=m_programCreate(**program_data))

    return created_school
  

#LIST  
@app24004_teachbot_be_mod02_school_api.get("/", response_description="List all schools")
async def list_school(request: Request,partner:str='',circle:str='',district:str='',hub:str=''):
    qry = {}
    if partner!='':
        qry['partner_id'] = partner 
    if circle!='':
        qry['circle_id'] = circle
    if district!='':
        qry['district_id'] = district
    if hub!='':
        qry['hub_id'] = hub
    xc_schools = rubix_collecton(request.app.database, "schools")
    schools = xc_schools.find_list(qry)

    return {"schools":schools}

#DELETE    
@app24004_teachbot_be_mod02_school_api.delete("/{id}", response_description="Delete a school")
async def delete_school(id: str, request: Request, response: Response):
    xc_schools = rubix_collecton(request.app.database, "schools")
    deleted_count = xc_schools.delete(id)
    deleted_org = delete_org(id, request, response)

    if deleted_count == 1:
        response.status_code = status.HTTP_204_NO_CONTENT
        return response

    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"school with ID {id} not found")

    

#FIND
@app24004_teachbot_be_mod02_school_api.get("/{id}", response_description="Get a single school by id")
def find_school(id: str, request: Request):
    xc_schools = rubix_collecton(request.app.database, "schools")
    school = xc_schools.find_item(id)
    return school

#UPDATE
@app24004_teachbot_be_mod02_school_api.post("/{id}", response_description="Update a school")
async def update_school(id: str, request: Request, school: m_schoolUpdate = Body(...)):
    p = await request.json()
    
    xc_schools = rubix_collecton(request.app.database, "schools")
    updated_school = xc_schools.update(id,p)
    
    # if 'school_name' in p:
        # org_data = {
            # "org_name": p["school_name"]
        # }   
        # updated_org = await update_org(id, request, m_orgUpdate(**org_data))

    return updated_school    