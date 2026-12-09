import os
from fastapi import FastAPI, Request, Form
from dotenv import load_dotenv
from pymongo import MongoClient
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, RedirectResponse
from rubix.be.db import dbconn

load_dotenv()
app = FastAPI()
app.mongodb_client = dbconn
app.dbname = "NEEVDB_APP00"
app.database = app.mongodb_client[app.dbname]

from space.app00_portal.be.mod01.org.api import app00_mod01_org_api as app00_mod01_org_apiroutes
app.include_router(app00_mod01_org_apiroutes, tags=["orgs"], prefix="/api/mod01/org")

from space.app00_portal.be.mod01.user.api import app00_mod01_user_api as app00_mod01_user_api_apiroutes
app.include_router(app00_mod01_user_api_apiroutes, tags=["users"], prefix="/api/mod01/user")

from space.app00_portal.be.mod01.program.api import app00_neev_be_mod01_program_api as app00_neev_be_mod01_program_api_apiroutes
app.include_router(app00_neev_be_mod01_program_api_apiroutes, tags=["programs"], prefix="/api/mod01/program")

from space.app00_portal.be.mod01.district.api import app00_neev_be_mod01_district_api as app00_neev_be_mod01_district_api_apiroutes
app.include_router(app00_neev_be_mod01_district_api_apiroutes, tags=["districts"], prefix="/api/mod01/district")

@app.get("/")
async def goto_main(request: Request): 
    print("in / of app.py")
    # return RedirectResponse('/app00/fe/main/web/index.htm')
    #return RedirectResponse('/fe/app/00/main/web/index.htm')
    return FileResponse('space/app00_portal/fe/main/web/index.html')
    

