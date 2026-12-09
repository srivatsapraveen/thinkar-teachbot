import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from dotenv import dotenv_values
from pymongo import MongoClient
from rubix.be.main import x_app
x_app.mode == 'portal'
from store.app24004_teachbot.be.main.app import app

config = dotenv_values(".env")
app.database = app.mongodb_client[app.dbname + "_test"]


#TEST CASE FOR CREATE#
def test_create_section(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_create_section')
            response = client.post("/api/mod02/section/",json={"grade_name":"ab","grade_id":"","section":"k","org_id":"123","org_name":"org01"})
            assert response.status_code == 201
            body = response.json()
            assert body.get("grade_name") == "ab"
            assert body.get("section") == "k"
            assert "_id" in body
 
# TEST CASE FOR LIST       
def test_get_list_section(capsys):
    with TestClient(app) as client:
      with capsys.disabled():
        print('test_get_list_section')
        get_section_response = client.get("/api/mod02/section/")
        assert get_section_response.status_code == 200
        
        
#TEST CASE FOR DELETE#       
def test_delete_section(capsys):
    with TestClient(app) as client:
       with capsys.disabled():
            print('test_delete_section')
            new_section = client.post("/api/mod02/section/",json={"grade_name":"ab","grade_id":"","section":"k","org_id":"123","org_name":"org01"}).json()
            delete_section_response = client.delete("/api/mod02/section/" + new_section.get("_id"))
            assert delete_section_response.status_code == 204
            
#TEST CASE FOR Find
def test_get_section(capsys):
    with TestClient(app) as client:
      with capsys.disabled():
        print('test_get_section')
        new_section = client.post("/api/mod02/section/",json={"grade_name":"ab","grade_id":"","section":"k","org_id":"123","org_name":"org01"}).json()
        get_section_response = client.get("/api/mod02/section/" + new_section.get("_id"))
        assert get_section_response.status_code == 200
        assert get_section_response.json() == new_section
        
#TEST CASE FOR UPDATE SECTION
def test_update_section(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_section')
            new_section = client.post("/api/mod02/section/",json={"grade_name":"ab","grade_id":"","section":"k","org_id":"123","org_name":"org01"}).json()
            response = client.post("/api/mod02/section/" + new_section.get("_id"), json={"section": "k- Updated"})
            assert response.status_code == 200
            assert response.json().get("section") == "k- Updated"
            
#TEST CASE FOR UPDATE GRADE_NAME
def test_update_grade_name(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_grade_name')
            new_grade_name= client.post("/api/mod02/section/",json={"grade_name":"ab","grade_id":"","section":"k","org_id":"123","org_name":"org01"}).json()
            response = client.post("/api/mod02/section/" + new_grade_name.get("_id"), json={"grade_name": "ab- Updated"})
            assert response.status_code == 200
            assert response.json().get("grade_name") == "ab- Updated"
