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
# partner_id = str(uuid.uuid4())
# circle_id = str(uuid.uuid4())
# hub_id = str(uuid.uuid4())

#TEST CASE FOR CREATE#
def test_create_user(capsys):
    with TestClient(app) as client:
        print('test_create_user...')

        response = client.post(
            "/api/mod00/user/",
            json={"user_id": "1234","display_name": "amrit","email": "amrit@gmail.com","phone": "001122","pwd": "123",
                "org_partner_id": "001",
                "org_partner_name": "OSAAT",
                "role_id": "STAFF",
                "role_name": "Staff",
                "hub_id": "002",
                "hub_name": "kolar",
                "org_id": org_id,
                "org_name": "test_school",
                "circle_id": "KA",
                "circle_name": "karnataka",
                "district_id": "kolar",
                "district_name": "Kolar",
                "app_role_id": "MGR",
                "app_role_name": "Manager"
            }
        )        
        assert response.status_code == 201
        body = response.json()
        assert body["success"] == "Y"
        assert "user_id" in body
        assert isinstance(body["user_id"], str)
        assert len(body["user_id"]) > 0
   
# TEST CASE FOR LIST#        
def test_list_user(capsys):
    with TestClient(app) as client:
      with capsys.disabled():
         print('test_delete_user...')
         response = client.get("/api/mod00/user/")
         assert response.status_code == 200        
       
# TEST CASE FOR DELETE#       
def test_delete_user(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print("test_delete_user...")

            create_response = client.post(
                "/api/mod00/user/",
                json={
                    "user_id": "1234",
                    "display_name": "amrit",
                    "email": "amrit@gmail.com",
                    "phone": "001122",
                    "pwd": "123",
                    "org_partner_id": "001",
                    "org_partner_name": "OSAAT",
                    "role_id": "STAFF",
                    "role_name": "Staff",
                    "hub_id": "002",
                    "hub_name": "kolar",
                    "org_id": org_id,
                    "org_name": "test_school",
                    "circle_id": "KA",
                    "circle_name": "karnataka",
                    "district_id": "kolar",
                    "district_name": "Kolar",
                    "app_role_id": "MGR",
                    "app_role_name": "Manager"
                }
            )

            assert create_response.status_code == 201

            users_response = client.get("/api/mod00/user/")
            users = users_response.json()["users"]

            created_user = next(
                u for u in users
                if u["display_name"] == "amrit"
            )

            delete_response = client.delete(
                f"/api/mod00/user/{created_user['_id']}"
            )

            assert delete_response.status_code == 204

# # TEST CASE FIND#       
# def test_get_user(capsys):
    # with TestClient(app) as client:
       # with capsys.disabled():
            # print('test_get_user...')
            # new = client.post("/api/mod00/user/",json={"display_name": "amrit", "email": "amrit@gmail.com", "phone_no": "001122", "pwd": "123", "partner_id": partner_id, "partner_name": "OSAAT", "role_id": "Teacher", "role_name": "Teacher", "hub_id": hub_id, "hub_name": "kolar", "org_id": org_id, "org_name": "test_school", "circle_id": circle_id, "circle_name": "karnataka"}).json()
            # get_response = client.get("/api/mod00/user/" + new.get("_id"))
            # get_data = get_response.json()           
            # assert get_response.status_code == 200
            # assert get_data == new 


# TEST CASE FOR FIND
def test_get_user(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print("test_get_user...")

            create_response = client.post(
                "/api/mod00/user/",
                json={
                    "user_id": "5678",
                    "display_name": "amrit",
                    "email": "amrit@gmail.com",
                    "phone": "001122",
                    "pwd": "123",
                    "org_partner_id": "001",
                    "org_partner_name": "OSAAT",
                    "role_id": "STAFF",
                    "role_name": "Staff",
                    "hub_id": "002",
                    "hub_name": "kolar",
                    "org_id": org_id,
                    "org_name": "test_school",
                    "circle_id": "KA",
                    "circle_name": "karnataka",
                    "district_id": "kolar",
                    "district_name": "Kolar",
                    "app_role_id": "MGR",
                    "app_role_name": "Manager"
                }
            )

            assert create_response.status_code == 201

            # Get all users
            users_response = client.get("/api/mod00/user/")
            assert users_response.status_code == 200

            users = users_response.json()["users"]

            # Find created user
            created_user = next(
                u for u in users
                if u["display_name"] == "amrit"
            )

            print(created_user)

            # Use Mongo _id
            get_response = client.get(
                f"/api/mod00/user/{created_user['_id']}"
            )

            assert get_response.status_code == 200

            get_data = get_response.json()

            assert get_data["display_name"] == "amrit"
            assert get_data["email"] == "amrit@gmail.com"

# TEST CASE FOR UPDATE USER

# TEST CASE FOR UPDATE USER

def test_update_user(capsys):
    with TestClient(app) as client:
        with capsys.disabled():

            print("test_update_user...")

            # Create user first
            create_response = client.post(
                "/api/mod00/user/",
                json={
                    "user_id": "5678",
                    "display_name": "amrit",
                    "email": "amrit@gmail.com",
                    "phone": "001122",
                    "pwd": "123",
                    "org_partner_id": "001",
                    "org_partner_name": "OSAAT",
                    "role_id": "STAFF",
                    "role_name": "Staff",
                    "hub_id": "002",
                    "hub_name": "kolar",
                    "org_id": org_id,
                    "org_name": "test_school",
                    "circle_id": "KA",
                    "circle_name": "karnataka",
                    "district_id": "kolar",
                    "district_name": "Kolar",
                    "app_role_id": "MGR",
                    "app_role_name": "Manager"
                }
            )

            assert create_response.status_code == 201

            create_data = create_response.json()

            print("CREATE RESPONSE:", create_data)

            # Get all users
            users_response = client.get("/api/mod00/user/")

            assert users_response.status_code == 200

            users = users_response.json()["users"]

            print("ALL USERS:", users)

            # Use returned user_id from create response
            created_user_id = create_data["user_id"]

            # Find created user
            created_user = next(
                (
                    u for u in users
                    if u.get("user_id") == created_user_id
                ),
                None
            )

            assert created_user is not None, "Created user not found"

            print("CREATED USER:", created_user)

            # Update user
            # Update user
            update_response = client.post(
                f"/api/mod00/user/{created_user['_id']}",
                json={
                    "user_id": created_user["user_id"],
                    "display_name": "updated_amrit",
                    "email": "updated@gmail.com",
                    "phone": "999999",
                    "pwd": "123",
                    "org_partner_id": "001",
                    "org_partner_name": "OSAAT",
                    "role_id": "STAFF",
                    "role_name": "Staff",
                    "hub_id": "002",
                    "hub_name": "kolar",
                    "org_id": org_id,
                    "org_name": "test_school",
                    "circle_id": "KA",
                    "circle_name": "karnataka",
                    "district_id": "kolar",
                    "district_name": "Kolar",
                    "app_role_id": "MGR",
                    "app_role_name": "Manager"
                }
            )

            print("UPDATE RESPONSE:", update_response.json())

            assert update_response.status_code == 200

            # assert update_response.status_code == 200

            update_data = update_response.json()

            print("UPDATE RESPONSE:", update_data)

            assert update_data["success"] == "Y"

            # Get updated user
            get_response = client.get(
                f"/api/mod00/user/{created_user['_id']}"
            )

            assert get_response.status_code == 200

            get_data = get_response.json()

            print("UPDATED USER:", get_data)

            # Validate updated values
            assert get_data["display_name"] == "updated_amrit"
            assert get_data["email"] == "updated@gmail.com"
            assert get_data["phone"] == "999999"



'''
# TEST CASE FOR UPDATE DISPLAY NAME #
def test_update_display_name(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_display_name...')
            new = client.post("/api/mod00/user/", json={
                "display_name": "amrit", "email": "amrit@gmail.com", "phone_no": "001122", "pwd": "123",
                "partner_id": partner_id, "partner_name": "OSAAT",
                "role_id": "Teacher", "role_name": "Teacher",
                "hub_id": hub_id, "hub_name": "kolar",
                "org_id": org_id, "org_name": "test_school",
                "circle_id": circle_id, "circle_name": "karnataka"
            }).json()
            response = client.post(f"/api/mod00/user/{new.get('_id')}", json={"display_name": "Jia"})
            assert response.status_code == 200
            assert response.json().get("display_name") == "Jia"


# TEST CASE FOR UPDATE EMAIL #
def test_update_email(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_email...')
            new = client.post("/api/mod00/user/", json={
                "display_name": "amrit", "email": "amrit@gmail.com", "phone_no": "001122", "pwd": "123",
                "partner_id": partner_id, "partner_name": "OSAAT",
                "role_id": "Teacher", "role_name": "Teacher",
                "hub_id": hub_id, "hub_name": "kolar",
                "org_id": org_id, "org_name": "test_school",
                "circle_id": circle_id, "circle_name": "karnataka"
            }).json()
            response = client.post(f"/api/mod00/user/{new.get('_id')}", json={"email": "jia@gmail.com"})
            assert response.status_code == 200
            assert response.json().get("email") == "jia@gmail.com"


# TEST CASE FOR UPDATE PHONE NO #
def test_update_phone_no(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_phone_no...')
            new = client.post("/api/mod00/user/", json={
                "display_name": "amrit", "email": "amrit@gmail.com", "phone_no": "001122", "pwd": "123",
                "partner_id": partner_id, "partner_name": "OSAAT",
                "role_id": "Teacher", "role_name": "Teacher",
                "hub_id": hub_id, "hub_name": "kolar",
                "org_id": org_id, "org_name": "test_school",
                "circle_id": circle_id, "circle_name": "karnataka"
            }).json()
            response = client.post(f"/api/mod00/user/{new.get('_id')}", json={"phone_no": "987654"})
            assert response.status_code == 200
            assert response.json().get("phone_no") == "987654"


# TEST CASE FOR UPDATE PASSWORD #
def test_update_pwd(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_pwd...')
            new = client.post("/api/mod00/user/", json={
                "display_name": "amrit", "email": "amrit@gmail.com", "phone_no": "001122", "pwd": "123",
                "partner_id": partner_id, "partner_name": "OSAAT",
                "role_id": "Teacher", "role_name": "Teacher",
                "hub_id": hub_id, "hub_name": "kolar",
                "org_id": org_id, "org_name": "test_school",
                "circle_id": circle_id, "circle_name": "karnataka"
            }).json()
            response = client.post(f"/api/mod00/user/{new.get('_id')}", json={"pwd": "456"})
            assert response.status_code == 200
            assert response.json().get("pwd") == "456"


# TEST CASE FOR UPDATE ORG NAME #
def test_update_org_name(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_org_name...')
            new = client.post("/api/mod00/user/", json={
                "display_name": "amrit", "email": "amrit@gmail.com", "phone_no": "001122", "pwd": "123",
                "partner_id": partner_id, "partner_name": "OSAAT",
                "role_id": "Teacher", "role_name": "Teacher",
                "hub_id": hub_id, "hub_name": "kolar",
                "org_id": org_id, "org_name": "test_school",
                "circle_id": circle_id, "circle_name": "karnataka"
            }).json()
            response = client.post(f"/api/mod00/user/{new.get('_id')}", json={"org_name": "new_school"})
            assert response.status_code == 200
            assert response.json().get("org_name") == "new_school"


# TEST CASE FOR UPDATE PARTNER NAME #
def test_update_partner_name(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_partner_name...')
            new = client.post("/api/mod00/user/", json={
                "display_name": "amrit", "email": "amrit@gmail.com", "phone_no": "001122", "pwd": "123",
                "partner_id": partner_id, "partner_name": "OSAAT",
                "role_id": "Teacher", "role_name": "Teacher",
                "hub_id": hub_id, "hub_name": "kolar",
                "org_id": org_id, "org_name": "test_school",
                "circle_id": circle_id, "circle_name": "karnataka"
            }).json()
            response = client.post(f"/api/mod00/user/{new.get('_id')}", json={"partner_name": "sikshana"})
            assert response.status_code == 200
            assert response.json().get("partner_name") == "sikshana"


# TEST CASE FOR UPDATE ROLE ID #
def test_update_role_id(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_role_id...')
            new = client.post("/api/mod00/user/", json={
                "display_name": "amrit", "email": "amrit@gmail.com", "phone_no": "001122", "pwd": "123",
                "partner_id": partner_id, "partner_name": "OSAAT",
                "role_id": "Teacher", "role_name": "Teacher",
                "hub_id": hub_id, "hub_name": "kolar",
                "org_id": org_id, "org_name": "test_school",
                "circle_id": circle_id, "circle_name": "karnataka"
            }).json()
            response = client.post(f"/api/mod00/user/{new.get('_id')}", json={"role_id": "ADMIN"})
            assert response.status_code == 200
            assert response.json().get("role_id") == "ADMIN"


# TEST CASE FOR UPDATE HUB NAME #
def test_update_hub_name(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_hub_name...')
            new = client.post("/api/mod00/user/", json={
                "display_name": "amrit", "email": "amrit@gmail.com", "phone_no": "001122", "pwd": "123",
                "partner_id": partner_id, "partner_name": "OSAAT",
                "role_id": "Teacher", "role_name": "Teacher",
                "hub_id": hub_id, "hub_name": "kolar",
                "org_id": org_id, "org_name": "test_school",
                "circle_id": circle_id, "circle_name": "karnataka"
            }).json()
            response = client.post(f"/api/mod00/user/{new.get('_id')}", json={"hub_name": "Bangalore"})
            assert response.status_code == 200
            assert response.json().get("hub_name") == "Bangalore"

'''
