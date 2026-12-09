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
def test_create_hub(capsys):
    with TestClient(app) as client:
        print('test_create_hub...')
        response = client.post(
            "/api/mod00/hub/",json={"hub_name": "malur", "partner_id": "001", "partner_name": "OSAAT", "circle_id": "KA", "circle_name": "karnataka", "district_id": "kolar", "district_name": "Kolar"}
        )
        assert response.status_code == 201
        body = response.json()
        assert body.get("hub_name") == "malur"
        assert body.get("partner_id") == "001"
        assert body.get("partner_name") == "OSAAT"
        assert body.get("circle_id") == "KA"
        assert body.get("circle_name") == "karnataka"
        assert body.get("district_id") == "kolar"
        assert body.get("district_name") == "Kolar"
        assert "_id" in body
    
# TEST CASE FOR LIST#        
def test_list_hub(capsys):
    with TestClient(app) as client:
      with capsys.disabled():
         print('test_list_hub...')
         get_hubs_response = client.get("/api/mod00/hub/")
         assert get_hubs_response.status_code == 200        
       
# TEST CASE FOR DELETE#       
def test_delete_hub(capsys):
    with TestClient(app) as client:
       with capsys.disabled():
            print('test_delete_hub...')
            new_hub = client.post("/api/mod00/hub/",json={"hub_name": "malur", "partner_id": "001", "partner_name": "OSAAT", "circle_id": "KA", "circle_name": "karnataka", "district_id": "kolar", "district_name": "Kolar"}).json()
            delete_hub_response = client.delete("/api/mod00/hub/" + new_hub.get("_id"))
            assert delete_hub_response.status_code == 204

# # TEST CASE FIND#       
def test_get_hub(capsys):
    with TestClient(app) as client:
       with capsys.disabled():
            print('test_get_hub...')
            new_hub = client.post("/api/mod00/hub/",json={"hub_name": "malur", "partner_id": "001", "partner_name": "OSAAT", "circle_id": "KA", "circle_name": "karnataka", "district_id": "kolar", "district_name": "Kolar"}).json()
            get_hub_response = client.get("/api/mod00/hub/" + new_hub.get("_id"))
            assert get_hub_response.status_code == 200
            assert get_hub_response.json() == new_hub            
           
# TEST CASE FOR UPDATE HUB NAME#
def test_update_hub_name(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_partner_website...')
            new_hub = client.post("/api/mod00/hub/",json={"hub_name": "malur", "partner_id": "001", "partner_name": "OSAAT", "circle_id": "KA", "circle_name": "karnataka", "district_id": "kolar", "district_name": "Kolar"}).json()
            response = client.post("/api/mod00/hub/" + new_hub.get("_id"), json={"hub_name": "kolar"})
            assert response.status_code == 200
            assert response.json().get("hub_name") == "kolar" 
 
# TEST CASE FOR UPDATE PARTNER ID#
def test_update_partner_id(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_partner_id')
            new_hub = client.post("/api/mod00/hub/",json={"hub_name": "malur", "partner_id": "001", "partner_name": "OSAAT", "circle_id": "KA", "circle_name": "karnataka", "district_id": "kolar", "district_name": "Kolar"}).json()
            response = client.post("/api/mod00/hub/" + new_hub.get("_id"), json={"partner_id": "007"})
            assert response.status_code == 200
            assert response.json().get("partner_id") == "007" 

# TEST CASE FOR UPDATE THE PARTNER NAME#
def test_update_partner_Name(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_partner_name')
            new_hub = client.post("/api/mod00/hub/",json={"hub_name": "malur", "partner_id": "001", "partner_name": "OSAAT", "circle_id": "KA", "circle_name": "karnataka", "district_id": "kolar", "district_name": "Kolar"}).json()
            response = client.post("/api/mod00/hub/" + new_hub.get("_id"), json={"partner_name": "sikshana"})
            assert response.status_code == 200
            assert response.json().get("partner_name") == "sikshana" 

# TEST CASE FOR UPDATE THE circle id#
def test_update_circle_id(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_circle_id...')
            new_hub = client.post("/api/mod00/hub/",json={"hub_name": "malur", "partner_id": "001", "partner_name": "OSAAT", "circle_id": "KA", "circle_name": "karnataka", "district_id": "kolar", "district_name": "Kolar"}).json()
            response = client.post("/api/mod00/hub/" + new_hub.get("_id"), json={"circle_id": "005"})
            assert response.status_code == 200
            assert response.json().get("circle_id") == "005" 

# TEST CASE FOR Update the circle name#
def test_update_circle_name(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_circle_name...')
            new_hub = client.post("/api/mod00/hub/",json={"hub_name": "malur", "partner_id": "001", "partner_name": "OSAAT", "circle_id": "KA", "circle_name": "karnataka", "district_id": "kolar", "district_name": "Kolar"}).json()
            response = client.post("/api/mod00/hub/" + new_hub.get("_id"), json={"circle_name": "telangana"})
            assert response.status_code == 200
            assert response.json().get("circle_name") == "telangana" 

# TEST CASE FOR NEGATIVE #
def test_get_hub_unexisting(capsys):
   with TestClient(app) as client:
        with capsys.disabled():
            print('test_get_hub_unexisting...')
            get_hub_response = client.get("/api/mod00/hub/unexisting_id")
            assert get_hub_response.status_code == 404

# TEST CASE FOR  NEGATIVE #
def test_delete_hub_unexisting(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('Testing hub for negative...')
            delete_hub_response = client.delete("/api/mod00/hub/unexisting_id")
            assert delete_hub_response.status_code == 404 



