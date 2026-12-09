from fastapi import APIRouter, Body, Request, Form, Response, HTTPException, status
from fastapi.encoders import jsonable_encoder
from typing import List
import uuid
from store.app24004_teachbot.be.mod02.section.model  import m_sectionCreate,m_sectionUpdate
from rubix.be.db import rubix_collecton

app24004_teachbot_be_mod02_section_api = APIRouter()

    
#CREATE
@app24004_teachbot_be_mod02_section_api.post("/", response_description="Create a new section", 
        status_code=status.HTTP_201_CREATED, response_model=m_sectionCreate)
async def create_section(request: Request, p_section: m_sectionCreate = Body(...)):
    section = jsonable_encoder(p_section)
    xc_sections = rubix_collecton(request.app.database, "sections")
    created_section= xc_sections.create(section)
    return created_section
    
   
#LIST 
@app24004_teachbot_be_mod02_section_api.get("/", response_description="List all section")
def list_section(request: Request,org:str=''):
    qry = {}
    if org!='':
        qry['org_id'] = org
        
    xc_sections = rubix_collecton(request.app.database, "sections")
    sections = xc_sections.find_list(qry)

    return {"sections":sections}
    
    
#DELETE
@app24004_teachbot_be_mod02_section_api.delete("/{id}", response_description="Delete a section")
def delete_section(id: str, request: Request, response: Response):
    xc_sections = rubix_collecton(request.app.database, "sections")
    deleted_count = xc_sections.delete(id)

    if deleted_count == 1:
        response.status_code = status.HTTP_204_NO_CONTENT
        return response

    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"section with ID {id} not found")

#FIND
@app24004_teachbot_be_mod02_section_api.get("/{id}", response_description="Get a single section by id")
def find_section(id: str, request: Request):
    xc_sections = rubix_collecton(request.app.database, "sections")
    section = xc_sections.find_item(id)
    return section

# UPDATE
@app24004_teachbot_be_mod02_section_api.post("/{id}", response_description="Update a section", response_model=m_sectionCreate)
async def update_section(id: str, request: Request, p_section: m_sectionUpdate = Body(...)):
    p = await request.json()
    
    xc_sections = rubix_collecton(request.app.database, "sections")
    updated_section = xc_sections.update(id,p)

    return updated_section