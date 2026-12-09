from fastapi import  APIRouter, Body, Request, Form, Response, HTTPException, status
from fastapi.encoders import jsonable_encoder
from typing import List
import uuid
from store.app24004_teachbot.be.mod00.hub.model import  m_hubCreate,m_hubUpdate
from rubix.be.db import rubix_collecton
# from store.db import rubix_collecton

app24004_teachbot_be_mod00_hub_api = APIRouter()


#CREATE
@app24004_teachbot_be_mod00_hub_api.post("/", response_description="Create a new hub", status_code=status.HTTP_201_CREATED, response_model=m_hubCreate)
async def create_hub(request: Request, p_hub: m_hubCreate = Body(...)):
    hub = jsonable_encoder(p_hub)
    xc_hubs = rubix_collecton(request.app.database, "hubs")
    created_hub = xc_hubs.create(hub)
    return created_hub
    
#LIST 
@app24004_teachbot_be_mod00_hub_api.get("/", response_description="List all hub")
def list_hub(request: Request,partner:str='',circle:str='', district : str = ''):
    qry = {}
    if partner!='':
         qry['partner_id'] = partner
    if circle!='':
         qry['circle_id'] = circle
    if district!='':
         qry['district_id'] = district
         
    xc_hubs = rubix_collecton(request.app.database, "hubs")
    hubs = xc_hubs.find_list(qry)
    return {"hubs":hubs}

#DELETE
@app24004_teachbot_be_mod00_hub_api.delete("/{id}", response_description="Delete a hub")
def delete_hub(id: str, request: Request, response: Response):
    xc_hubs = rubix_collecton(request.app.database, "hubs")
    deleted_count = xc_hubs.delete(id)
    if deleted_count == 1:
        response.status_code = status.HTTP_204_NO_CONTENT
        return response
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"hub with ID {id} not found")

#FIND
@app24004_teachbot_be_mod00_hub_api.get("/{id}", response_description="Get a single hub by id")
def find_hub(id: str, request: Request):
    xc_hubs = rubix_collecton(request.app.database, "hubs")
    hub = xc_hubs.find_item(id)
    return hub
  
#UPDATE 
@app24004_teachbot_be_mod00_hub_api.post("/{id}", response_description="Update a hub", response_model=m_hubCreate)
async def update_hub(id: str, request: Request, partner: m_hubUpdate = Body(...)):
    p = await request.json()
    xc_hubs = rubix_collecton(request.app.database, "hubs")
    updated_hub = xc_hubs.update(id,p)
    return updated_hub
