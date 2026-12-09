from fastapi import APIRouter, Body, Request, Form, Response, HTTPException, status
from fastapi.encoders import jsonable_encoder
from typing import List
import uuid
from store.app24004_teachbot.be.mod01.grade.model  import m_gradeCreate,m_gradeUpdate
from rubix.be.db import rubix_collecton

app24004_teachbot_be_mod01_grade_api = APIRouter()

#CREATE
@app24004_teachbot_be_mod01_grade_api.post("/", response_description="Create a new grade", status_code=status.HTTP_201_CREATED,response_model=m_gradeCreate)
async def create_grade(request: Request, p_grade: m_gradeCreate = Body(...)):
    grade = jsonable_encoder(p_grade)    
    xc_grades = rubix_collecton(request.app.database, "grades")
    created_grade = xc_grades.create(grade)
  
    return created_grade
    
#LIST
@app24004_teachbot_be_mod01_grade_api.get("/", response_description="List all grade")
def list_grade(request: Request):   
    xc_grades = rubix_collecton(request.app.database, "grades")
    grades = xc_grades.find_list({})
    #grades.sort(key=lambda x: x['title'])
        
    return {"grades":grades}
    
#DELETE
@app24004_teachbot_be_mod01_grade_api.delete("/{id}", response_description="Delete a grade")
def delete_grade(id: str, request: Request, response: Response):
    xc_grades = rubix_collecton(request.app.database, "grades")
    deleted_count = xc_grades.delete(id)

    if deleted_count == 1:
        response.status_code = status.HTTP_204_NO_CONTENT
        return response

    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"grade with ID {id} not found")

#FIND
@app24004_teachbot_be_mod01_grade_api.get("/{id}", response_description="Get a single grade by id")
def find_grade(id: str, request: Request):
    xc_grades = rubix_collecton(request.app.database, "grades")
    grade = xc_grades.find_item(id)
    return grade

    
#UPDATE 
@app24004_teachbot_be_mod01_grade_api.post("/{id}", response_description="Update a grade" )
async def update_grade(id: str, request: Request, grade: m_gradeUpdate = Body(...)):
    p = await request.json()   
    xc_grades = rubix_collecton(request.app.database, "grades")
    updated_grade = xc_grades.update(id,p)

    return updated_grade

