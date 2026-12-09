from fastapi import  APIRouter, Body, Request, Form, Response, HTTPException, status
from fastapi.encoders import jsonable_encoder
from typing import List
import uuid , json
from space.app00_portal.be.mod01.district.model import  m_districtCreate,m_districtUpdate
from rubix.be.db import rubix_collecton
from space.app00_portal.be.main.app import app as curr_app

app00_neev_be_mod01_district_api = APIRouter()

#CREATE
@app00_neev_be_mod01_district_api.post("/", response_description="Create a new district", status_code=status.HTTP_201_CREATED, response_model=m_districtCreate)
async def create_district(request: Request, p_district: m_districtCreate = Body(...)):
    district = jsonable_encoder(p_district)
    xc_districts = rubix_collecton(curr_app.database, "districts")
    created_district = xc_districts.create(district)
    return created_district

#LIST 
@app00_neev_be_mod01_district_api.get("/", response_description="List all district")
def list_district(request: Request):
    qry = {}
    xc_districts = rubix_collecton(curr_app.database, "districts")
    districts = xc_districts.find_list(qry)
    return {"districts":districts}
    
#DELETE
@app00_neev_be_mod01_district_api.delete("/{id}", response_description="Delete a district")
def delete_district(id: str, request: Request, response: Response):
    xc_districts = rubix_collecton(curr_app.database, "districts")
    deleted_count = xc_districts.delete(id)
    if deleted_count == 1:
        response.status_code = status.HTTP_204_NO_CONTENT
        return response
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"district with ID {id} not found")

#GET
@app00_neev_be_mod01_district_api.get("/{id}", response_description="Get a single district by id")
def get_district(id: str, request: Request):
    xc_districts = rubix_collecton(curr_app.database, "districts")
    district = xc_districts.find_item(id)
    return district
   
#UPDATE 
@app00_neev_be_mod01_district_api.post("/{id}", response_description="Update a district", response_model=m_districtCreate)
async def update_district(id: str, request: Request, district: m_districtUpdate = Body(...)):
    p = await request.json()
    xc_districts = rubix_collecton(curr_app.database, "districts")
    updated_district = xc_districts.update(id,p)
    return updated_district
    
    


