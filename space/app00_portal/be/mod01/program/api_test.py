import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from dotenv import dotenv_values
from pymongo import MongoClient
from space.app00_neev.be.main.app import app

config = dotenv_values(".env")
app.database = app.mongodb_client[app.dbname + "_test"]


#TEST CASE FOR CREATE#
def test_create_program(capsys):
    with TestClient(app) as client:
        print('test_create_prog...')
        response = client.post(
            "/api/app00_neev/be/mod01/program/",json={"partner_name": "Thinkar Foundation","partner_id": "TF001","app_name": "Neev App","app_id": "NA2025","program_name": "Neev Program"})
       
        assert response.status_code == 201
        body = response.json()
        assert body.get("partner_name") == "Thinkar Foundation"
        assert body.get("partner_id") == "TF001"
        assert body.get("app_name") == "Neev App"
        assert body.get("app_id") == "NA2025"
        assert body.get("program_name") == "Neev Program"
        assert "_id" in body


# TEST CASE FOR LIST#        
def test_list_program(capsys):
    with TestClient(app) as client:
      with capsys.disabled():
         print('test_delete_program...')
         get_programs_response = client.get("/api/app00_neev/be/mod01/program/")
         assert get_programs_response.status_code == 200        
        
# TEST CASE FOR DELETE#       
def test_delete_program(capsys):
    with TestClient(app) as client:
       with capsys.disabled():
            print('test_delete_program...')
            new_program = client.post("/api/app00_neev/be/mod01/program/",json={"partner_name": "Thinkar Foundation","partner_id": "TF001","app_name": "Neev App","app_id": "NA2025","program_name": "Neev Program"}).json()
            delete_program_response = client.delete("/api/app00_neev/be/mod01/program/" + new_program.get("_id"))
            assert delete_program_response.status_code == 204
 
# # TEST CASE FIND#       
def test_get_program(capsys):
    with TestClient(app) as client:
       with capsys.disabled():
            print('test_get_program ...')
            new_program = client.post("/api/app00_neev/be/mod01/program/",json={"partner_name": "Thinkar Foundation","partner_id": "TF001","app_name": "Neev App","app_id": "NA2025","program_name": "Neev Program"}).json()
            get_program_response = client.get("/api/app00_neev/be/mod01/program/" + new_program.get("_id"))
            assert get_program_response.status_code == 200
            assert get_program_response.json() == new_program            
            
# TEST CASE FOR UPDATE HUB NAME#
def test_update_program_name(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            
            new_program = client.post("/api/app00_neev/be/mod01/program/",json={"partner_name": "Thinkar Foundation","partner_id": "TF001","app_name": "Neev App","app_id": "NA2025","program_name": "Neev Program"}).json()
            response = client.post("/api/app00_neev/be/mod01/program/" + new_program.get("_id"), json={"program_name": "app01-Updated"})
            assert response.status_code == 200
            assert response.json().get("program_name") == "app01-Updated" 
  
# TEST CASE FOR UPDATE PARTNER ID#
def test_update_program_id(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_program_website...')
            new_program = client.post("/api/app00_neev/be/mod01/program/",json={"partner_name": "Thinkar Foundation","partner_id": "TF001","app_name": "Neev App","app_id": "NA2025","program_name": "Neev Program"}).json()
            response = client.post("/api/app00_neev/be/mod01/program/" + new_program.get("_id"), json={"partner_id": "TF0010-Updated"})
            assert response.status_code == 200
            assert response.json().get("partner_id") == "TF0010-Updated" 

# TEST CASE FOR UPDATE THE PARTNER NAME#
def test_update_program_Name(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_program_website...')
            new_program = client.post("/api/app00_neev/be/mod01/program/",json={"partner_name": "Thinkar Foundation","partner_id": "TF001","app_name": "Neev App","app_id": "NA2025","program_name": "Neev Program"}).json()
            response = client.post("/api/app00_neev/be/mod01/program/" + new_program.get("_id"), json={"app_name": "Neev App01-Updated"})
            assert response.status_code == 200
            assert response.json().get("app_name") == "Neev App01-Updated" 
 
# TEST CASE FOR UPDATE THE program_id#
def test_update_program_id(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_program_website...')
            new_program = client.post("/api/app00_neev/be/mod01/program/",json={"partner_name": "Thinkar Foundation","partner_id": "TF001","app_name": "Neev App","app_id": "NA2025","program_name": "Neev Program"}).json()
            response = client.post("/api/app00_neev/be/mod01/program/" + new_program.get("_id"), json={"app_id": "NeevProgram-Updated"})
            assert response.status_code == 200
            assert response.json().get("app_id") == "NeevProgram-Updated" 

# TEST CASE FOR Update the program_id#
def test_update_program_name(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_partner_website...')
            new_program = client.post("/api/app00_neev/be/mod01/program/",json={"partner_name": "Thinkar Foundation","partner_id": "TF001","app_name": "Neev App","app_id": "NA2025","program_name": "Neev Program"}).json()
            response = client.post("/api/app00_neev/be/mod01/program/" + new_program.get("_id"), json={"program_name": "NeevProgram-Updated"})
            assert response.status_code == 200
            assert response.json().get("program_name") == "NeevProgram-Updated" 

# TEST CASE FOR  NEGATIVE #
def test_delete_program_unexisting(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('Testing program for negative...')
            delete_program_response = client.delete("/api/app00_neev/be/mod01/program/unexisting_id")
            assert delete_program_response.status_code == 404 

# TEST CASE FOR NEGATIVE #
def test_get_program_unexisting(capsys):
   with TestClient(app) as client:
        with capsys.disabled():
            print('test_get_program_unexisting...')
            get_program_response = client.get("/api/app00_neev/be/mod01/program/unexisting_id")
            assert get_program_response.status_code == 404

