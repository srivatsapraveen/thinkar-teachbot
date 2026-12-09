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
def test_create_library(capsys):
    with TestClient(app) as client:
        print('test_create_library...')
        response = client.post(
            "/api/mod00/library/",json={"catalog_name": "Delhi-Board", "partner_id": "001", "partner_name": "OSAAT", "language_id": "en", "language_name": "english", "access_id": "public", "access_name": "public"}
        )
        assert response.status_code == 201
        body = response.json()
        assert body.get("catalog_name") == "Delhi-Board"        
        assert body.get("partner_id") == "001"
        assert body.get("partner_name") == "OSAAT"
        assert body.get("language_id") == "en"
        assert body.get("language_name") == "english"
        assert body.get("access_id") == "public"
        assert body.get("access_name") == "public"        
        assert "_id" in body
    
# TEST CASE FOR LIST#        
def test_list_library(capsys):
    with TestClient(app) as client:
      with capsys.disabled():
         print('test_delete_library...')
         response = client.get("/api/mod00/library/")
         assert response.status_code == 200        
        
# TEST CASE FOR DELETE#       
def test_delete_library(capsys):
    with TestClient(app) as client:
       with capsys.disabled():
            print('test_delete_library...')
            new = client.post("/api/mod00/library/",json={"catalog_name": "Delhi-Board", "partner_id": "001", "partner_name": "OSAAT", "language_id": "en", "language_name": "english", "access_id": "public", "access_name": "public"}).json()
            delete_response = client.delete("/api/mod00/library/" + new.get("_id"))
            assert delete_response.status_code == 204

# # TEST CASE FIND#       
def test_get_library(capsys):
    with TestClient(app) as client:
       with capsys.disabled():
            print('test_get_library...')
            new = client.post("/api/mod00/library/",json={"catalog_name": "Delhi-Board", "partner_id": "001", "partner_name": "OSAAT", "language_id": "en", "language_name": "english", "access_id": "public", "access_name": "public"}).json()
            get_response = client.get("/api/mod00/library/" + new.get("_id"))
            get_data = get_response.json()
            print('new...',new)
            print('get_response...',get_response.json())
            
            assert get_response.status_code == 200
            for key in ['catalog_key']:
                get_data.pop(key, None)
            assert get_data == new 

            
           
# TEST CASE FOR UPDATE CATALOG NAME#
def test_update_catalog_name(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_catalog name...')
            new_hub = client.post("/api/mod00/library/",json={"catalog_name": "Delhi-Board", "partner_id": "001", "partner_name": "OSAAT", "language_id": "en", "language_name": "english", "access_id": "public", "access_name": "public"}).json()
            response = client.post("/api/mod00/library/" + new_hub.get("_id"), json={"catalog_name": "Goa-Board"})
            assert response.status_code == 200
            assert response.json().get("catalog_name") == "Goa-Board" 
 

# TEST CASE FOR UPDATE PARTNER ID#
def test_update_partner_id(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_partner_id...')
            new_hub = client.post("/api/mod00/library/",json={"catalog_name": "Delhi-Board", "partner_id": "001", "partner_name": "OSAAT", "language_id": "en", "language_name": "english", "access_id": "public", "access_name": "public"}).json()
            response = client.post("/api/mod00/library/" + new_hub.get("_id"), json={"partner_id": "002"})
            assert response.status_code == 200
            assert response.json().get("partner_id") == "002" 

# TEST CASE FOR UPDATE THE PARTNER NAME#
def test_update_partner_name(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_partner_name...')
            new_hub = client.post("/api/mod00/library/",json={"catalog_name": "Delhi-Board", "partner_id": "001", "partner_name": "OSAAT", "language_id": "en", "language_name": "english", "access_id": "public", "access_name": "public"}).json()
            response = client.post("/api/mod00/library/" + new_hub.get("_id"), json={"partner_name": "sikshana"})
            assert response.status_code == 200
            assert response.json().get("partner_name") == "sikshana" 
 
# TEST CASE FOR UPDATE THE language_id#
def test_update_language_id(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_language_id...')
            new_hub = client.post("/api/mod00/library/",json={"catalog_name": "Delhi-Board", "partner_id": "001", "partner_name": "OSAAT", "language_id": "en", "language_name": "english", "access_id": "public", "access_name": "public"}).json()
            response = client.post("/api/mod00/library/" + new_hub.get("_id"), json={"language_id": "hi"})
            assert response.status_code == 200
            assert response.json().get("language_id") == "hi" 

# TEST CASE FOR Update the language_name#
def test_update_language_name(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_language_name...')
            new_hub = client.post("/api/mod00/library/",json={"catalog_name": "Delhi-Board", "partner_id": "001", "partner_name": "OSAAT", "language_id": "en", "language_name": "english", "access_id": "public", "access_name": "public"}).json()
            response = client.post("/api/mod00/library/" + new_hub.get("_id"), json={"language_name": "hindi"})
            assert response.status_code == 200
            assert response.json().get("language_name") == "hindi" 


# TEST CASE FOR UPDATE THE access_id#
def test_update_access_id(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_access_id...')
            new_hub = client.post("/api/mod00/library/",json={"catalog_name": "Delhi-Board", "partner_id": "001", "partner_name": "OSAAT", "language_id": "en", "language_name": "english", "access_id": "public", "access_name": "public"}).json()
            response = client.post("/api/mod00/library/" + new_hub.get("_id"), json={"access_id": "private"})
            assert response.status_code == 200
            assert response.json().get("access_id") == "private" 

# TEST CASE FOR Update the language_name#
def test_update_access_name(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_access_name...')
            new_hub = client.post("/api/mod00/library/",json={"catalog_name": "Delhi-Board", "partner_id": "001", "partner_name": "OSAAT", "language_id": "en", "language_name": "english", "access_id": "public", "access_name": "public"}).json()
            response = client.post("/api/mod00/library/" + new_hub.get("_id"), json={"access_name": "private"})
            assert response.status_code == 200
            assert response.json().get("access_name") == "private" 

# TEST CASE FOR NEGATIVE #
def test_get_library_unexisting(capsys):
   with TestClient(app) as client:
        with capsys.disabled():
            print('test_get_library_unexisting...')
            get_response = client.get("/api/mod00/library/unexisting_id")
            assert get_response.status_code == 404  

# TEST CASE FOR  NEGATIVE #
def test_delete_library_unexisting(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('Testing library for negative...')
            delete_response = client.delete("/api/mod00/library/unexisting_id")
            assert delete_response.status_code == 404 


