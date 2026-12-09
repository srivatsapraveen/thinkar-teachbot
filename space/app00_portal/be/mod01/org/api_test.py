from fastapi import FastAPI
from fastapi.testclient import TestClient
from dotenv import dotenv_values
from pymongo import MongoClient
from space.app00_neev.be.main.app import app

config = dotenv_values(".env")
app.database = app.mongodb_client[app.dbname + "_test"]

#TEST CASE FOR CREATE#
def test_create_org(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_create_org...')
            # Create a partner
            new_part = client.post("/api/app00_neev/be/mod01/partner/",json={"partner_name": "Smriti Arora Trust", "partner_website": "https://arjunverma.dev"}
            ).json()
            # Create a program
            new_prog = client.post("/api/app00_neev/be/mod01/program/",json={"partner_name": "Thinkar Foundation","partner_id": new_part["_id"],"app_name": "Neev App","app_id": "NA2025","program_name": "Neev Program"}).json()
            # Create organization
            response = client.post("/api/app00_neev/be/mod01/org/",json={"org_name": "navgurukul","partner_id": new_part["_id"],"partner_name": new_part["partner_name"],"program_id": new_prog["_id"],"program_name": new_prog["program_name"],"app_id": new_prog["app_id"],"app_name": new_prog["app_name"],"contact_person": "Sudha","status_id": "Active","status_name": "Active","orgtype_id": "abc","orgtype_name": "sss"
                }
            )

            assert response.status_code == 201
            body = response.json()
            print('body......', body)

            # Validate response matches what we expect
            assert body.get("org_name") == "navgurukul"
            assert body.get("partner_id") == new_part["_id"]
            assert body.get("partner_name") == "Smriti Arora Trust"
            assert body.get("program_id") == new_prog["_id"]
            assert body.get("program_name") == "Neev Program"
            assert body.get("app_id") == "NA2025"
            assert body.get("app_name") == "Neev App"
            assert body.get("contact_person") == "Sudha"
            assert body.get("status_id") == "Active"
            assert body.get("status_name") == "Active"
            assert body.get("orgtype_id") == "abc"
            assert body.get("orgtype_name") == "sss"
            assert "_id" in body

# TEST CASE FOR LIST#        
def test_get_list_org(capsys):
    with TestClient(app) as client:
      with capsys.disabled():
        print('test_get_list_org...')
        get_orgs_response = client.get("/api/app00_neev/be/mod01/org/")
        assert get_orgs_response.status_code == 200
        
        
        
# TEST CASE FOR DELETE#            
def test_delete_org(capsys):
    with TestClient(app) as client:
       with capsys.disabled():
            print('test_delete_org...')
            # Create a partner
            new_part = client.post("/api/app00_neev/be/mod01/partner/",json={"partner_name": "Smriti Arora Trust", "partner_website": "https://arjunverma.dev"}
            ).json()
            # Create a program
            new_prog = client.post("/api/app00_neev/be/mod01/program/",json={"partner_name": "Thinkar Foundation","partner_id": new_part["_id"],"app_name": "Neev App","app_id": "NA2025","program_name": "Neev Program"}).json()
            # Create organization
            new_org = client.post("/api/app00_neev/be/mod01/org/",json={"org_name": "navgurukul","partner_id": new_part["_id"],"partner_name": new_part["partner_name"],"program_id": new_prog["_id"],"program_name": new_prog["program_name"],"app_id": new_prog["app_id"],"app_name": new_prog["app_name"],"contact_person": "Sudha","status_id": "Active","status_name": "Active","orgtype_id": "abc","orgtype_name": "sss"
                }
            ).json()
            delete_org_response = client.delete("/api/app00_neev/be/mod01/org/" + new_org.get("_id"))
            assert delete_org_response.status_code == 204
# TEST CASE FIND#      
def test_get_org(capsys):
    with TestClient(app) as client:
       with capsys.disabled():
        print('test_get_org...')
        # Create a partner
        new_part = client.post("/api/app00_neev/be/mod01/partner/",json={"partner_name": "Smriti Arora Trust", "partner_website": "https://arjunverma.dev"}
        ).json()
        # Create a program
        new_prog = client.post("/api/app00_neev/be/mod01/program/",json={"partner_name": "Thinkar Foundation","partner_id": new_part["_id"],"app_name": "Neev App","app_id": "NA2025","program_name": "Neev Program"}).json()
        # Create organization
        new_org = client.post("/api/app00_neev/be/mod01/org/",json={"org_name": "navgurukul","partner_id": new_part["_id"],"partner_name": new_part["partner_name"],"program_id": new_prog["_id"],"program_name": new_prog["program_name"],"app_id": new_prog["app_id"],"app_name": new_prog["app_name"],"contact_person": "Sudha","status_id": "Active","status_name": "Active","orgtype_id": "abc","orgtype_name": "sss"
            }
        ).json()
        get_org_response = client.get("/api/app00_neev/be/mod01/org/" + new_org.get("_id"))
        assert get_org_response.status_code == 200
           
        
        

        
# TEST CASE FOR UPDATE#       
def test_update_org_name(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_update_org_name...')
            new_part = client.post("/api/app00_neev/be/mod01/partner/",json={"partner_name": "Smriti Arora Trust", "partner_website": "https://arjunverma.dev"}
            ).json()
            # Create a program
            new_prog = client.post("/api/app00_neev/be/mod01/program/",json={"partner_name": "Thinkar Foundation","partner_id": new_part["_id"],"app_name": "Neev App","app_id": "NA2025","program_name": "Neev Program"}).json()
            # Create organization
            new_org = client.post("/api/app00_neev/be/mod01/org/",json={"org_name": "navgurukul","partner_id": new_part["_id"],"partner_name": new_part["partner_name"],"program_id": new_prog["_id"],"program_name": new_prog["program_name"],"app_id": new_prog["app_id"],"app_name": new_prog["app_name"],"contact_person": "Sudha","status_id": "Active","status_name": "Active","orgtype_id": "abc","orgtype_name": "sss"
                }
            ).json()
            response = client.post("/api/app00_neev/be/mod01/org/" + new_org.get("_id"), json={"org_name": "nav-Updated"})
            assert response.status_code == 200
            assert response.json().get("org_name") == "nav-Updated"  
      
        
# TEST CASE FOR  NEGATIVE#         
def test_delete_org_unexisting(capsys):
    with TestClient(app) as client:
        with capsys.disabled():
            print('test_delete_org_unexisting...')
            delete_org_response = client.delete("/api/app00_neev/be/mod01/org/unexisting_id")
            assert delete_org_response.status_code == 404 
            
# TEST CASE FOR NEGATIVE#        
def test_get_org_unexisting(capsys):
   with TestClient(app) as client:
        with capsys.disabled():
            print('test_get_org_unexisting...')
            get_org_response = client.get("/api/app00_neev/be/mod01/org/unexisting_id")
            assert get_org_response.status_code == 404    
        
        
 