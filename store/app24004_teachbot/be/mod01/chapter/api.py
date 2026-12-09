from fastapi import APIRouter, Body, Request, Form, Response, HTTPException, status
from fastapi.encoders import jsonable_encoder
from typing import List
import uuid
from store.app24004_teachbot.be.mod01.chapter.model  import m_chapterCreate , m_chapterUpdate
from rubix.be.db import rubix_collecton

app24004_teachbot_be_mod01_chapter_api = APIRouter()

#CREATE
@app24004_teachbot_be_mod01_chapter_api.post("/", response_description="Create a new chapter", status_code=status.HTTP_201_CREATED,response_model=m_chapterCreate)
async def create_Chapter(request: Request, p_chapter: m_chapterCreate = Body(...)):
    chapter = jsonable_encoder(p_chapter)
    
    xc_chapters = rubix_collecton(request.app.database, "chapters")
    created_chapter = xc_chapters.create(chapter)
   
    return created_chapter
    
#LIST
@app24004_teachbot_be_mod01_chapter_api.get("/", response_description="List all chapter")
def list_Chapter(request: Request,book:str='',grade:str='',subject:str = '',status:str = ''):
    qry = {}
    if book!='':
        qry['book_id'] = book

    if grade!='':
        qry['grade_id'] = grade
        
    if subject!='':
        qry['subject_id'] = subject
        
    if status!='':
        qry['status_name'] = status
        
    xc_chapters = rubix_collecton(request.app.database, "chapters")
    chapters = xc_chapters.find_list(qry)
    chapters.sort(key=lambda x: x['title'])

    #ToDo: Return ONLY the top 100. When Filtererd by Class/Subject, wont have more than 100 chapters
    return {"chapters":chapters}

#FIND
@app24004_teachbot_be_mod01_chapter_api.get("/{id}", response_description="Get a single chapter by id")
def find_Chapter(id: str, request: Request):
    xc_chapters = rubix_collecton(request.app.database, "chapters")
    chapter = xc_chapters.find_item(id)
    print ('>>>>>>>>>>>>>>>>>')
    print (chapter)
    return chapter

#DELETE
@app24004_teachbot_be_mod01_chapter_api.delete("/{id}", response_description="Delete a chapter ")
def delete_Chapter(id: str, request: Request, response: Response):
    xc_chapters = rubix_collecton(request.app.database, "chapters")
    deleted_count = xc_chapters.delete(id)

    if deleted_count == 1:
        response.status_code = status.HTTP_204_NO_CONTENT
        return response

    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"chapters with ID {id} not found")

#UPDATE 
@app24004_teachbot_be_mod01_chapter_api.post("/{id}", response_description="Update a chapter" )
async def update_Chapter(id: str, request: Request, chapter:m_chapterUpdate = Body(...)):
    p = await request.json()    
    xc_chapters = rubix_collecton(request.app.database, "chapters")
    updated_chapter = xc_chapters.update(id,p)

    return updated_chapter

# PUSH OTHER FILES
@app24004_teachbot_be_mod01_chapter_api.post("/{chapter_id}/otherfile", response_description="Add other file")
async def add_otherfiles(chapter_id: str, request: Request):
    j_data = await request.json()

    request.app.database["chapters"].update_one(
        {"_id": chapter_id},
        {"$push": {
            "otherfiles": {
                "_id": str(uuid.uuid4()),
                "type": j_data.get("type"),
                "title": j_data.get("title"),
                "file": j_data.get("file")
            }
        }}
    )

    return request.app.database["chapters"].find_one({"_id": chapter_id}) 
    
# REMOVE OTHER FILES
@app24004_teachbot_be_mod01_chapter_api.delete("/{chapter_id}/otherfile/{item_id}", response_description="Remove otherfile")
async def delete_otherfile(chapter_id: str, item_id: str, request: Request):
    request.app.database["chapters"].update_one(
        {"_id": chapter_id},
        {"$pull": {"otherfiles": {"_id": item_id}}}
    )
    updated_chapter = request.app.database["chapters"].find_one({"_id": chapter_id})
    return updated_chapter