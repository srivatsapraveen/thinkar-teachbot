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

# TEST CASE FOR CREATE CHAPTER
def test_create_chapter(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_create_chapter...')
            response = client.post(
                "/api/mod01/chapter/",
                json={"title": "hindi", "grade_id": "A","grade_name": "1st", "status_id": "02","status_name": "done","subject_id": "123", "subject_name": "English","book_id": "02","book_name": "fiction", "desc": "good","prompt": "fix things","docurl": "url","vidurl": "vurl","markdownurl": "murl","docVerified": "yes","videoVerified": "no", "markdownVerified": "yes"})

            assert response.status_code == 201
            body = response.json()

            assert body.get("title") == "hindi"
            assert body.get("grade_id") == "A"
            assert body.get("grade_name") == "1st"
            assert body.get("status_id") == "02"
            assert body.get("status_name") == "done"
            assert body.get("subject_id") == "123"
            assert body.get("subject_name") == "English"
            assert body.get("book_id") == "02"
            assert body.get("book_name") == "fiction"
            assert body.get("desc") == "good"
            assert body.get("prompt") == "fix things"
            assert body.get("docurl") == "url"
            assert body.get("vidurl") == "vurl"
            assert body.get("markdownurl") == "murl"
            # assert body.get("docVerified") == "yes"
            # assert body.get("videoVerified") == "no"
            # assert body.get("markdownVerified") == "yes"

            assert "_id" in body


#TEST CASE FOR LIST       
def test_get_List(capsys):
    with TestClient(app) as client:
      with capsys.disabled():
        print('test_get_List')
        get_chapters_response = client.get("/api/mod01/chapter/")
        assert get_chapters_response.status_code == 200            
      
#TEST CASE FOR Find
def test_get_chapter(capsys):
    with TestClient(app) as client:
       with capsys.disabled():
        print('test_delete_chapter')
        new_chapter = client.post("/api/mod01/chapter/",json={"title": "hindi", "grade_id": "A","grade_name": "1st", "status_id": "02","status_name": "done","subject_id": "123", "subject_name": "English","book_id": "02","book_name": "fiction", "desc": "good","prompt": "fix things","docurl": "url","vidurl": "vurl","markdownurl": "murl","docVerified": "yes","videoVerified": "no", "markdownVerified": "yes"}).json()
        get_chapter_response = client.get("/api/mod01/chapter/" + new_chapter.get("_id"))
        assert get_chapter_response.status_code == 200
        assert get_chapter_response.json() == new_chapter       
        
#TEST CASE FOR DELETE 
def test_delete_chapter(capsys):
    with TestClient(app) as client:
      with capsys.disabled():
        print('test_delete_topic')
        new_topic = client.post("/api/mod01/chapter/",json={"title": "hindi", "grade_id": "A","grade_name": "1st", "status_id": "02","status_name": "done","subject_id": "123", "subject_name": "English","book_id": "02","book_name": "fiction", "desc": "good","prompt": "fix things","docurl": "url","vidurl": "vurl","markdownurl": "murl","docVerified": "yes","videoVerified": "no", "markdownVerified": "yes"}).json()
        delete_topic_response = client.delete("/api/mod01/chapter/"        
        + new_topic.get("_id"))
        assert delete_topic_response.status_code == 204
               
        
# ✅ TEST CASES FOR UPDATE CHAPTER PROPERTIES

# 1️⃣ Title
def test_update_title(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_title')
            new_chapter = client.post("/api/mod01/chapter", json={
                "title": "hindi", "grade_id": "A", "grade_name": "1st",
                "status_id": "02", "status_name": "done", "subject_id": "123",
                "subject_name": "English", "book_id": "02", "book_name": "fiction",
                "desc": "good", "prompt": "fix things", "docurl": "url",
                "vidurl": "vurl", "markdownurl": "murl", "docVerified": "yes",
                "videoVerified": "no", "markdownVerified": "yes"
            }).json()

            response = client.post(f"/api/mod01/chapter/{new_chapter.get('_id')}", json={"title": "Math - Updated"})
            assert response.status_code == 200
            assert response.json().get("title") == "Math - Updated"


# 2️⃣ Subject ID
def test_update_subject_id(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_subject_id')
            new_chapter = client.post("/api/mod01/chapter", json={
                "title": "English", "grade_id": "A", "grade_name": "1st",
                "status_id": "02", "status_name": "done", "subject_id": "123",
                "subject_name": "Science", "book_id": "02", "book_name": "fiction",
                "desc": "good", "prompt": "fix things", "docurl": "url",
                "vidurl": "vurl", "markdownurl": "murl", "docVerified": "yes",
                "videoVerified": "no", "markdownVerified": "yes"
            }).json()

            response = client.post(f"/api/mod01/chapter/{new_chapter.get('_id')}", json={"subject_id": "999"})
            assert response.status_code == 200
            assert response.json().get("subject_id") == "999"


# 3️⃣ Subject Name
def test_update_subject_name(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_subject_name')
            new_chapter = client.post("/api/mod01/chapter", json={
                "title": "Maths", "grade_id": "A", "grade_name": "1st",
                "status_id": "02", "status_name": "done", "subject_id": "123",
                "subject_name": "Science", "book_id": "02", "book_name": "fiction",
                "desc": "good", "prompt": "fix things", "docurl": "url",
                "vidurl": "vurl", "markdownurl": "murl", "docVerified": "yes",
                "videoVerified": "no", "markdownVerified": "yes"
            }).json()

            response = client.post(f"/api/mod01/chapter/{new_chapter.get('_id')}", json={"subject_name": "English"})
            assert response.status_code == 200
            assert response.json().get("subject_name") == "English"


# 4️⃣ Grade ID
def test_update_grade_id(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_grade_id')
            new_chapter = client.post("/api/mod01/chapter", json={
                "title": "History", "grade_id": "A", "grade_name": "1st",
                "status_id": "02", "status_name": "done", "subject_id": "123",
                "subject_name": "Civics", "book_id": "02", "book_name": "fiction",
                "desc": "nice", "prompt": "analyze", "docurl": "url",
                "vidurl": "vurl", "markdownurl": "murl", "docVerified": "yes",
                "videoVerified": "no", "markdownVerified": "yes"
            }).json()

            response = client.post(f"/api/mod01/chapter/{new_chapter.get('_id')}", json={"grade_id": "B"})
            assert response.status_code == 200
            assert response.json().get("grade_id") == "B"


# 5️⃣ Grade Name
def test_update_grade_name(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_grade_name')
            new_chapter = client.post("/api/mod01/chapter", json={
                "title": "Geography", "grade_id": "A", "grade_name": "1st",
                "status_id": "02", "status_name": "done", "subject_id": "123",
                "subject_name": "Social", "book_id": "02", "book_name": "fiction",
                "desc": "good", "prompt": "update", "docurl": "url",
                "vidurl": "vurl", "markdownurl": "murl", "docVerified": "yes",
                "videoVerified": "no", "markdownVerified": "yes"
            }).json()

            response = client.post(f"/api/mod01/chapter/{new_chapter.get('_id')}", json={"grade_name": "2nd"})
            assert response.status_code == 200
            assert response.json().get("grade_name") == "2nd"


# 6️⃣ Desc
def test_update_desc(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_desc')
            new_chapter = client.post("/api/mod01/chapter", json={
                "title": "Chemistry", "grade_id": "A", "grade_name": "1st",
                "status_id": "02", "status_name": "done", "subject_id": "123",
                "subject_name": "Science", "book_id": "02", "book_name": "fiction",
                "desc": "good", "prompt": "lab", "docurl": "url",
                "vidurl": "vurl", "markdownurl": "murl", "docVerified": "yes",
                "videoVerified": "no", "markdownVerified": "yes"
            }).json()

            response = client.post(f"/api/mod01/chapter/{new_chapter.get('_id')}", json={"desc": "Updated description"})
            assert response.status_code == 200
            assert response.json().get("desc") == "Updated description"


# 7️⃣ Doc URL
def test_update_docurl(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_docurl')
            new_chapter = client.post("/api/mod01/chapter", json={
                "title": "Bio", "grade_id": "A", "grade_name": "1st",
                "status_id": "02", "status_name": "done", "subject_id": "123",
                "subject_name": "Biology", "book_id": "02", "book_name": "fiction",
                "desc": "notes", "prompt": "observe", "docurl": "url",
                "vidurl": "vurl", "markdownurl": "murl", "docVerified": "yes",
                "videoVerified": "no", "markdownVerified": "yes"
            }).json()

            response = client.post(f"/api/mod01/chapter/{new_chapter.get('_id')}", json={"docurl": "updated-doc-url"})
            assert response.status_code == 200
            assert response.json().get("docurl") == "updated-doc-url"


# 8️⃣ Vid URL
def test_update_vidurl(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_vidurl')
            new_chapter = client.post("/api/mod01/chapter", json={
                "title": "Physics", "grade_id": "A", "grade_name": "1st",
                "status_id": "02", "status_name": "done", "subject_id": "123",
                "subject_name": "Science", "book_id": "02", "book_name": "fiction",
                "desc": "concepts", "prompt": "read", "docurl": "url",
                "vidurl": "vurl", "markdownurl": "murl", "docVerified": "yes",
                "videoVerified": "no", "markdownVerified": "yes"
            }).json()

            response = client.post(f"/api/mod01/chapter/{new_chapter.get('_id')}", json={"vidurl": "updated-video-url"})
            assert response.status_code == 200
            assert response.json().get("vidurl") == "updated-video-url"


# 9️⃣ Markdown URL
def test_update_markdownurl(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_markdownurl')
            new_chapter = client.post("/api/mod01/chapter", json={
                "title": "EVS", "grade_id": "A", "grade_name": "1st",
                "status_id": "02", "status_name": "done", "subject_id": "123",
                "subject_name": "Env", "book_id": "02", "book_name": "fiction",
                "desc": "study", "prompt": "write", "docurl": "url",
                "vidurl": "vurl", "markdownurl": "murl", "docVerified": "yes",
                "videoVerified": "no", "markdownVerified": "yes"
            }).json()

            response = client.post(f"/api/mod01/chapter/{new_chapter.get('_id')}", json={"markdownurl": "updated-md-url"})
            assert response.status_code == 200
            assert response.json().get("markdownurl") == "updated-md-url"


# 🔟 Prompt
def test_update_prompt(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_prompt')
            new_chapter = client.post("/api/mod01/chapter", json={
                "title": "Civics", "grade_id": "A", "grade_name": "1st",
                "status_id": "02", "status_name": "done", "subject_id": "123",
                "subject_name": "History", "book_id": "02", "book_name": "fiction",
                "desc": "chapter", "prompt": "old prompt", "docurl": "url",
                "vidurl": "vurl", "markdownurl": "murl", "docVerified": "yes",
                "videoVerified": "no", "markdownVerified": "yes"
            }).json()

            response = client.post(f"/api/mod01/chapter/{new_chapter.get('_id')}", json={"prompt": "new prompt"})
            assert response.status_code == 200
            assert response.json().get("prompt") == "new prompt"


# 1️⃣1️⃣ Doc Verified
def test_update_docVerified(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_docVerified')
            new_chapter = client.post("/api/mod01/chapter", json={
                "title": "Civic Ed", "grade_id": "A", "grade_name": "1st",
                "status_id": "02", "status_name": "done", "subject_id": "123",
                "subject_name": "Social", "book_id": "02", "book_name": "fiction",
                "desc": "unit", "prompt": "prompt", "docurl": "url",
                "vidurl": "vurl", "markdownurl": "murl", "docVerified": "no",
                "videoVerified": "no", "markdownVerified": "yes"
            }).json()

            response = client.post(f"/api/mod01/chapter/{new_chapter.get('_id')}", json={"docVerified": "yes"})
            assert response.status_code == 200
            assert response.json().get("docVerified") == "yes"


# 1️⃣2️⃣ Video Verified
def test_update_videoVerified(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_videoVerified')
            new_chapter = client.post("/api/mod01/chapter", json={
                "title": "Drama", "grade_id": "A", "grade_name": "1st",
                "status_id": "02", "status_name": "done", "subject_id": "123",
                "subject_name": "Arts", "book_id": "02", "book_name": "fiction",
                "desc": "fun", "prompt": "perform", "docurl": "url",
                "vidurl": "vurl", "markdownurl": "murl", "docVerified": "yes",
                "videoVerified": "no", "markdownVerified": "yes"
            }).json()

            response = client.post(f"/api/mod01/chapter/{new_chapter.get('_id')}", json={"videoVerified": "yes"})
            assert response.status_code == 200
            assert response.json().get("videoVerified") == "yes"


# Markdown Verified
def test_update_markdownVerified(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_markdownVerified')
            new_chapter = client.post("/api/mod01/chapter", json={
                "title": "Moral Science", "grade_id": "A", "grade_name": "1st",
                "status_id": "02", "status_name": "done", "subject_id": "123",
                "subject_name": "Ethics", "book_id": "02", "book_name": "fiction",
                "desc": "chapter", "prompt": "be kind", "docurl": "url",
                "vidurl": "vurl", "markdownurl": "murl", "docVerified": "yes",
                "videoVerified": "no", "markdownVerified": "no"
            }).json()

            response = client.post(f"/api/mod01/chapter/{new_chapter.get('_id')}", json={"markdownVerified": "yes"})
            assert response.status_code == 200
            assert response.json().get("markdownVerified") == "yes"
