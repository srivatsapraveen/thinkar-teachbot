from fastapi import  APIRouter, Body, Request, Form, Response, HTTPException, status
from fastapi.encoders import jsonable_encoder
from typing import List
import uuid
from store.app24004_teachbot.be.mod00.library.model import  m_libraryCreate,m_libraryUpdate
from rubix.be.db import rubix_collecton
# from store.db import rubix_collecton

app24004_teachbot_be_mod00_library_api = APIRouter()


#CREATE
@app24004_teachbot_be_mod00_library_api.post("/", response_description="Create a new library", status_code=status.HTTP_201_CREATED, response_model=m_libraryCreate)
async def create_library(request: Request, p_library: m_libraryCreate = Body(...)):
    library = jsonable_encoder(p_library)
    library['catalog_key']=str(uuid.uuid4())
    
    xc_librarys = rubix_collecton(request.app.database, "libraries")
    created_library = xc_librarys.create(library)
    return created_library
    
#LIST 
@app24004_teachbot_be_mod00_library_api.get("/", response_description="List all library")
def list_library(request: Request,access:str='',partner_id:str='',lib:str='',circle_id:str=''):
    qry = {}

    if lib == 'ORG': # All catalogs of my ORG 
        qry['partner_id'] = partner_id        
    elif lib == 'PUB': # All public catalogs of other orgs
        qry = {
                "$and": [
                    {"access_id": "public"},
                    {"partner_id": {"$ne": partner_id}}
                ]
            }
    else: # Both of the above - to add into circles. 
        qry = {
                "$or": [
                    {"access_id": "public", "partner_id": {"$ne": partner_id}},
                    {"partner_id": partner_id}
                ]
            }
    
    print (qry)
    xc_librarys = rubix_collecton(request.app.database, "libraries")
    libraries = xc_librarys.find_list(qry)
    return {"libraries":libraries}

#DELETE
@app24004_teachbot_be_mod00_library_api.delete("/{id}", response_description="Delete a library")
def delete_library(id: str, request: Request, response: Response):
    xc_librarys = rubix_collecton(request.app.database, "libraries")
    deleted_count = xc_librarys.delete(id)
    if deleted_count == 1:
        response.status_code = status.HTTP_204_NO_CONTENT
        return response
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"library with ID {id} not found")

#FIND
@app24004_teachbot_be_mod00_library_api.get("/{id}", response_description="Get a single library by id")
def find_library(id: str, request: Request):
    xc_librarys = rubix_collecton(request.app.database, "libraries")
    library = xc_librarys.find_item(id)
    return library
  
#UPDATE 
@app24004_teachbot_be_mod00_library_api.post("/{id}", response_description="Update a library", response_model=m_libraryCreate)
async def update_library(id: str, request: Request, partner: m_libraryUpdate = Body(...)):
    p = await request.json()
    xc_librarys = rubix_collecton(request.app.database, "libraries")
    updated_library = xc_librarys.update(id,p)
    return updated_library
