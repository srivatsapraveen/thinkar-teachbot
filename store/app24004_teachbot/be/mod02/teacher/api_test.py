import pytest, uuid
from fastapi import FastAPI
from fastapi.testclient import TestClient
from dotenv import dotenv_values
from pymongo import MongoClient
from rubix.be.main import x_app
x_app.mode == 'portal'
from store.app24004_teachbot.be.main.app import app

config = dotenv_values(".env")
app.database = app.mongodb_client[app.dbname + "_test"]


org_id = str(uuid.uuid4())
partner_id = str(uuid.uuid4())

# TEST CASE FOR CREATE TEACHER
def test_create_teacher(capsys):

    with TestClient(app) as client:
        with capsys.disabled():

            print('test_create_teacher')

            payload = {
                "display_name": "Preeti Singh",

                "email": "preeti@gmail.com",
                "phone": "234567890",

                "pwd": "123",

                "section": "A",

                "grade_id": "12th",
                "grade_name": "English",

                "hub_id": "malur-center",
                "hub_name": "Malur Center",

                "org_id": org_id,
                "org_name": "DAV Public School",

                "org_partner_id": partner_id,
                "org_partner_name": "OSAAT Foundation",

                "circle_id": "circle001",
                "circle_name": "Bangalore Circle",

                "district_id": "district001",
                "district_name": "Bangalore Urban"
            }

            response = client.post(
                "/api/mod02/teacher/",
                json=payload
            )

            print("STATUS:", response.status_code)
            print("RESPONSE:", response.json())

            assert response.status_code == 201

            body = response.json()

            assert body.get("success") == "Y"
            assert "user_id" in body


# TEST CASE FOR LIST       
def test_get_list_teacher(capsys):
    with TestClient(app) as client:
      with capsys.disabled():
        print('test_get_list_teacher')
        get_teachers_response = client.get("/api/mod02/teacher/")
        assert get_teachers_response.status_code == 200


# TEST CASE FOR FIND
def test_get_teacher(capsys):

    with TestClient(app) as client:
        with capsys.disabled():

            print('test_get_teacher')

            payload = {
                "display_name": "Preeti Singh",

                "email": "preeti@gmail.com",
                "phone": "234567890",

                "pwd": "123",

                "section": "A",

                "grade_id": "12th",
                "grade_name": "English",

                "hub_id": "malur-center",
                "hub_name": "Malur Center",

                "org_id": org_id,
                "org_name": "DAV Public School",

                "org_partner_id": partner_id,
                "org_partner_name": "OSAAT Foundation",

                "circle_id": "circle001",
                "circle_name": "Bangalore Circle",

                "district_id": "district001",
                "district_name": "Bangalore Urban"
            }

            create_response = client.post(
                "/api/mod02/teacher/",
                json=payload
            )

            assert create_response.status_code == 201

            new_teacher = create_response.json()
            # assert new_teacher.get("success") == "N"

            teacher_user_id = new_teacher["user_id"]
            get_teachers_response = client.get("/api/mod02/teacher/?user_id="+teacher_user_id).json()
            teacher_id=get_teachers_response.get('teachers')[0]['_id']
            # print('get_teachers_response',get_teachers_response.get('teachers')[0])
            print(teacher_id)
            print(teacher_user_id)

            get_teacher_response = client.get(
                f"/api/mod02/teacher/{teacher_id}",
            )

            print("GET RESPONSE:", get_teacher_response.json())

            assert get_teacher_response.status_code == 200

            body = get_teacher_response.json()

            assert body["display_name"] == "Preeti Singh"
            assert body["email"] == "preeti@gmail.com"

# TEST CASE FOR DELETE
def test_delete_teacher(capsys):

    with TestClient(app) as client:
        with capsys.disabled():

            print("test_delete_teacher")

            payload = {
                "display_name": "Preeti Singh",
                "email": "preeti@gmail.com",
                "phone": "234567890",
                "pwd": "123",
                "section": "A",
                "grade_id": "12th",
                "grade_name": "English",
                "hub_id": "malur-center",
                "hub_name": "Malur Center",
                "org_id": org_id,
                "org_name": "DAV Public School",
                "org_partner_id": partner_id,
                "org_partner_name": "OSAAT Foundation",
                "circle_id": "circle001",
                "circle_name": "Bangalore Circle",
                "district_id": "district001",
                "district_name": "Bangalore Urban"
            }

            # CREATE TEACHER
            create_response = client.post(
                "/api/mod02/teacher/",
                json=payload
            )

            print("CREATE STATUS:", create_response.status_code)
            print("CREATE RESPONSE:", create_response.json())

            assert create_response.status_code == 201

            new_teacher = create_response.json()

            teacher_user_id = new_teacher["user_id"]

            # GET TEACHER LIST
            get_teachers_response = client.get(
                f"/api/mod02/teacher/?user_id={teacher_user_id}"
            )

            print("LIST STATUS:", get_teachers_response.status_code)
            print("LIST RESPONSE:", get_teachers_response.json())

            teachers_body = get_teachers_response.json()

            assert len(teachers_body["teachers"]) > 0

            teacher = teachers_body["teachers"][0]

            print("TEACHER OBJECT:", teacher)

            teacher_id = teacher["_id"]

            print("TEACHER ID:", teacher_id)
            print("TEACHER ID TYPE:", type(teacher_id))

            # VERIFY GET BY ID
            verify_response = client.get(
                f"/api/mod02/teacher/{teacher_id}"
            )

            print("VERIFY STATUS:", verify_response.status_code)

            try:
                print("VERIFY RESPONSE:", verify_response.json())
            except Exception:
                print("VERIFY RESPONSE:", verify_response.text)

            # DELETE
            delete_response = client.delete(
                f"/api/mod02/teacher/{teacher_id}"
            )

            print("DELETE STATUS:", delete_response.status_code)

            try:
                print("DELETE RESPONSE:", delete_response.json())
            except Exception:
                print("DELETE RESPONSE:", delete_response.text)

            assert delete_response.status_code == 204
            
def test_update_teacher(capsys):

    with TestClient(app) as client:
        with capsys.disabled():

            print("test_update_teacher")

            # CREATE TEACHER
            payload = {
                "display_name": "Preeti Singh",
                "email": "preeti@gmail.com",
                "phone": "234567890",
                "pwd": "123",
                "section": "A",
                "grade_id": "12th",
                "grade_name": "English",
                "hub_id": "malur-center",
                "hub_name": "Malur Center",
                "org_id": org_id,
                "org_name": "DAV Public School",
                "org_partner_id": partner_id,
                "org_partner_name": "OSAAT Foundation",
                "circle_id": "circle001",
                "circle_name": "Bangalore Circle",
                "district_id": "district001",
                "district_name": "Bangalore Urban"
            }

            create_response = client.post(
                "/api/mod02/teacher/",
                json=payload
            )

            assert create_response.status_code == 201

            teacher_user_id = create_response.json()["user_id"]

            # GET TEACHER ID
            get_teachers_response = client.get(
                f"/api/mod02/teacher/?user_id={teacher_user_id}"
            )

            teachers = get_teachers_response.json()["teachers"]

            assert len(teachers) > 0

            teacher_id = teachers[0]["_id"]

            print("TEACHER ID:", teacher_id)

            # UPDATE PAYLOAD
            update_payload = {
                "display_name": "Preeti Sharma",
                "email": "preeti.sharma@gmail.com",
                "phone": "9999999999",
                "section": "B",
                "grade_id": "10th",
                "grade_name": "Mathematics",
                "hub_id": "malur-center",
                "hub_name": "Malur Center",
                "org_id": org_id,
                "org_name": "DAV Public School",
                "org_partner_id": partner_id,
                "org_partner_name": "OSAAT Foundation",
                "circle_id": "circle001",
                "circle_name": "Bangalore Circle",
                "district_id": "district001",
                "district_name": "Bangalore Urban"
            }

            # UPDATE TEACHER
            update_response = client.post(
                f"/api/mod02/teacher/{teacher_id}",
                json=update_payload
            )

            print("UPDATE STATUS:", update_response.status_code)
            print("UPDATE RESPONSE:", update_response.json())

            assert update_response.status_code == 200

            body = update_response.json()

            assert body["display_name"] == "Preeti Sharma"
            assert body["email"] == "preeti.sharma@gmail.com"
            assert body["phone"] == "9999999999"
            assert body["section"] == "B"
            assert body["grade_id"] == "10th"
            assert body["grade_name"] == "Mathematics"

