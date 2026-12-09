from fastapi import  APIRouter, Body, Request, Form, Response, HTTPException, status
from fastapi.encoders import jsonable_encoder
from typing import List, Dict
import uuid
from store.app24004_teachbot.be.mod00.circle.model import  m_circleCreate,m_circleUpdate
from rubix.be.db import rubix_collecton
# from store.db import rubix_collecton

app24004_teachbot_be_mod00_circle_api = APIRouter()


#CREATE
@app24004_teachbot_be_mod00_circle_api.post("/", response_description="Create a new circle", status_code=status.HTTP_201_CREATED, response_model=m_circleCreate)
async def create_circle(request: Request, p_circle: m_circleCreate = Body(...)):
    circle = jsonable_encoder(p_circle)
    xc_circles = rubix_collecton(request.app.database, "circles")
    created_circle = xc_circles.create(circle)
    return created_circle
    
#LIST 
@app24004_teachbot_be_mod00_circle_api.get("/", response_description="List all circle")
def list_circle(request: Request,partner:str=''):
    qry = {}
    
    if partner!='':
         qry['partner_id'] = partner
    
    xc_circles = rubix_collecton(request.app.database, "circles")
    circles = xc_circles.find_list(qry)
    return {"circles":circles}

#DELETE
@app24004_teachbot_be_mod00_circle_api.delete("/{id}", response_description="Delete a circle")
def delete_circle(id: str, request: Request, response: Response):
    xc_circles = rubix_collecton(request.app.database, "circles")
    deleted_count = xc_circles.delete(id)
    if deleted_count == 1:
        response.status_code = status.HTTP_204_NO_CONTENT
        return response
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"circle with ID {id} not found")

#FIND BY CODE
@app24004_teachbot_be_mod00_circle_api.get("/info/", response_description="Get a single circle by code")
def find_circle_info(partner_id: str,circle_id: str, request: Request):

    circle = {}
    qry = {}
    qry['partner_id'] = partner_id

    if circle_id!='':
         qry['circle_id'] = circle_id

    print ('$$$$$$>>>>',qry)
    xc_circles = rubix_collecton(request.app.database, "circles")
    circles = xc_circles.find_list(qry)
    
    if (circles): 
        circle = circles[0]
        print (circle)
    
    return circle

#FIND
@app24004_teachbot_be_mod00_circle_api.get("/{id}", response_description="Get a single circle by id")
def find_circle(id: str, request: Request):
    xc_circles = rubix_collecton(request.app.database, "circles")
    circle = xc_circles.find_item(id)
    return circle
  
#UPDATE 
@app24004_teachbot_be_mod00_circle_api.post("/{id}", response_description="Update a circle", response_model=m_circleCreate)
async def update_circle(id: str, request: Request, partner: m_circleUpdate = Body(...)):
    p = await request.json()
    xc_circles = rubix_collecton(request.app.database, "circles")
    updated_circle = xc_circles.update(id,p)
    return updated_circle
 
#Add Catalog 
@app24004_teachbot_be_mod00_circle_api.post("/{circle_id}/catalog", response_description="Add catalog to course")
async def add_catalog_to_circle(circle_id: str, request: Request):
    j_catalog = await request.json()
    
    exists = request.app.database["circles"].find_one(
        {"_id": circle_id, "librarys.catalog_name": j_catalog["catalog_id"]}
    )

    if not exists:
        request.app.database["circles"].update_one(
            {"_id": circle_id},
            {"$push": {"librarys": {
                "catalog_id": j_catalog["catalog_id"],
                "catalog_name": j_catalog["catalog_name"],
                "language_id": j_catalog["language_id"],
                "language_name": j_catalog["language_name"],
            }}}
        )
    return request.app.database["circles"].find_one({"_id": circle_id})

#Delete Catalog
@app24004_teachbot_be_mod00_circle_api.delete("/{circle_id}/catalog/{catalog_id}", response_description="Remove exercise from ")
async def delete_catalog_to_circle(circle_id: str, catalog_id: str, request: Request):
    request.app.database["circles"].update_one(
        {"_id": circle_id},
        {"$pull": {"librarys": {"catalog_id": catalog_id}}}
    )

    updated_circle = request.app.database["circles"].find_one({"_id": circle_id})
    return updated_circle
    
    
# ADD LANGUAGE
@app24004_teachbot_be_mod00_circle_api.post("/{circle_id}/language", response_description="Add language to circle")
async def add_language_to_circle(circle_id: str, request: Request):
    j_lang = await request.json()
    
    exists = request.app.database["circles"].find_one(
        {"_id": circle_id, "languages.lang_id": j_lang["lang_id"]}
    )
    if not exists:
        request.app.database["circles"].update_one(
            {"_id": circle_id},
            {"$push": {"languages": {
                "lang_id": j_lang["lang_id"],
                "lang_name": j_lang["lang_name"],
            }}}
        )

    return request.app.database["circles"].find_one({"_id": circle_id})


# REMOVE LANGUAGE
@app24004_teachbot_be_mod00_circle_api.delete("/{circle_id}/language/{lang_id}", response_description="Remove language from circle")
async def delete_language_from_circle(circle_id: str, lang_id: str, request: Request):
    request.app.database["circles"].update_one(
        {"_id": circle_id},
        {"$pull": {"languages": {"lang_id": lang_id}}}
    )

    updated_circle = request.app.database["circles"].find_one({"_id": circle_id})
    return updated_circle
