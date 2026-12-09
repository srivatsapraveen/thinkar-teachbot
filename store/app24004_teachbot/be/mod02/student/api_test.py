import pytest, uuid
from fastapi import FastAPI
from fastapi.testclient import TestClient
from dotenv import dotenv_values
from pymongo import MongoClient
from rubix.be.main import x_app
x_app.mode == 'portal'
from store.app24004_teachbot.be.main.app import app
from rubix.be.db import rubix_collecton

config = dotenv_values(".env")
app.database = app.mongodb_client[app.dbname + "_test"]

org_id = str(uuid.uuid4())
partner_id = str(uuid.uuid4())


@pytest.fixture(autouse=True)
def clear_test_collection():
    client = TestClient(app)
    xc_students = rubix_collecton(client.app.database, "app04_users")
    # Delete all docs in the test collection
    for student in list(xc_students.find_list({})):
        xc_students.delete(student["_id"])
    yield

# TEST CASE FOR CREATE STUDENT
def test_create_student(capsys):

    with TestClient(app) as client:
        with capsys.disabled():

            print("test_create_student")

            payload = {
                "display_name": "Abdul",

                "email": "abdul@example.com",
                "phone": "9876543210",
                "pwd": "12345",

                "org_id": org_id,
                "org_name": "DAV Public School",

                "org_partner_id": partner_id,
                "org_partner_name": "OSAAT Foundation",

                "circle_id": "circle001",
                "circle_name": "Bangalore Circle",

                "district_id": "district001",
                "district_name": "Bangalore Urban",

                "hub_id": "malur-center",
                "hub_name": "Malur Center",

                # Optional student fields
                "dob": "10-08-2003",
                "age": "22",
                "gender_id": "M",
                "gender_name": "Male",
                "rollno": "11",
                "grade_id": "G12",
                "grade_name": "12th Grade",
                "section": "A"
            }

            response = client.post(
                "/api/mod02/student/",
                json=payload
            )

            print("STATUS:", response.status_code)
            print("RESPONSE:", response.json())

            assert response.status_code == 201

            body = response.json()

            assert body.get("success") == "Y"
            assert "user_id" in body


       
#TEST CASE FOR LIST#        
def test_list_student(capsys):
    with TestClient(app) as client:
      with capsys.disabled():
        print('test_list_student')
        get_students_response = client.get("/api/mod02/student/")
        assert get_students_response.status_code == 200


# org_id = "dav-public-school"
# partner_id = "osaat-foundation"

def test_get_student(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print("test_get_student")

            payload = {
                "display_name": "Abdul",
                "email": "abdul@example.com",
                "phone": "9876543210",
                "pwd": "12345",

                "dob": "10-08-2003",
                "age": "22",
                "gender_id": "M",
                "gender_name": "Male",
                "rollno": "11",

                "grade_id": "G12",
                "grade_name": "12th Grade",
                "section": "A",

                "hub_id": "malur-center",
                "hub_name": "Malur Center",

                "org_id": org_id,
                "org_name": "DAV Public School",

                "org_partner_id": partner_id,
                "org_partner_name": "OSAAT Foundation",

                "circle_id": "circle001",
                "circle_name": "Bangalore Circle",

                "district_id": "district001",
                "district_name": "Bangalore Urban",
                "app_role_id": "STUDENT",
                "app_role_name": "Student"
            }

            # CREATE STUDENT
            create_response = client.post(
                "/api/mod02/student/",
                json=payload
            )
            assert create_response.status_code == 201

            new_student = create_response.json()
            print('new_student',new_student)
            student_user_id = new_student["user_id"]

            # GET STUDENT LIST TO FETCH _id
            get_students_response = client.get("/api/mod02/student/?user_id="+student_user_id).json()

            students = get_students_response.get("students")

            student_id = students[0]["_id"]

            print("STUDENT ID:", student_id)
            print("STUDENT USER ID:", student_user_id)

            # GET STUDENT BY ID
            get_student_response = client.get(
                f"/api/mod02/student/{student_id}"
            )
            assert get_student_response.status_code == 200

            body = get_student_response.json()
            print("GET RESPONSE:", body)

            # Assertions
            assert body["display_name"] == "Abdul"
            assert body["email"] == "abdul@example.com"
            assert body["phone"] == "9876543210"
            assert body["org_name"] == "DAV Public School"

#delete
def test_delete_student(capsys):

    with TestClient(app) as client:
        with capsys.disabled():

            payload = {
                "display_name": "Abdul",
                "email": "abdul@example.com",
                "phone": "9876543210",
                "pwd": "12345",
                "org_id": org_id,
                "org_name": "DAV Public School",
                "org_partner_id": partner_id,
                "org_partner_name": "OSAAT Foundation",
                "circle_id": "circle001",
                "circle_name": "Bangalore Circle",
                "district_id": "district001",
                "district_name": "Bangalore Urban",
                "hub_id": "malur-center",
                "hub_name": "Malur Center"
            }

            create_response = client.post(
                "/api/mod02/student/",
                json=payload
            )

            assert create_response.status_code == 201

            user_id = create_response.json()["user_id"]

            xc_students = rubix_collecton(
                app.database,
                "app04_users"
            )

            student_list = list(
                xc_students.find_list({
                    "user_id": user_id
                })
            )

            assert len(student_list) > 0

            # IMPORTANT
            student_id = student_list[0]["_id"]

            delete_response = client.delete(
                f"/api/mod02/student/{student_id}"
            )

            print(delete_response.status_code)
            print(delete_response.text)

            assert delete_response.status_code == 204


def test_update_student(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print("test_update_student")

            # Step 1: Create a student
            payload = {
                "display_name": "Abdul",
                "email": "abdul@example.com",
                "phone": "9876543210",
                "pwd": "12345",
                "dob": "10-08-2003",
                "age": "22",
                "gender_id": "M",
                "gender_name": "Male",
                "rollno": "11",
                "grade_id": "G12",
                "grade_name": "12th Grade",
                "section": "A",
                "hub_id": "malur-center",
                "hub_name": "Malur Center",
                "org_id": org_id,
                "org_name": "DAV Public School",
                "org_partner_id": partner_id,
                "org_partner_name": "OSAAT Foundation",
                "circle_id": "circle001",
                "circle_name": "Bangalore Circle",
                "district_id": "district001",
                "district_name": "Bangalore Urban",
                "app_role_id": "STUDENT",
                "app_role_name": "Student"
            }

            create_response = client.post("/api/mod02/student/", json=payload)
            assert create_response.status_code == 201
            new_student = create_response.json()
            student_user_id = new_student["user_id"]

            # Step 2: Get student list to fetch _id
            get_students_response = client.get(
                f"/api/mod02/student/?user_id={student_user_id}"
            ).json()
            students = get_students_response.get("students", [])
            assert len(students) > 0, f"No students returned for user_id={student_user_id}"
            student_id = students[0]["_id"]

            # Step 3: Update student
            update_payload = {
                "display_name": "Abdul Updated",
                "email": "abdul_updated@example.com",
                "phone": "111222333",
                "grade_id": "G11",
                "grade_name": "11th Grade",
                "section": "B"
            }

            update_response = client.post(
                f"/api/mod02/student/{student_id}",
                json=update_payload
            )
            assert update_response.status_code == 200
            updated_student = update_response.json()
            print("UPDATED STUDENT:", updated_student)

            # Step 4: Verify update
            get_student_response = client.get(f"/api/mod02/student/{student_id}")
            assert get_student_response.status_code == 200
            body = get_student_response.json()

            assert body["display_name"] == "Abdul Updated"
            assert body["email"] == "abdul_updated@example.com"
            assert body["phone"] == "111222333"
            assert body["grade_id"] == "G11"
            assert body["grade_name"] == "11th Grade"
            assert body["section"] == "B"
