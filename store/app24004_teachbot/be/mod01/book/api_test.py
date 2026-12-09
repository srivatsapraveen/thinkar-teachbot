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
def test_create_book(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_create_book')
            response = client.post("/api/mod01/book/",json={"title": "NCERT",
                "imgurl": "url",
                "subject_id": "kk",
                "subject_name": "Science",
                "grade_id": "htyp",
                "grade_name": "A",
                "status": "Draft",
                "desc": "abc",
                "lang_id": "en",
                "lang_name": "English",
                "catalog_id": "cat001",
                "catalog_name": "Delhi-Board",
                "org_id": "org001",
                "org_name": "Test School"})
            assert response.status_code == 201
            body = response.json()
            assert body.get("title") == "NCERT"
            assert body.get("imgurl") == "url"
            assert body.get("subject_id") == "kk"
            assert body.get("subject_name") == "Science"
            assert body.get("grade_id") == "htyp"
            assert body.get("grade_name") == "A"
            assert body.get("status") == "Draft"
            assert body.get("desc") == "abc"
            assert body.get("lang_id") == "en"
            assert body.get("lang_name") == "English"
            assert body.get("catalog_id") == "cat001"
            assert body.get("catalog_name") == "Delhi-Board"
            assert body.get("org_id") == "org001"
            assert body.get("org_name") == "Test School"
            assert "_id" in body
                    
#TEST CASE FOR LIST        
def test_get_List(capsys):
    with TestClient(app) as client:
      with capsys.disabled():
        print('test_get_List')
        get_books_response = client.get("/api/mod01/book/")
        assert get_books_response.status_code == 200
                     
#TEST CASE FOR FIND
def test_get_book(capsys):
    with TestClient(app) as client:
      with capsys.disabled():
        print('test_get_book')
        new_book = client.post("/api/mod01/book/",json={"title": "NCERT",
                "imgurl": "url",
                "subject_id": "kk",
                "subject_name": "Science",
                "grade_id": "htyp",
                "grade_name": "A",
                "status": "Draft",
                "desc": "abc",
                "lang_id": "en",
                "lang_name": "English",
                "catalog_id": "cat001",
                "catalog_name": "Delhi-Board",
                "org_id": "org001",
                "org_name": "Test School"}).json()
        get_book_response = client.get("/api/mod01/book/" + new_book.get("_id"))
        assert get_book_response.status_code == 200
        assert get_book_response.json() == new_book
        
#TEST CASE FOR DELETE    
def test_delete_book(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
          print('test_delete_book')
          new_book = client.post("/api/mod01/book/",json={"title": "NCERT",
                "imgurl": "url",
                "subject_id": "kk",
                "subject_name": "Science",
                "grade_id": "htyp",
                "grade_name": "A",
                "status": "Draft",
                "desc": "abc",
                "lang_id": "en",
                "lang_name": "English",
                "catalog_id": "cat001",
                "catalog_name": "Delhi-Board",
                "org_id": "org001",
                "org_name": "Test School"}).json()
          delete_book_response = client.delete("/api/mod01/book/" + new_book.get("_id"))
          assert delete_book_response.status_code == 204
    
# ✅ TEST CASE FOR TITLE
def test_update_book_title(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print("test_update_book_title")
            new_book = client.post("/api/mod01/book/", json={
                "title": "NCERT",
                "imgurl": "url",
                "subject_id": "kk",
                "subject_name": "Science",
                "grade_id": "htyp",
                "grade_name": "A",
                "status": "Draft",
                "desc": "abc",
                "lang_id": "en",
                "lang_name": "English",
                "catalog_id": "cat001",
                "catalog_name": "Delhi-Board",
                "org_id": "org001",
                "org_name": "Test School"
            }).json()
            response = client.post(f"/api/mod01/book/{new_book.get('_id')}", json={"title": "NCERT Updated"})
            assert response.status_code == 200
            assert response.json().get("title") == "NCERT Updated"


# ✅ TEST CASE FOR SUBJECT_ID
def test_update_book_subject_id(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print("test_update_book_subject_id")
            new_book = client.post("/api/mod01/book/", json={
                "title": "NCERT",
                "imgurl": "url",
                "subject_id": "kk",
                "subject_name": "Science",
                "grade_id": "htyp",
                "grade_name": "A",
                "status": "Draft",
                "desc": "abc",
                "lang_id": "en",
                "lang_name": "English",
                "catalog_id": "cat001",
                "catalog_name": "Delhi-Board",
                "org_id": "org001",
                "org_name": "Test School"
            }).json()
            response = client.post(f"/api/mod01/book/{new_book.get('_id')}", json={"subject_id": "kk002"})
            assert response.status_code == 200
            assert response.json().get("subject_id") == "kk002"


# ✅ TEST CASE FOR SUBJECT_NAME
def test_update_book_subject_name(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print("test_update_book_subject_name")
            new_book = client.post("/api/mod01/book/", json={
                "title": "NCERT",
                "imgurl": "url",
                "subject_id": "kk",
                "subject_name": "Science",
                "grade_id": "htyp",
                "grade_name": "A",
                "status": "Draft",
                "desc": "abc",
                "lang_id": "en",
                "lang_name": "English",
                "catalog_id": "cat001",
                "catalog_name": "Delhi-Board",
                "org_id": "org001",
                "org_name": "Test School"
            }).json()
            response = client.post(f"/api/mod01/book/{new_book.get('_id')}", json={"subject_name": "Physics"})
            assert response.status_code == 200
            assert response.json().get("subject_name") == "Physics"


# ✅ TEST CASE FOR GRADE_ID
def test_update_book_grade_id(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print("test_update_book_grade_id")
            new_book = client.post("/api/mod01/book/", json={
                "title": "NCERT",
                "imgurl": "url",
                "subject_id": "kk",
                "subject_name": "Science",
                "grade_id": "htyp",
                "grade_name": "A",
                "status": "Draft",
                "desc": "abc",
                "lang_id": "en",
                "lang_name": "English",
                "catalog_id": "cat001",
                "catalog_name": "Delhi-Board",
                "org_id": "org001",
                "org_name": "Test School"
            }).json()
            response = client.post(f"/api/mod01/book/{new_book.get('_id')}", json={"grade_id": "grade002"})
            assert response.status_code == 200
            assert response.json().get("grade_id") == "grade002"


# ✅ TEST CASE FOR GRADE_NAME
def test_update_book_grade_name(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print("test_update_book_grade_name")
            new_book = client.post("/api/mod01/book/", json={
                "title": "NCERT",
                "imgurl": "url",
                "subject_id": "kk",
                "subject_name": "Science",
                "grade_id": "htyp",
                "grade_name": "A",
                "status": "Draft",
                "desc": "abc",
                "lang_id": "en",
                "lang_name": "English",
                "catalog_id": "cat001",
                "catalog_name": "Delhi-Board",
                "org_id": "org001",
                "org_name": "Test School"
            }).json()
            response = client.post(f"/api/mod01/book/{new_book.get('_id')}", json={"grade_name": "B"})
            assert response.status_code == 200
            assert response.json().get("grade_name") == "B"


# ✅ TEST CASE FOR STATUS
def test_update_book_status(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print("test_update_book_status")
            new_book = client.post("/api/mod01/book/", json={
                "title": "NCERT",
                "imgurl": "url",
                "subject_id": "kk",
                "subject_name": "Science",
                "grade_id": "htyp",
                "grade_name": "A",
                "status": "Draft",
                "desc": "abc",
                "lang_id": "en",
                "lang_name": "English",
                "catalog_id": "cat001",
                "catalog_name": "Delhi-Board",
                "org_id": "org001",
                "org_name": "Test School"
            }).json()
            response = client.post(f"/api/mod01/book/{new_book.get('_id')}", json={"status": "Published"})
            assert response.status_code == 200
            assert response.json().get("status") == "Published"


# ✅ TEST CASE FOR DESC
def test_update_book_desc(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print("test_update_book_desc")
            new_book = client.post("/api/mod01/book/", json={
                "title": "NCERT",
                "imgurl": "url",
                "subject_id": "kk",
                "subject_name": "Science",
                "grade_id": "htyp",
                "grade_name": "A",
                "status": "Draft",
                "desc": "abc",
                "lang_id": "en",
                "lang_name": "English",
                "catalog_id": "cat001",
                "catalog_name": "Delhi-Board",
                "org_id": "org001",
                "org_name": "Test School"
            }).json()
            response = client.post(f"/api/mod01/book/{new_book.get('_id')}", json={"desc": "Updated Description"})
            assert response.status_code == 200
            assert response.json().get("desc") == "Updated Description"


# ✅ TEST CASE FOR LANG_ID
def test_update_book_lang_id(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print("test_update_book_lang_id")
            new_book = client.post("/api/mod01/book/", json={
                "title": "NCERT",
                "imgurl": "url",
                "subject_id": "kk",
                "subject_name": "Science",
                "grade_id": "htyp",
                "grade_name": "A",
                "status": "Draft",
                "desc": "abc",
                "lang_id": "en",
                "lang_name": "English",
                "catalog_id": "cat001",
                "catalog_name": "Delhi-Board",
                "org_id": "org001",
                "org_name": "Test School"
            }).json()
            response = client.post(f"/api/mod01/book/{new_book.get('_id')}", json={"lang_id": "hi"})
            assert response.status_code == 200
            assert response.json().get("lang_id") == "hi"


# ✅ TEST CASE FOR LANG_NAME
def test_update_book_lang_name(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print("test_update_book_lang_name")
            new_book = client.post("/api/mod01/book/", json={
                "title": "NCERT",
                "imgurl": "url",
                "subject_id": "kk",
                "subject_name": "Science",
                "grade_id": "htyp",
                "grade_name": "A",
                "status": "Draft",
                "desc": "abc",
                "lang_id": "en",
                "lang_name": "English",
                "catalog_id": "cat001",
                "catalog_name": "Delhi-Board",
                "org_id": "org001",
                "org_name": "Test School"
            }).json()
            response = client.post(f"/api/mod01/book/{new_book.get('_id')}", json={"lang_name": "Hindi"})
            assert response.status_code == 200
            assert response.json().get("lang_name") == "Hindi"


# ✅ TEST CASE FOR CATALOG_ID
def test_update_book_catalog_id(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print("test_update_book_catalog_id")
            new_book = client.post("/api/mod01/book/", json={
                "title": "NCERT",
                "imgurl": "url",
                "subject_id": "kk",
                "subject_name": "Science",
                "grade_id": "htyp",
                "grade_name": "A",
                "status": "Draft",
                "desc": "abc",
                "lang_id": "en",
                "lang_name": "English",
                "catalog_id": "cat001",
                "catalog_name": "Delhi-Board",
                "org_id": "org001",
                "org_name": "Test School"
            }).json()
            response = client.post(f"/api/mod01/book/{new_book.get('_id')}", json={"catalog_id": "cat002"})
            assert response.status_code == 200
            assert response.json().get("catalog_id") == "cat002"


# ✅ TEST CASE FOR CATALOG_NAME
def test_update_book_catalog_name(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print("test_update_book_catalog_name")
            new_book = client.post("/api/mod01/book/", json={
                "title": "NCERT",
                "imgurl": "url",
                "subject_id": "kk",
                "subject_name": "Science",
                "grade_id": "htyp",
                "grade_name": "A",
                "status": "Draft",
                "desc": "abc",
                "lang_id": "en",
                "lang_name": "English",
                "catalog_id": "cat001",
                "catalog_name": "Delhi-Board",
                "org_id": "org001",
                "org_name": "Test School"
            }).json()
            response = client.post(f"/api/mod01/book/{new_book.get('_id')}", json={"catalog_name": "Bangalore-Board"})
            assert response.status_code == 200
            assert response.json().get("catalog_name") == "Bangalore-Board"


# ✅ TEST CASE FOR ORG_ID
def test_update_book_org_id(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print("test_update_book_org_id")
            new_book = client.post("/api/mod01/book/", json={
                "title": "NCERT",
                "imgurl": "url",
                "subject_id": "kk",
                "subject_name": "Science",
                "grade_id": "htyp",
                "grade_name": "A",
                "status": "Draft",
                "desc": "abc",
                "lang_id": "en",
                "lang_name": "English",
                "catalog_id": "cat001",
                "catalog_name": "Delhi-Board",
                "org_id": "org001",
                "org_name": "Test School"
            }).json()
            response = client.post(f"/api/mod01/book/{new_book.get('_id')}", json={"org_id": "org002"})
            assert response.status_code == 200
            assert response.json().get("org_id") == "org002"


# ✅ TEST CASE FOR ORG_NAME
def test_update_book_org_name(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print("test_update_book_org_name")
            new_book = client.post("/api/mod01/book/", json={
                "title": "NCERT",
                "imgurl": "url",
                "subject_id": "kk",
                "subject_name": "Science",
                "grade_id": "htyp",
                "grade_name": "A",
                "status": "Draft",
                "desc": "abc",
                "lang_id": "en",
                "lang_name": "English",
                "catalog_id": "cat001",
                "catalog_name": "Delhi-Board",
                "org_id": "org001",
                "org_name": "Test School"
            }).json()
            response = client.post(f"/api/mod01/book/{new_book.get('_id')}", json={"org_name": "Updated School"})
            assert response.status_code == 200
            assert response.json().get("org_name") == "Updated School"
