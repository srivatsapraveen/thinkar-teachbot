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
def test_create_subject(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_create_subject')
            response = client.post("/api/mod01/subject/",json={"title":"english","desc":"chapter","learning_id":"subject","learning_name":"subject"})
            assert response.status_code == 201
            
            body = response.json()            
            assert body.get("title") == "english"
            assert body.get("desc") == "chapter"           
            assert body.get("learning_name") == "subject"           
            assert "_id" in body
   
#TEST CASE FOR LIST       
def test_list_subject(capsys):
    with TestClient(app) as client:
      with capsys.disabled():
        print('test_list_subject')
        get_subjects_response = client.get("/api/mod01/subject/")
        assert get_subjects_response.status_code == 200
             
#TEST CASE FOR FIND
def test_find_subject(capsys):
    with TestClient(app) as client:
      with capsys.disabled():
        print('test_find_subject')
        new_subject = client.post("/api/mod01/subject/",json={"title":"english","desc":"chapter","learning_id":"subject","learning_name":"subject"}).json()
        get_subject_response = client.get("/api/mod01/subject/" + new_subject.get("_id"))
        assert get_subject_response.status_code == 200
        assert get_subject_response.json() == new_subject

#TEST CASE FOR DELETE 
def test_delete_subject(capsys):
    with TestClient(app) as client:
      with capsys.disabled():
        print('test_delete_subject')
        new_subject = client.post("/api/mod01/subject/",json={"title":"english","desc":"chapter","learning_id":"subject","learning_name":"subject"}).json()

        delete_subject_response = client.delete("/api/mod01/subject/" + new_subject.get("_id"))
        assert delete_subject_response.status_code == 204

#TEST CASE FOR UPDATE
def test_update_title(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_title')
            new_title= client.post("/api/mod01/subject",json={"title":"english","desc":"chapter","learning_id":"subject","learning_name":"subject"}).json()
            response = client.post("/api/mod01/subject/" + new_title.get("_id"), json={"title": "english - Updated"})
            assert response.status_code == 200
            assert response.json().get("title") == "english - Updated"

#TEST CASE FOR UPDATE DESCRIPTION
def test_update_desc(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_desc')
            new_title= client.post("/api/mod01/subject",json={"title":"english","desc":"chapter","learning_id":"subject","learning_name":"subject"}).json()
            response = client.post("/api/mod01/subject/" + new_title.get("_id"), json={"desc": "chapter1 - Updated"})
            assert response.status_code == 200
            assert response.json().get("desc") == "chapter1 - Updated"


def test_update_learning_id(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_learning_id')
            new_title= client.post("/api/mod01/subject",json={"title":"english","desc":"chapter","learning_id":"subject","learning_name":"subject"}).json()
            response = client.post("/api/mod01/subject/" + new_title.get("_id"), json={"learning_id": "language"})
            assert response.status_code == 200
            assert response.json().get("learning_id") == "language"