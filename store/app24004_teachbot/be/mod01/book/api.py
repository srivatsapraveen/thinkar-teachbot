from fastapi import  APIRouter, Body, Request, Form, Response, HTTPException, status
from fastapi.encoders import jsonable_encoder
from typing import List
import uuid
from store.app24004_teachbot.be.mod01.book.model import m_bookCreate,m_bookUpdate
from rubix.be.db import rubix_collecton

app24004_teachbot_be_mod01_book_api = APIRouter()

#CREATE
@app24004_teachbot_be_mod01_book_api.post("/", response_description="Create a new book", status_code=status.HTTP_201_CREATED, response_model=m_bookCreate)
async def create_book(request: Request, p_book: m_bookCreate = Body(...)):
    j_book = jsonable_encoder(p_book)
    xc_books = rubix_collecton(request.app.database, "books")
    created_book= xc_books.create(j_book)    
    return created_book

#LIST FILTERING  
@app24004_teachbot_be_mod01_book_api.get("/info", response_description="List all book")
def list_book_info(request: Request,grade:str='',subject:str = '',status:str = '',catalog:str = '',org:str = ''):
    '''
    Books are mapped to catalogs and catalogs to circles.By default we should only show the books that belong to the given circle (unless circle is '').
    Once we get the books, we should also get the unique catalogs, subjects and grades from the list which will be used in the filters.
    '''
     
#LIST FILTERING  
@app24004_teachbot_be_mod01_book_api.get("/", response_description="List all book")
def list_books(request: Request,circle_id:str='',grade:str='',subject:str = '',status:str = '',catalog:str = '',org:str = '',year:str = ''):
    qry = {}
        
    if grade!='':
        qry['grade_id'] = grade
        
    if subject!='':
        qry['subject_id'] = subject
        
    if status!='':
        qry['status'] = status
        
    if catalog!='':
        qry['catalog_id'] = catalog
    else :
        #Get my catalogs and all public catalogs. Filter books by that list.
        qry['catalog_id'] = catalog
        
    if org!='':
        qry['org_id'] = org
        
    if year!='':
        qry['year_id'] = year
        
    xc_books = rubix_collecton(request.app.database, "books")
    books = xc_books.find_list(qry)
         
    return {"books":books}

#DELETE
@app24004_teachbot_be_mod01_book_api.delete("/{id}", response_description="Delete a book")
def delete_book(id: str, request: Request, response: Response):
    xc_books = rubix_collecton(request.app.database, "books")
    deleted_count = xc_books.delete(id)
    if deleted_count == 1:
        response.status_code = status.HTTP_204_NO_CONTENT
        return response
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"book with ID {id} not found")

#FIND
@app24004_teachbot_be_mod01_book_api.get("/{id}", response_description="Get a single book by id")
def find_book(id: str, request: Request):
    xc_books = rubix_collecton(request.app.database, "books")
    book = xc_books.find_item(id)
    return book 
    
#UPDATE 
@app24004_teachbot_be_mod01_book_api.post("/{id}", response_description="Update a book",response_model=m_bookCreate)
async def update_book(id: str, request: Request, book: m_bookUpdate = Body(...)):
    p = await request.json()
    xc_books = rubix_collecton(request.app.database, "books")
    updated_book = xc_books.update(id,p)

    return updated_book
    
#UPDATE BOOK STATUS    
@app24004_teachbot_be_mod01_book_api.post("/{id}/status", response_description="Update book status")
async def update_book_status(id: str, request: Request, book: m_bookUpdate = Body(...)):
        
        db = request.app.database
        
        new_status = "Draft" if book.status == "Approved" else "Approved"
        
        updated_result = db["books"].update_one(
            {"_id": id},
            {"$set": {"status": new_status}}
        )
        created_book = request.app.database["books"].find_one(
            {"_id": id}
        )
                
        if new_status=='Draft':
            ses = request.headers['x-ses']
            j_ctx = json.loads(ses)
            
            user_data = {
                "userid":str(j_ctx["id"]),
                "username":str(j_ctx["name"]),
                "_id":created_book['_id'],
                "title":created_book['title'],
                "subject_id":created_book['subject_id'],
                "subject_name":created_book['subject_name']
            }
            new_book_user = request.app.database["bookusers"].insert_one(user_data)
            
        else:
            delete_result = request.app.database["bookusers"].delete_one({"_id":id})
        return id
    