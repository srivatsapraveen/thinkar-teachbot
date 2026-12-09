from fastapi import  APIRouter, Body, Request, Form, Response, HTTPException, status
from fastapi.encoders import jsonable_encoder
from typing import List
import uuid
import json
from store.app24004_teachbot.be.mod01.subject.model import m_subjectCreate, m_subjectUpdate
from rubix.be.db import rubix_collecton

app24004_teachbot_be_mod01_subject_api = APIRouter()

#CREATE
@app24004_teachbot_be_mod01_subject_api.post("/", response_description="Create a new Subject", status_code=status.HTTP_201_CREATED, response_model=m_subjectCreate)
async def create_subject(request: Request, p_subject: m_subjectCreate = Body(...)):
    subject = jsonable_encoder(p_subject)   
    xc_subjects = rubix_collecton(request.app.database, "subjects")
    created_subject = xc_subjects.create(subject)
    
    return created_subject
        
#LIST
@app24004_teachbot_be_mod01_subject_api.get("/", response_description="List all Subjects")
def list_subject(request: Request):
    qry = {}
    xc_subjects = rubix_collecton(request.app.database, "subjects")
    subjects = xc_subjects.find_list(qry)
    
    return {"subjects":subjects}

#FIND
@app24004_teachbot_be_mod01_subject_api.get("/{id}", response_description="Get a single Subject by id")
def find_subject(id: str, request: Request):
    xc_subjects = rubix_collecton(request.app.database, "subjects")
    subject = xc_subjects.find_item(id)
   
    return subject

#DELETE  
@app24004_teachbot_be_mod01_subject_api.delete("/{id}", response_description="Delete a Subject ")
def delete_subject(id: str, request: Request, response: Response):
    xc_subjects = rubix_collecton(request.app.database, "subjects")
    deleted_count = xc_subjects.delete(id)

    if deleted_count == 1:
        response.status_code = status.HTTP_204_NO_CONTENT
        return response
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Subject with ID {id} not found")  
       
#UPDATE
@app24004_teachbot_be_mod01_subject_api.post("/{id}", response_description="Update a Subject", response_model=m_subjectCreate)
async def update_Subject(id: str, request: Request, subject: m_subjectUpdate = Body(...)):
    p = await request.json()   
    xc_subjects = rubix_collecton(request.app.database, "subjects")
    updated_subject = xc_subjects.update(id,p)
    
    return updated_subject   
