from fastapi import  APIRouter, Body, Request, Form, Response, HTTPException, status
from fastapi.encoders import jsonable_encoder
from typing import List
import uuid

from rubix.be.db import rubix_collecton
from space.app00_portal.be.mod01.org.model import  m_orgCreate,m_orgUpdate
from space.app00_portal.be.main.app import app as curr_app

app00_mod01_org_api = APIRouter()

#CREATE
@app00_mod01_org_api.post("/", response_description="Create a new org", status_code=status.HTTP_201_CREATED, response_model=m_orgCreate)
async def create_org(request: Request,  p_item: m_orgCreate = Body(...)):
    org = jsonable_encoder(p_item)
    print("org..................",org)
    item_collection = rubix_collecton(curr_app.database, "orgs")
    created_item = item_collection.create(org)
    return created_item


# LIST
@app00_mod01_org_api.get("/", response_description="List all org")
def list_org(request: Request,qry_type:str='',org_type:str='',partner:str=''):
    qry = {}

    print ('org_type is : ',org_type)
    if org_type != '':
        qry['org_type_id'] = org_type
    else:
        if qry_type == 'C':
            qry['org_type_id'] = {"$in": ['NC','DA','IA']}
        else:
            #qry['org_type_id'] = {"$nin": ['NC','DA','IA']}
            qry['org_type_id'] = {"$nin": ['X']}
    
    
    xc_orgs = rubix_collecton(curr_app.database, "orgs")
    orgs = xc_orgs.find_list(qry)

    return {"orgs":orgs}
    
    

#DELETE
@app00_mod01_org_api.delete("/{id}", response_description="Delete a org")
def delete_org(id: str, request: Request, response: Response):
    xc_orgs = rubix_collecton(curr_app.database, "orgs")
    deleted_count = xc_orgs.delete(id)
    if deleted_count == 1:
        response.status_code = status.HTTP_204_NO_CONTENT
        return response
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"org with ID {id} not found")


#FIND
@app00_mod01_org_api.get("/{id}", response_description="Get a single org by id")
def find_org(id: str, request: Request):
    xc_orgs = rubix_collecton(curr_app.database, "orgs")
    org = xc_orgs.find_item(id)
    return org
 
#UPDATE 
@app00_mod01_org_api.post("/{id}", response_description="Update a org",response_model=m_orgUpdate)
async def update_org(id: str, request: Request, org: m_orgUpdate = Body(...)):
    p = await request.json()
    print('p_org',p)
    xc_orgs = rubix_collecton(curr_app.database, "orgs")
    updated_org = xc_orgs.update(id,p)
    return updated_org
