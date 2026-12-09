import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from dotenv import dotenv_values
from pymongo import MongoClient
# from store.app00.be.main.app import app
from rubix.be.main import x_app
x_app.mode == 'portal'
from store.app24004_teachbot.be.main.app import app

config = dotenv_values(".env")
app.database = app.mongodb_client[app.dbname + "_test"]


#TEST CASE FOR CREATE#
def test_create_circle(capsys):
    with TestClient(app) as client:
        print('test_create_circle...')
        response = client.post("/api/mod00/circle/",json={"circle_id": "GJ","circle_name": "Gujarat","partner_id": "001","partner_name": "OSAAT"})
        assert response.status_code == 201
        body = response.json()
        assert body.get("circle_name") == "Gujarat"
        assert body.get("partner_name") == "OSAAT"
        assert body.get("partner_id") == "001"
        assert "_id" in body


# TEST CASE FOR LIST        
def test_list_circle(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_list_circle')
            response = client.get("/api/mod00/circle/")
            assert response.status_code == 200


#TEST CASE FOR FIND
def test_get_circle(capsys):
    with TestClient(app) as client:
      with capsys.disabled():
        print('test_get_circle')
        new_circle = client.post("/api/mod00/circle/",json={"circle_id": "GJ","circle_name": "Gujarat","partner_id": "001","partner_name": "OSAAT"}).json()
        get_circle_response = client.get("/api/mod00/circle/" + new_circle.get("_id"))
        assert get_circle_response.status_code == 200
        assert get_circle_response.json() == new_circle


#TEST CASE FOR DELETE    
def test_delete_circle(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
          print('test_delete_circle')
          new_circle = client.post("/api/mod00/circle/",json={"circle_id": "GJ","circle_name": "Gujarat","partner_id": "001","partner_name": "OSAAT"}).json()
          delete_circle_response = client.delete("/api/mod00/circle/" + new_circle.get("_id"))
          assert delete_circle_response.status_code == 204
          
def test_update_circle_name(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print("test_update_circle_name")
            new_circle = client.post("/api/mod00/circle/",json={"circle_id": "GJ","circle_name": "Gujarat","partner_id": "001","partner_name": "OSAAT"}).json()
            response = client.post("/api/mod00/circle/" + new_circle.get("_id"), json={"circle_name": "Goa"})
            assert response.status_code == 200
            assert response.json().get("circle_name") == "Goa"
            
            
def test_update_partner_id(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print("test_update_partner_id")
            new_circle = client.post("/api/mod00/circle/",json={"circle_id": "GJ","circle_name": "Gujarat","partner_id": "001","partner_name": "OSAAT"}).json()
            response = client.post("/api/mod00/circle/" + new_circle.get("_id"), json={"partner_id": "002"})
            assert response.status_code == 200
            assert response.json().get("partner_id") == "002"
            
            
def test_update_partner_name(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print("test_update_partner_name")
            new_circle = client.post("/api/mod00/circle/",json={"circle_id": "GJ","circle_name": "Gujarat","partner_id": "001","partner_name": "OSAAT"}).json()
            response = client.post("/api/mod00/circle/" + new_circle.get("_id"), json={"partner_name": "Sikshana"})
            assert response.status_code == 200
            assert response.json().get("partner_name") == "Sikshana"