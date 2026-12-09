from fastapi import  APIRouter, Body, Request, Form, Response, HTTPException, status
from fastapi.encoders import jsonable_encoder
from typing import List
import uuid , json
from rubix.be.db import rubix_collecton
from space.app00_portal.be.mod01.program.model import  m_programCreate,m_programUpdate
from space.app00_portal.be.main.app import app as curr_app

app00_neev_be_mod01_program_api = APIRouter()

#CREATE
@app00_neev_be_mod01_program_api.post("/", response_description="Create a new program", status_code=status.HTTP_201_CREATED, response_model=m_programCreate)
async def create_program(request: Request, p_program: m_programCreate = Body(...)):
    program = jsonable_encoder(p_program)
    xc_programs = rubix_collecton(curr_app.database, "programs")
    created_program = xc_programs.create(program)
    return created_program


#LIST 
@app00_neev_be_mod01_program_api.get("/", response_description="List all program")
def list_program(request: Request,partner:str='',org:str=''):
    qry = {}

    '''
    if mode=='MY':
        qry['org_id'] = org
    else:
        qry['org_partner_id'] = partner
        if org!='':
            qry['org_id'] = {'$ne':partner,'$eq':org}
        else:
            qry['org_id'] = {'$ne':partner}
    '''
    
    if org!='':
        qry['org_id'] = org
        
    xc_programs = rubix_collecton(curr_app.database, "programs")
    programs = xc_programs.find_list(qry)
    return {"programs":programs}
    
#DELETE
@app00_neev_be_mod01_program_api.delete("/{id}", response_description="Delete a program")
def delete_program(id: str, request: Request, response: Response):
    xc_programs = rubix_collecton(curr_app.database, "programs")
    deleted_count = xc_programs.delete(id)
    if deleted_count == 1:
        response.status_code = status.HTTP_204_NO_CONTENT
        return response
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"program with ID {id} not found")

#FIND
@app00_neev_be_mod01_program_api.get("/{id}", response_description="Get a single program by id")
def find_program(id: str, request: Request):
    xc_programs = rubix_collecton(curr_app.database, "programs")
    program = xc_programs.find_item(id)
    return program
   
#UPDATE 
@app00_neev_be_mod01_program_api.post("/{id}", response_description="Update a program", response_model=m_programCreate)
async def update_program(id: str, request: Request, partner: m_programUpdate = Body(...)):
    p = await request.json()
    xc_programs = rubix_collecton(curr_app.database, "programs")
    updated_program = xc_programs.update(id,p)
    return updated_program
    
    
'''
#proguserCases:
@app00_neev_be_mod01_program_api.post("/addts/{pid}", response_description="Add user role and name to program")
async def create_userCase(pid: str,request: Request, p_userCreate: m_userCreate = Body(...)):
    
    j_userCreate = jsonable_encoder(p_userCreate)
    new_userCreate = request.app.database["programs"].update_one(
        {"_id": pid}, {"$push":{"users": j_userCreate}}
    )

    updated_p = request.app.database["programs"].find_one(
        {"_id": pid}
    )
    
    return updated_p
'''


@app00_neev_be_mod01_program_api.delete("/delts/{pid}/{uid}", response_description="Delete a user")
def delete_userCase(pid: str,uid:str, request: Request, response: Response):
    del_programCase = request.app.database["programs"].update_one(
        {"_id": pid}, {"$pull":{"users":{"_id": uid} }}
    )

    updated_user = curr_app.database["exercises"].find_one(
        {"_id": pid}
    )

    return updated_user