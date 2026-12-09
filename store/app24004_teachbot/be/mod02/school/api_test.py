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

partner_id = str(uuid.uuid4())            

# TEST CASE FOR CREATE SCHOOL
partner_id = str(uuid.uuid4())

def test_create_school(capsys):
    with TestClient(app) as client:
        with capsys.disabled():

            payload = {
                "school_name": "DAV Public School",
                "school_code": "DAV001",

                "status_id": "Onboarded",
                "status_name": "Onboarded",

                "hub_id": "malur-center",
                "hub_name": "Malur Center",

                "partner_id": partner_id,
                "partner_name": "OSAAT Foundation",

                "circle_id": "circle001",
                "circle_name": "Bangalore Circle",

                "district_id": "district001",
                "district_name": "Bangalore Urban",

                "pincode": "110017",
                "address": "jp nagar"
            }

            response = client.post(
                "/api/mod02/school/",
                json=payload
            )

            print("STATUS:", response.status_code)
            print("RESPONSE:", response.json())

            assert response.status_code == 201

            body = response.json()

            assert body["school_name"] == "DAV Public School"
            assert body["school_code"] == "DAV001"

            assert body["partner_name"] == "OSAAT Foundation"

            assert body["circle_id"] == "circle001"
            assert body["circle_name"] == "Bangalore Circle"

            assert body["district_id"] == "district001"
            assert body["district_name"] == "Bangalore Urban"

            assert body["status_id"] == "Onboarded"

            assert "_id" in body          



#TEST CASE FOR LIST#        
def test_list_school(capsys):
      with TestClient(app) as client:
        with capsys.disabled():
            print('test_list_school')
            get_schools_response = client.get("/api/mod02/school/") 
            assert get_schools_response.status_code == 200
    


# TEST CASE FOR DELETE
def test_delete_school(capsys):

    with TestClient(app) as client:
        with capsys.disabled():

            print('test_delete_school')

            payload = {
                "school_name": "DAV Public School",
                "school_code": "DAV001",

                "status_id": "Onboarded",
                "status_name": "Onboarded",

                "hub_id": "malur-center",
                "hub_name": "Malur Center",

                "partner_id": partner_id,
                "partner_name": "OSAAT Foundation",

                "circle_id": "circle001",
                "circle_name": "Bangalore Circle",

                "district_id": "district001",
                "district_name": "Bangalore Urban",

                "pincode": "110017",
                "address": "jp nagar"
            }

            create_response = client.post(
                "/api/mod02/school/",
                json=payload
            )

            print("CREATE STATUS:", create_response.status_code)
            print("CREATE RESPONSE:", create_response.json())

            assert create_response.status_code == 201

            new_school = create_response.json()

            school_id = new_school.get("_id")

            assert school_id is not None

            delete_school_response = client.delete(
                f"/api/mod02/school/{school_id}"
            )

            print("DELETE STATUS:", delete_school_response.status_code)

            assert delete_school_response.status_code == 204


#TEST CASE FIND# 
def test_get_school_find(capsys):

    with TestClient(app) as client:
        with capsys.disabled():

            print('test_get_school_find')

            payload = {
                "school_name": "DAV Public School",
                "school_code": "DAV001",

                "status_id": "Onboarded",
                "status_name": "Onboarded",

                "hub_id": "malur-center",
                "hub_name": "Malur Center",

                "partner_id": partner_id,
                "partner_name": "OSAAT Foundation",

                "circle_id": "circle001",
                "circle_name": "Bangalore Circle",

                "district_id": "district001",
                "district_name": "Bangalore Urban",

                "pincode": "110017",
                "address": "jp nagar"
            }

            create_response = client.post(
                "/api/mod02/school/",
                json=payload
            )

            print("CREATE STATUS:", create_response.status_code)
            print("CREATE RESPONSE:", create_response.json())

            assert create_response.status_code == 201

            new_school = create_response.json()

            school_id = new_school.get("_id")

            assert school_id is not None

            get_school_response = client.get(
                f"/api/mod02/school/{school_id}"
            )

            print("GET STATUS:", get_school_response.status_code)
            print("GET RESPONSE:", get_school_response.json())

            assert get_school_response.status_code == 200

            fetched_school = get_school_response.json()

            assert fetched_school["_id"] == new_school["_id"]
            assert fetched_school["school_name"] == "DAV Public School"
            assert fetched_school["school_code"] == "DAV001"
            assert fetched_school["partner_name"] == "OSAAT Foundation"
            assert fetched_school["district_name"] == "Bangalore Urban"




# TEST CASE FOR UPDATE
def test_update_school_name(capsys):

    with TestClient(app) as client:
        with capsys.disabled():

            print('test_update_school_name')

            payload = {
                "school_name": "DAV Public School",
                "school_code": "DAV001",

                "status_id": "Onboarded",
                "status_name": "Onboarded",

                "hub_id": "malur-center",
                "hub_name": "Malur Center",

                "partner_id": partner_id,
                "partner_name": "OSAAT Foundation",

                "circle_id": "circle001",
                "circle_name": "Bangalore Circle",

                "district_id": "district001",
                "district_name": "Bangalore Urban",

                "pincode": "110017",
                "address": "jp nagar"
            }

            # CREATE SCHOOL
            create_response = client.post(
                "/api/mod02/school/",
                json=payload
            )

            print("CREATE STATUS:", create_response.status_code)
            print("CREATE RESPONSE:", create_response.json())

            assert create_response.status_code == 201

            new_school = create_response.json()

            school_id = new_school.get("_id")

            assert school_id is not None

            # UPDATE SCHOOL
            response = client.post(
                f"/api/mod02/school/{school_id}",
                json={
                    "school_name": "DAV-Updated",
                    "status_name": "Active",
                    "address": "BTM Layout"
                }
            )

            print("UPDATE STATUS:", response.status_code)
            print("UPDATE RESPONSE:", response.json())

            assert response.status_code == 200

            updated_school = response.json()

            assert updated_school["school_name"] == "DAV-Updated"
            assert updated_school["status_name"] == "Active"
            assert updated_school["address"] == "BTM Layout"
            assert updated_school.get("_id") == school_id
            
'''

# TEST CASE FOR CREATE SCHOOL
# def test_create_school(capsys):
    # with TestClient(app) as client:
        # with capsys.disabled():
            # print('test_create_school')
            # response = client.post("/api/mod02/school/", json={"school_name": "DAV Public School","contact_person": "Nikita", "status_id": "Onboarded","status_name": "Onboarded", "hub_id": "malur-center", "hub_name": "Malur Center","partner_id": partner_id, "partner_name": "OSAAT Foundation", "orgtype_id": "School", "orgtype_name": "School", "program_id": "app04", "program_name": "PROG04", "circle_id": "circle001", "circle_name": "Bangalore Circle","pincode":"110017","address":"jp nagar"})

            # assert response.status_code == 201
            # body = response.json()

            # assert body.get("school_name") == "DAV Public School"
            # assert body.get("contact_person") == "Nikita"
            # assert body.get("status_id") == "Onboarded"
            # assert body.get("status_name") == "Onboarded"
            # assert body.get("hub_id") == "malur-center"
            # assert body.get("hub_name") == "Malur Center"
            # assert body.get("partner_id") == "osaat"
            # assert body.get("partner_name") == "OSAAT Foundation"
            # assert body.get("orgtype_id") == "School"
            # assert body.get("orgtype_name") == "School"
            # assert body.get("program_id") == "app04"
            # assert body.get("program_name") == "PROG04"
            # assert body.get("circle_id") == "circle001"
            # assert body.get("circle_name") == "Bangalore Circle"
            # assert "_id" in body

#TEST CASE FOR DELETE#       
# def test_delete_school(capsys):
    # with TestClient(app) as client:
       # with capsys.disabled():
        # print('test_delete_school')
        # new_school = client.post("/api/mod02/school/", json={"school_name": "DAV Public School","contact_person": "Nikita", "status_id": "Onboarded","status_name": "Onboarded", "hub_id": "malur-center", "hub_name": "Malur Center","partner_id": partner_id, "partner_name": "OSAAT Foundation", "orgtype_id": "School", "orgtype_name": "School", "program_id": "app04", "program_name": "PROG04", "circle_id": "circle001", "circle_name": "Bangalore Circle"}).json()
        # delete_school_response = client.delete("/api/mod02/school/" + new_school.get("_id"))
        # assert delete_school_response.status_code == 204

#TEST CASE FIND#       
def test_get_school_find(capsys):
    with TestClient(app) as client:
       with capsys.disabled():
        print('test_get_school_find')
        new_school = client.post("/api/mod02/school/", json={"school_name": "DAV Public School","contact_person": "Nikita", "status_id": "Onboarded","status_name": "Onboarded", "hub_id": "malur-center", "hub_name": "Malur Center","partner_id": partner_id, "partner_name": "OSAAT Foundation", "orgtype_id": "School", "orgtype_name": "School", "program_id": "app04", "program_name": "PROG04", "circle_id": "circle001", "circle_name": "Bangalore Circle"}).json()

        get_school_response = client.get("/api/mod02/school/" + new_school.get("_id"))
        assert get_school_response.status_code == 200
        assert get_school_response.json() == new_school
            

#TEST CASE FOR UPDATE#       
def test_update_school_name(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_school_name')
            new_school = client.post("/api/mod02/school/", json={"school_name": "DAV Public School","contact_person": "Nikita", "status_id": "Onboarded","status_name": "Onboarded", "hub_id": "malur-center", "hub_name": "Malur Center","partner_id": partner_id, "partner_name": "OSAAT Foundation", "orgtype_id": "School", "orgtype_name": "School", "program_id": "app04", "program_name": "PROG04", "circle_id": "circle001", "circle_name": "Bangalore Circle"}).json()
            response = client.post("/api/mod02/school/" + new_school.get("_id"), json={"school_name": "DAV-Updated"})
            assert response.status_code == 200
            assert response.json().get("school_name") == "DAV-Updated"            


# TEST CASE FOR UPDATE CONTACT PERSON
def test_update_contact_person(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_contact_person')
            new_school = client.post("/api/mod02/school/", json={"school_name": "DAV Public School","contact_person": "Nikita", "status_id": "Onboarded","status_name": "Onboarded", "hub_id": "malur-center", "hub_name": "Malur Center","partner_id": partner_id, "partner_name": "OSAAT Foundation", "orgtype_id": "School", "orgtype_name": "School", "program_id": "app04", "program_name": "PROG04", "circle_id": "circle001", "circle_name": "Bangalore Circle"}).json()

            response = client.post(f"/api/mod02/school/{new_school.get('_id')}", json={"contact_person": "Rohit"})
            assert response.status_code == 200
            assert response.json().get("contact_person") == "Rohit"


# TEST CASE FOR UPDATE STATUS ID
def test_update_status_id(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_status_id')
            new_school = client.post("/api/mod02/school/", json={"school_name": "DAV Public School","contact_person": "Nikita", "status_id": "Onboarded","status_name": "Onboarded", "hub_id": "malur-center", "hub_name": "Malur Center","partner_id": partner_id, "partner_name": "OSAAT Foundation", "orgtype_id": "School", "orgtype_name": "School", "program_id": "app04", "program_name": "PROG04", "circle_id": "circle001", "circle_name": "Bangalore Circle"}).json()

            response = client.post(f"/api/mod02/school/{new_school.get('_id')}", json={"status_id": "03"})
            assert response.status_code == 200
            assert response.json().get("status_id") == "03"


# TEST CASE FOR UPDATE STATUS NAME
def test_update_status_name(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_status_name')
            new_school = client.post("/api/mod02/school/", json={"school_name": "DAV Public School","contact_person": "Nikita", "status_id": "Onboarded","status_name": "Onboarded", "hub_id": "malur-center", "hub_name": "Malur Center","partner_id": partner_id, "partner_name": "OSAAT Foundation", "orgtype_id": "School", "orgtype_name": "School", "program_id": "app04", "program_name": "PROG04", "circle_id": "circle001", "circle_name": "Bangalore Circle"}).json()

            response = client.post(f"/api/mod02/school/{new_school.get('_id')}", json={"status_name": "Verified"})
            assert response.status_code == 200
            assert response.json().get("status_name") == "Verified"
            
'''