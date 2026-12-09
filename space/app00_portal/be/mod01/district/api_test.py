import pytest
from fastapi.testclient import TestClient
from dotenv import dotenv_values
from space.app00_neev.be.main.app import app

# Load config
config = dotenv_values(".env")
app.database = app.mongodb_client[app.dbname + "_test"]

client = TestClient(app)

# -------------------------------
# CREATE
# -------------------------------
def test_create_district(capsys):
    with capsys.disabled():
        print("test_create_district...")
    response = client.post(
        "/api/app00_neev/be/mod01/district/",
        json={
            "district_name": "Mysore",
            "district_code": "MY001",
            "p_district_id": "",
            "p_district_name": ""
        }
    )
    assert response.status_code == 201
    body = response.json()
    assert body.get("district_name") == "Mysore"
    assert body.get("district_code") == "MY001"
    assert "_id" in body


# -------------------------------
# LIST
# -------------------------------
def test_list_district(capsys):
    with capsys.disabled():
        print("test_list_district...")
    response = client.get("/api/app00_neev/be/mod01/district/")
    assert response.status_code == 200
    body = response.json()
    assert "districts" in body
    assert isinstance(body["districts"], list)


# -------------------------------
# FIND
# -------------------------------
def test_get_district(capsys):
    with capsys.disabled():
        print("test_get_district...")
    new_district = client.post(
        "/api/app00_neev/be/mod01/district/",
        json={
            "district_name": "Bangalore",
            "district_code": "BG001",
            "p_district_id": "",
            "p_district_name": ""
        }
    ).json()
    response = client.get(f"/api/app00_neev/be/mod01/district/{new_district['_id']}")
    assert response.status_code == 200
    assert response.json().get("district_name") == "Bangalore"


# -------------------------------
# UPDATE
# -------------------------------
def test_update_district(capsys):
    with capsys.disabled():
        print("test_update_district...")
    new_district = client.post(
        "/api/app00_neev/be/mod01/district/",
        json={
            "district_name": "Mandya",
            "district_code": "MD001",
            "p_district_id": "",
            "p_district_name": ""
        }
    ).json()
    response = client.post(
        f"/api/app00_neev/be/mod01/district/{new_district['_id']}",
        json={"district_name": "Mandya Updated"}
    )
    assert response.status_code == 200
    assert response.json().get("district_name") == "Mandya Updated"


# -------------------------------
# DELETE
# -------------------------------
def test_delete_district(capsys):
    with capsys.disabled():
        print("test_delete_district...")
    new_district = client.post(
        "/api/app00_neev/be/mod01/district/",
        json={
            "district_name": "Tumkur",
            "district_code": "TM001",
            "p_district_id": "",
            "p_district_name": ""
        }
    ).json()
    response = client.delete(f"/api/app00_neev/be/mod01/district/{new_district['_id']}")
    assert response.status_code == 204


# -------------------------------
# NEGATIVE CASES
# -------------------------------
def test_get_district_unexisting(capsys):
    with capsys.disabled():
        print("test_get_district_unexisting...")
    response = client.get("/api/app00_neev/be/mod01/district/unexisting_id")
    assert response.status_code == 404 or response.status_code == 400


def test_delete_district_unexisting(capsys):
    with capsys.disabled():
        print("test_delete_district_unexisting...")
    response = client.delete("/api/app00_neev/be/mod01/district/unexisting_id")
    assert response.status_code == 404
