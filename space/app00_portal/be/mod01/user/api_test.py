import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from dotenv import dotenv_values
from pymongo import MongoClient
from space.app00_neev.be.main.app import app as base_app
from store.app24009_lit_code.be.main.app import app

config = dotenv_values(".env")
app.database = app.mongodb_client[app.dbname + "_test"]
base_app.database = base_app.mongodb_client[base_app.dbname + "_test"]


#TEST CASE FOR CREATE#
def test_create_user(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_create_user...')
            config = dotenv_values(".env")
        app.database = app.mongodb_client[app.dbname + "_test"]
        base_app.database = base_app.mongodb_client[base_app.dbname + "_test"]
        new_program = client.post("/api/app00_neev/be/mod01/program/",json={"partner_name": "Thinkar Foundation","partner_id": "TF001","app_name": "Neev App","app_id": "NA2025","program_name": "Neev Program"}).json()
        new_partner = client.post("/api/app00_neev/be/mod01/partner/",json={"partner_name": "Smriti Arora Trust", "partner_website": "https://arjunverma.dev"}).json()
        new_org = client.post("/api/app00_neev/be/mod01/org/",json={"org_name": "navgurukul","partner_id": new_partner["_id"],"partner_name": new_partner["partner_name"],"program_id": new_program["_id"],"program_name": new_program["program_name"],"invitecode": "12345","contact_person": "","status_id": "","status_name": "","orgtype_id": "abc","orgtype_name": "sss"}).json()
        response = client.post("/api/app00_neev/be/mod01/user/",json={"display_name": "Raghav Sharma","pwd": "123","partner_id": new_partner["_id"],"partner_name": new_partner["partner_name"],"program_id": new_program["_id"],"program_name": new_program["program_name"],"email": "raghavs22@gmail.com","phnn": "9888765434","org_id": new_org["_id"],"org_name": new_org["org_name"],"role_id": "admin", "role_name": "admin","program_name": new_program["program_name"],  })

        assert response.status_code == 201
        body = response.json()
        assert body.get("display_name") == "Raghav Sharma"
        assert body.get("pwd") == "123"
        assert body.get("partner_id") == new_partner["_id"]
        assert body.get("partner_name") == new_partner["partner_name"]
        assert body.get("program_id") == new_program["_id"]
        assert body.get("program_name") == new_program["program_name"]
        assert body.get("org_id") == new_org["_id"]
        assert body.get("org_name") == new_org["org_name"]
        assert body.get("email") == "raghavs22@gmail.com"
        assert body.get("phnn") == "9888765434"
        assert body.get("role_id") == "admin"
        assert body.get("role_name") == "admin"
        assert body.get("program_id") == new_program["_id"]
        assert body.get("program_name") == new_program["program_name"]
        assert "_id" in body

      
#TEST CASE FOR LIST#        
def test_list_user(capsys):
    with TestClient(app) as client:
      with capsys.disabled():
         print('test_delete_user...')
         get_users_response = client.get("/api/app00_neev/be/mod01/user/")
         assert get_users_response.status_code == 200        
        
#TEST CASE FOR DELETE#       
def test_delete_user(capsys):
    with TestClient(app) as client:
       with capsys.disabled():
            print('test_delete_user...')
            new_program = client.post("/api/app00_neev/be/mod01/program/", json={"partner_name": "Thinkar Foundation", "partner_id": "TF001", "app_name": "Neev App", "app_id": "NA2025", "program_name": "Neev Program"}).json()
            new_partner = client.post("/api/app00_neev/be/mod01/partner/", json={"partner_name": "Smriti Arora Trust", "partner_website": "https://arjunverma.dev"}).json()
            new_org = client.post("/api/app00_neev/be/mod01/org/", json={"org_name": "navgurukul", "partner_id": new_partner["_id"], "partner_name": new_partner["partner_name"], "program_id": new_program["_id"], "program_name": new_program["program_name"], "invitecode": "12345", "contact_person": "", "status_id": "", "status_name": "", "orgtype_id": "abc", "orgtype_name": "sss"}).json()
            new_user = client.post("api/app00_neev/be/mod01/user/", json={"display_name": "Raghav Sharma", "pwd": "123", "partner_id": new_partner["_id"], "partner_name": new_partner["partner_name"], "program_id": new_program["_id"], "program_name": new_program["program_name"], "email": "raghavs22@gmail.com", "phnn": "9888765434", "org_id": new_org["_id"], "org_name": new_org["org_name"], "role_id": "admin", "role_name": "admin", "program_name": new_program["program_name"]}).json()

            delete_user_response = client.delete("api/app00_neev/be/mod01/user/" + new_user.get("_id"))
            assert delete_user_response.status_code == 204
   

#TEST CASE FOR UPDATE#       
def test_update_display_name(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_display_name...')
            new_program = client.post("/api/app00_neev/be/mod01/program/", json={"partner_name": "Thinkar Foundation", "partner_id": "TF001", "app_name": "Neev App", "app_id": "NA2025", "program_name": "Neev Program"}).json()
            new_partner = client.post("/api/app00_neev/be/mod01/partner/", json={"partner_name": "Smriti Arora Trust", "partner_website": "https://arjunverma.dev"}).json()
            new_org = client.post("/api/app00_neev/be/mod01/org/", json={"org_name": "navgurukul", "partner_id": new_partner["_id"], "partner_name": new_partner["partner_name"], "program_id": new_program["_id"], "program_name": new_program["program_name"], "invitecode": "12345", "contact_person": "", "status_id": "", "status_name": "", "orgtype_id": "abc", "orgtype_name": "sss"}).json()
            new_user = client.post("/api/app00_neev/be/mod01/user/", json={"display_name": "Raghav Sharma", "pwd": "123", "partner_id": new_partner["_id"], "partner_name": new_partner["partner_name"], "program_id": new_program["_id"], "program_name": new_program["program_name"], "email": "raghavs22@gmail.com", "phnn": "9888765434", "org_id": new_org["_id"], "org_name": new_org["org_name"], "role_id": "admin", "role_name": "admin"}).json()
            response = client.post("/api/app00_neev/be/mod01/user/" + new_user["_id"], json={"display_name": "sai-Updated"})

            assert response.status_code == 200
            assert response.json().get("display_name") == "sai-Updated"



#TEST CASE FOR UPDATE#       
def test_update_display_email(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_display_name...')
            new_program = client.post("/api/app00_neev/be/mod01/program/", json={"partner_name": "Thinkar Foundation", "partner_id": "TF001", "app_name": "Neev App", "app_id": "NA2025", "program_name": "Neev Program"}).json()
            new_partner = client.post("/api/app00_neev/be/mod01/partner/", json={"partner_name": "Smriti Arora Trust", "partner_website": "https://arjunverma.dev"}).json()
            new_org = client.post("/api/app00_neev/be/mod01/org/", json={"org_name": "navgurukul", "partner_id": new_partner["_id"], "partner_name": new_partner["partner_name"], "program_id": new_program["_id"], "program_name": new_program["program_name"], "invitecode": "12345", "contact_person": "", "status_id": "", "status_name": "", "orgtype_id": "abc", "orgtype_name": "sss"}).json()
            new_user = client.post("/api/app00_neev/be/mod01/user/", json={"display_name": "Raghav Sharma", "pwd": "123", "partner_id": new_partner["_id"], "partner_name": new_partner["partner_name"], "program_id": new_program["_id"], "program_name": new_program["program_name"], "email": "raghavs22@gmail.com", "phnn": "9888765434", "org_id": new_org["_id"], "org_name": new_org["org_name"], "role_id": "admin", "role_name": "admin"}).json()
            response = client.post("/api/app00_neev/be/mod01/user/" + new_user["_id"], json={"email": "email@example.com-Updated"})

            assert response.status_code == 200
            assert response.json().get("email") == "email@example.com-Updated"



#TEST CASE FOR UPDATE#       
def test_update_display_phone_no(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_display_name...')
            new_program = client.post("/api/app00_neev/be/mod01/program/", json={"partner_name": "Thinkar Foundation", "partner_id": "TF001", "app_name": "Neev App", "app_id": "NA2025", "program_name": "Neev Program"}).json()
            new_partner = client.post("/api/app00_neev/be/mod01/partner/", json={"partner_name": "Smriti Arora Trust", "partner_website": "https://arjunverma.dev"}).json()
            new_org = client.post("/api/app00_neev/be/mod01/org/", json={"org_name": "navgurukul", "partner_id": new_partner["_id"], "partner_name": new_partner["partner_name"], "program_id": new_program["_id"], "program_name": new_program["program_name"], "invitecode": "12345", "contact_person": "", "status_id": "", "status_name": "", "orgtype_id": "abc", "orgtype_name": "sss"}).json()
            new_user = client.post("/api/app00_neev/be/mod01/user/", json={"display_name": "Raghav Sharma", "pwd": "123", "partner_id": new_partner["_id"], "partner_name": new_partner["partner_name"], "program_id": new_program["_id"], "program_name": new_program["program_name"], "email": "raghavs22@gmail.com", "phnn": "9888765434", "org_id": new_org["_id"], "org_name": new_org["org_name"], "role_id": "admin", "role_name": "admin"}).json()
            response = client.post("/api/app00_neev/be/mod01/user/" + new_user["_id"], json={"phnn": "9888765434-Updated"})

            assert response.status_code == 200
            assert response.json().get("phnn") == "9888765434-Updated"

#TEST CASE FOR UPDATE#       
def test_update_display_pwd(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_display_name...')
            new_program = client.post("/api/app00_neev/be/mod01/program/", json={"partner_name": "Thinkar Foundation", "partner_id": "TF001", "app_name": "Neev App", "app_id": "NA2025", "program_name": "Neev Program"}).json()
            new_partner = client.post("/api/app00_neev/be/mod01/partner/", json={"partner_name": "Smriti Arora Trust", "partner_website": "https://arjunverma.dev"}).json()
            new_org = client.post("/api/app00_neev/be/mod01/org/", json={"org_name": "navgurukul", "partner_id": new_partner["_id"], "partner_name": new_partner["partner_name"], "program_id": new_program["_id"], "program_name": new_program["program_name"], "invitecode": "12345", "contact_person": "", "status_id": "", "status_name": "", "orgtype_id": "abc", "orgtype_name": "sss"}).json()
            new_user = client.post("/api/app00_neev/be/mod01/user/", json={"display_name": "Raghav Sharma", "pwd": "123", "partner_id": new_partner["_id"], "partner_name": new_partner["partner_name"], "program_id": new_program["_id"], "program_name": new_program["program_name"], "email": "raghavs22@gmail.com", "phnn": "9888765434", "org_id": new_org["_id"], "org_name": new_org["org_name"], "role_id": "admin", "role_name": "admin"}).json()
            response = client.post("/api/app00_neev/be/mod01/user/" + new_user["_id"], json={"pwd": "9899-Updated"})

            assert response.status_code == 200
            assert response.json().get("pwd") == "9899-Updated"


#TEST CASE FOR  NEGATIVE #
def test_delete_user_unexisting(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('Testing user for negative...')
            delete_user_response = client.delete("/api/app00_neev/be/mod01/user/unexisting_id")
            assert delete_user_response.status_code == 404 

#TEST CASE FOR NEGATIVE #
def test_get_user_unexisting(capsys):
   with TestClient(app) as client:
        with capsys.disabled():
            print('test_get_user_unexisting...')
            get_user_response = client.get("/api/app00_neev/be/mod01/user/unexisting_id")
            assert get_user_response.status_code == 404
            
