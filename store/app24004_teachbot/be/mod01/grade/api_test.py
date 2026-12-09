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

#TEST CASE FOR CREATE
def test_create_grade(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_create_grade')
            response = client.post("/api/mod01/grade/",json={"ngo_id":"123","org_id":"456","title":"tech", "desc":"New grade"})
            assert response.status_code == 201            
            body = response.json()
            assert body.get("ngo_id") == "123"
            assert body.get("org_id") == "456"           
            assert body.get("title") == "tech"
            assert body.get("desc") == "New grade"           
            assert "_id" in body
          
#TEST CASE FOR LIST       
def test_get_grade(capsys):
    with TestClient(app) as client:
      with capsys.disabled():
        print('test_get_grade')
        get_grades_response = client.get("/api/mod01/grade/")
        assert get_grades_response.status_code == 200
       
#TEST CASE FOR DELETE       
def test_delete_grade(capsys):
    with TestClient(app) as client:
       with capsys.disabled():
        print('test_delete_grade') 
        new_grade = client.post("/api/mod01/grade/", json={"ngo_id":"123","org_id":"456","title":"tech", "desc":"New grade"}).json()
        delete_grade_response = client.delete("/api/mod01/grade/" + new_grade.get("_id"))
        assert delete_grade_response.status_code == 204
        
#TEST CASE FIND       
def test_find_grade(capsys):
    with TestClient(app) as client:
       with capsys.disabled():
        print('test_find_grade') 
        new_grade = client.post("/api/mod01/grade/", json={"ngo_id":"123","org_id":"456","title":"tech", "desc":"New grade"}).json()
        get_grade_response = client.get("/api/mod01/grade/" + new_grade.get("_id"))
        assert get_grade_response.status_code == 200
        assert get_grade_response.json() == new_grade
                
#TEST CASE FOR UPDATE NGO_ID 
def test_update_ngo_id(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_ngo_id') 
            new_desc = client.post("/api/mod01/grade/", json={"ngo_id":"123","org_id":"456","title":"tech", "desc":"New grade"}).json()
            response = client.post("/api/mod01/grade/" + new_desc.get("_id"), json={"ngo_id": "123- Updated"})
            assert response.status_code == 200
            assert response.json().get("ngo_id") == "123- Updated"
            
#TEST CASE FOR UPDATE ORG_ID
def test_update_org_id(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_org_id') 
            new_desc = client.post("/api/mod01/grade/", json={"ngo_id":"123","org_id":"456","title":"tech", "desc":"New grade"}).json()
            response = client.post("/api/mod01/grade/" + new_desc.get("_id"), json={"org_id": "456- Updated"})
            assert response.status_code == 200
            assert response.json().get("org_id") == "456- Updated"
            
#TEST CASE FOR UPDATE DESCRIPTION            
def test_update_desc(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_desc') 
            new_desc = client.post("/api/mod01/grade/", json={"ngo_id":"123","org_id":"456","title":"tech", "desc":"New grade"}).json()
            response = client.post("/api/mod01/grade/" + new_desc.get("_id"), json={"desc": "New grade- Updated"})
            assert response.status_code == 200
            assert response.json().get("desc") == "New grade- Updated"

#TEST CASE FOR UPDATE TITLE    
def test_update_title(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_title')
            new_title = client.post("/api/mod01/grade/", json={"ngo_id":"123","org_id":"456","title":"tech", "desc":"New grade"}).json()
            response = client.post("/api/mod01/grade/" + new_title.get("_id"), json={"title": "tech- Updated"})
            assert response.status_code == 200
            assert response.json().get("title") == "tech- Updated"

        