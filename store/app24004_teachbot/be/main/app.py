import os, base64, csv, io
from fastapi import FastAPI, Request, Form, Query, Body, Response, File, UploadFile, HTTPException
from fastapi.responses import PlainTextResponse, FileResponse, RedirectResponse, JSONResponse
from datetime import datetime, timedelta, date , time                 
from fastapi.encoders import jsonable_encoder
from typing import Optional
from dotenv import load_dotenv
from pymongo import MongoClient
from fastapi.staticfiles import StaticFiles
from rubix.be.db import dbconn
from azure.storage.blob import BlobServiceClient, ContentSettings, generate_blob_sas, BlobSasPermissions
from rubix.be.db import rubix_collecton
import httpx, uuid, json

# Define IST timezone (UTC+5:30)
# IST = timezone(timedelta(hours=5, minutes=30))
def ist_now():
    return (datetime.utcnow() + timedelta(hours=5, minutes=30)).strftime("%Y-%m-%dT%H:%M:%S.%f")

load_dotenv()
app = FastAPI()
app.mongodb_client = dbconn
#app.dbname = os.getenv("DB_NAME00")
app.dbname = "DB_NAME04"
app.database = app.mongodb_client[app.dbname]

account_name=os.getenv("account_name")
account_key=os.getenv("account_key")
AZURE_STORAGE_CONNECTION_STRING ="DefaultEndpointsProtocol=https;AccountName="+account_name+";AccountKey="+account_key
CONTAINER_NAME = "videos"
IMG_CONTAINER_NAME = "images"

# blob_service_client =BlobServiceClient.from_connection_string(AZURE_STORAGE_CONNECTION_STRING)

from store.app24004_teachbot.be.mod00.diagnostic.api import app24004_teachbot_be_mod00_diagnostic_api as app24004_teachbot_be_mod00_diagnostic_apiroutes
app.include_router(app24004_teachbot_be_mod00_diagnostic_apiroutes, tags=["diagnostics"], prefix="/api/mod00/diagnostic")

from store.app24004_teachbot.be.mod00.hub.api import app24004_teachbot_be_mod00_hub_api as app24004_teachbot_be_mod00_hub_apiroutes
app.include_router(app24004_teachbot_be_mod00_hub_apiroutes, tags=["hubs"], prefix="/api/mod00/hub")

from store.app24004_teachbot.be.mod00.user.api import app24004_mod00_app_user_api as app24004_mod00_app_user_apiroutes
app.include_router(app24004_mod00_app_user_apiroutes, tags=["users"], prefix="/api/mod00/user")

from store.app24004_teachbot.be.mod00.circle.api import app24004_teachbot_be_mod00_circle_api as app24004_teachbot_be_mod00_circle_apiroutes
app.include_router(app24004_teachbot_be_mod00_circle_apiroutes, tags=["circles"], prefix="/api/mod00/circle")

from store.app24004_teachbot.be.mod00.library.api import app24004_teachbot_be_mod00_library_api as app24004_teachbot_be_mod00_library_apiroutes
app.include_router(app24004_teachbot_be_mod00_library_apiroutes, tags=["librarys"], prefix="/api/mod00/library")

from store.app24004_teachbot.be.mod01.grade.api import app24004_teachbot_be_mod01_grade_api as app24004_teachbot_be_mod01_grade_apiroutes
app.include_router(app24004_teachbot_be_mod01_grade_apiroutes, tags=["grades"], prefix="/api/mod01/grade")

from store.app24004_teachbot.be.mod01.subject.api import app24004_teachbot_be_mod01_subject_api as app24004_teachbot_be_mod01_subject_apiroutes
app.include_router(app24004_teachbot_be_mod01_subject_apiroutes, tags=["subjects"], prefix="/api/mod01/subject")

from store.app24004_teachbot.be.mod01.book.api import app24004_teachbot_be_mod01_book_api as app24004_teachbot_be_mod01_book_apiroutes
app.include_router(app24004_teachbot_be_mod01_book_apiroutes, tags=["books"], prefix="/api/mod01/book")

from store.app24004_teachbot.be.mod01.chapter.api import app24004_teachbot_be_mod01_chapter_api as app24004_teachbot_be_mod01_chapter_apiroutes
app.include_router(app24004_teachbot_be_mod01_chapter_apiroutes, tags=["chapters"], prefix="/api/mod01/chapter")

from store.app24004_teachbot.be.mod02.section.api import app24004_teachbot_be_mod02_section_api as app24004_teachbot_be_mod02_section_apiroutes
app.include_router(app24004_teachbot_be_mod02_section_apiroutes, tags=["sections"], prefix="/api/mod02/section")    

from store.app24004_teachbot.be.mod02.student.api import app24004_teachbot_be_mod02_student_api as app24004_teachbot_be_mod02_student_apiroutes
app.include_router(app24004_teachbot_be_mod02_student_apiroutes, tags=["students"], prefix="/api/mod02/student")    

from store.app24004_teachbot.be.mod02.school.api import app24004_teachbot_be_mod02_school_api as app24004_teachbot_be_mod02_school_apiroutes
app.include_router(app24004_teachbot_be_mod02_school_apiroutes, tags=["schools"], prefix="/api/mod02/school")

from store.app24004_teachbot.be.mod02.teacher.api import app24004_teachbot_be_mod02_teacher_api as app24004_teachbot_be_mod02_teacher_apiroutes
app.include_router(app24004_teachbot_be_mod02_teacher_apiroutes, tags=["teachers"], prefix="/api/mod02/teacher")

from store.app24004_teachbot.be.mod03.convs.api import app24004_teachbot_be_mod03_convs_api as app24004_teachbot_be_mod03_convs_apiroutes
app.include_router(app24004_teachbot_be_mod03_convs_apiroutes, tags=["convs"], prefix="/api/mod03/convs")

from store.app24004_teachbot.be.mod04.convs.api import app24004_teachbot_be_mod04_convs_api as app24004_teachbot_be_mod04_teachbot_apiroutes
app.include_router(app24004_teachbot_be_mod04_teachbot_apiroutes, tags=["convs"], prefix="/api/mod04/convs")

@app.get("/web")
async def goto_main(request: Request): 
    return RedirectResponse('/fe/app/24004/main/web/index.htm')

    
@app.post("/upload/")
def upload_video(file: UploadFile):
    print('file...',file)
    print ('TRYING TO UPLOAD VIDEO1....')
    try:
        blob_service_client = BlobServiceClient.from_connection_string(AZURE_STORAGE_CONNECTION_STRING)
        # Determine file extension and MIME type
        print('filenames ',file.filename)
        #file_extension = file.filename.split('.')[1].lower()       
        file_extension = os.path.splitext(file.filename)[1][1:].lower()

        # mime_type = mimetypes.guess_type(file.filename)[0]
        print('exts',file_extension)
        
        if file_extension in ['mp4', 'avi', 'mov', 'wmv']:
            container_n = CONTAINER_NAME
            content_type = 'video/mp4'
        elif file_extension in ['jpg', 'jpeg', 'png', 'gif']:
            container_n = IMG_CONTAINER_NAME
            content_type = 'image/jpeg'            
        elif file_extension in ['pdf']:
            container_n = CONTAINER_NAME
            content_type = 'application/pdf'
        elif file_extension == 'md':
            container_n = CONTAINER_NAME
            content_type = 'text/markdown'
        else:
            return {"error": "Unsupported file type"}
          
        blob_client = blob_service_client.get_blob_client(container=container_n, blob=file.filename)

        # Upload the video file to Azure Blob Storage
        blob_client.upload_blob(file.file, content_settings=ContentSettings(content_type=content_type), overwrite=True)

        #return {"message": f"Video '{file.filename}' uploaded successfully!"}
        blob_url = blob_client.url
        return {'success':'Y',"message": f"File '{file.filename}' uploaded successfully!", 'blob_url':blob_url}

    except Exception as e:
        print('error',e)
        return {"error": str(e)}
        
@app.get("/check-url")
async def check_url(request: Request, url: str):
    try:
        async with httpx.AsyncClient() as client:
            response = await client.head(url, timeout=10)
            return JSONResponse(content={"ok": response.status_code == 200})
    except httpx.RequestError as e:
        raise HTTPException(status_code=500, detail=f"Request failed: {str(e)}")

@app.get("/list_blobs")
def list_blobs(prefix: str = ""):
    blob_service_client = BlobServiceClient.from_connection_string(AZURE_STORAGE_CONNECTION_STRING)
    container_name = 'videos'
    container_client = blob_service_client.get_container_client(container_name)
    blob_list = container_client.list_blobs(name_starts_with=prefix)
    return {"blobs": [blob.name for blob in blob_list]}


@app.get("/get_video_url/{f_name}/{video_name}")
async def get_video_url(f_name:str,video_name: str):
    print('f_name..',f_name)
    print('video_name..',video_name)
    container_name = 'videos'
    blob_name = f_name+'/'+video_name

    sas_token = generate_blob_sas(
        account_name=account_name,
        container_name=container_name,
        blob_name=blob_name,
        account_key=account_key,
        permission=BlobSasPermissions(read=True),
        expiry=datetime.utcnow() + timedelta(hours=1)  # Token valid for 1 hour
    )
    

    blob_url_with_sas = f"https://{account_name}.blob.core.windows.net/{container_name}/{blob_name}?{sas_token}"
    print(blob_url_with_sas)
    
    return {"video_url": blob_url_with_sas}

        
@app.get("/fetch_md_proxy", response_class=PlainTextResponse)
async def fetch_md_proxy(url: str = Query(..., min_length=8)):
    """
    Proxy a remote markdown URL (e.g., Azure Blob SAS) and return raw text.
    Always plain text so frontend can use res.text() with marked.parse().
    """
    # Conservative timeouts; Azure is usually fast
    timeout = httpx.Timeout(12.0, connect=5.0)
    headers = {
        "User-Agent": "Mozilla/5.0 (Markdown-Proxy/1.0)",
        # Azure may return octet-stream; Accept hints we want text
        "Accept": "text/plain, text/markdown, */*",
    }

    try:
        async with httpx.AsyncClient(timeout=timeout, follow_redirects=True) as client:
            resp = await client.get(url, headers=headers)
            # Pass upstream errors through as plain text so the UI can show a message
            if resp.status_code >= 400:
                # Return only a small slice of body to avoid huge responses
                snippet = resp.text[:1000] if resp.text else ''
                return PlainTextResponse(
                    content=f"Error {resp.status_code}: {snippet}",
                    status_code=resp.status_code
                )

            # Return raw markdown text regardless of upstream content-type
            return PlainTextResponse(content=resp.text)

    except httpx.RequestError as e:
        return PlainTextResponse(content=f"Network error: {str(e)}", status_code=502)
    except Exception as e:
        return PlainTextResponse(content=f"Unexpected error: {str(e)}", status_code=500)
 

    
@app.post("/activity/log/")
async def activity_log(request: Request):
    
    try:
        #curr_ses = request.headers.get("x-curr-ses", "{}")
        #j_curr_ctx = json.loads(curr_ses)
        curr_ses_b64 = request.headers['x-curr-ses']
        curr_ses_bytes = base64.b64decode(curr_ses_b64)
        curr_ses_str = curr_ses_bytes.decode('utf-8')
        j_curr_ctx = json.loads(curr_ses_str)
        

        role = "member" if j_curr_ctx.get("app", {}).get("member") else "staff"
        member = j_curr_ctx.get("app", {}).get(role, {})

        userData = member.copy()

        print("User Data:", userData)

    except Exception as e:
        print("User session parsing error:", e)
        userData = {} 
    
    
    
    try:
        act_log = await request.json()
        print('........act_log......', act_log)

        ses_id = act_log.get("ses_id", "")
        last_act_dt = act_log.get("last_act_dt", "")

        # Normalize both datetimes to IST
        act_dt_parsed = None
        if last_act_dt:
            try:
                # act_dt_parsed = dt.fromisoformat(last_act_dt)
                # if act_dt_parsed.tzinfo is not None:
                    # act_dt_parsed = act_dt_parsed.astimezone(IST)
                # else:
                    # act_dt_parsed = act_dt_parsed.replace(tzinfo=IST)
                act_dt_parsed = datetime.fromisoformat(last_act_dt.replace("Z", ""))
            except ValueError:
                act_dt_parsed = None

        # current_dt = dt.now(IST)
        current_dt = datetime.utcnow() + timedelta(hours=5, minutes=30)

        sessions_coll = rubix_collecton(request.app.database, "act_log")

        # Condition: ses_id empty OR expired (>60 min)
        if ses_id == "" or act_dt_parsed is None or (current_dt - act_dt_parsed > timedelta(minutes=60)):
            session_doc = {
                # "created_at": dt.datetime.utcnow() + dt.timedelta(hours=5, minutes=30),
                "created_at": ist_now(),
                "ses_params": userData,
                "activities": [
                    {
                        "act_id": str(uuid.uuid4()),
                        "act_type": act_log["act_type"],
                        "act_dtl": act_log["act_dtl"], 
                        "act_dt": ist_now()
                        # "act_dt": dt.datetime.utcnow() + dt.timedelta(hours=5, minutes=30)   # save IST time
                    }
                ]
            }

            created_session = sessions_coll.create(session_doc)

            return {
                "id": str(created_session["_id"]),              # _id is already in the dict
                "act_dt": created_session["activities"][0]["act_dt"]
            }

        else:
            activity_entry = {
                "act_id": str(uuid.uuid4()),
                "act_type": act_log["act_type"],
                "act_dtl": act_log["act_dtl"], 
                "act_dt": ist_now()
                # "act_dt": dt.datetime.utcnow() + dt.timedelta(hours=5, minutes=30)  # save IST time
            }

            sessions_coll.update_one(
                {"_id": ses_id},  # use _id as ses_id
                {"$push": {"activities": jsonable_encoder(activity_entry)}}
            )

            # updated_session = sessions_coll.find_item({"_id": ObjectId(ses_id)})
            return {
                # "id": ses_id,
                "id": ses_id,
                "act_dt": activity_entry["act_dt"] 
            }
    # except:
        # print("An error happened!")
    except Exception as e:
        print("An error happened!", e)
        raise


@app.get("/list_sessions/")
def list_sessions(request: Request):
    qry = {}
    
    xc_sessions = rubix_collecton(request.app.database, "act_log")
    sessions = xc_sessions.find_list(qry)
    return {"sessions":sessions}
    

@app.get("/smry_act/")
def smry_act(request: Request, circle_id: str = "", district_id: str = "", hub_id: str = "", org_id: str = "", user_id: str = "", org_partner_id: str = ""):
    col_sessions = request.app.database["act_log"]

    session_match = {}
    if org_partner_id:
        session_match["$or"] = [
            {"ses_params.org_partner_id": org_partner_id},
            {"ses_params.org_id": org_partner_id}
        ]
    if circle_id:
        session_match["ses_params.circle_id"] = circle_id
    if district_id:
        session_match["ses_params.district_id"] = district_id
    if hub_id:
        session_match["ses_params.hub_id"] = hub_id
    if org_id:
        session_match["ses_params.org_id"] = org_id
    if user_id:
        session_match["ses_params.user_id"] = user_id

    # Total summary - no date filter needed
    total_pipeline = [
        {"$match": session_match},
        {"$unwind": "$activities"},
        {
            "$group": {
                "_id": "$activities.act_type",
                "activity_count": {"$sum": 1}
            }
        },
        {"$sort": {"activity_count": -1}}
    ]
    total_summary = list(col_sessions.aggregate(total_pipeline))
    total_count = sum(item["activity_count"] for item in total_summary)

    # Calculate date range as strings for comparison
    no_of_days = 15
    curr_date = (datetime.utcnow() + timedelta(hours=5, minutes=30)).date()
    endt = curr_date + timedelta(days=1)
    stdt = curr_date - timedelta(days=no_of_days - 1)

    stdt_str = stdt.strftime("%Y-%m-%d")
    endt_str = endt.strftime("%Y-%m-%d")

    # Recent summary - string comparison on activities.act_dt
    recent_pipeline = [
        {"$match": session_match},
        {"$unwind": "$activities"},
        {
            "$match": {
                "activities.act_dt": {"$gte": stdt_str, "$lt": endt_str}
            }
        },
        {
            "$group": {
                "_id": "$activities.act_type",
                "activity_count": {"$sum": 1}
            }
        },
        {"$sort": {"activity_count": -1}}
    ]
    recent_summary = list(col_sessions.aggregate(recent_pipeline))
    recent_count = sum(item["activity_count"] for item in recent_summary)

    return {
        "total_count": total_count,
        "total_summary": total_summary,
        "recent_count": recent_count,
        "recent_summary": recent_summary
    }


@app.get("/activities/logs/", response_description="Sessions with activities")
def get_sessions_with_activities(
    request: Request,
    circle: str = '',
    district: str = '',
    hub: str = '',
    org: str = '',
    school: str = '',
    user_id: str = '',
    start_date: str = '',
    end_date: str = '',
    limit: int = 50,
    skip: int = 0
):
    col = request.app.database["act_log"]
    match_filter = {}

    if circle:
        match_filter["ses_params.circle_id"] = circle
    if district:
        match_filter["ses_params.district_id"] = district
    if hub:
        match_filter["ses_params.hub_id"] = hub
    if org:
        match_filter["$or"] = [
            {"ses_params.org_partner_id": org},
            {"ses_params.org_id": org}
        ]
    if school:
        match_filter["ses_params.org_id"] = school
    if user_id:
        match_filter["ses_params.user_id"] = user_id

    # Date filter: compare as strings since format is always "YYYY-MM-DDTHH:MM:SS..."
    # String comparison works correctly for ISO format dates
    if start_date or end_date:
        try:
            if start_date:
                match_filter["created_at"] = match_filter.get("created_at", {})
                match_filter["created_at"]["$gte"] = start_date  # e.g. "2024-03-15"
            if end_date:
                match_filter["created_at"] = match_filter.get("created_at", {})
                match_filter["created_at"]["$lt"] = end_date + "T23:59:59"
        except Exception:
            pass

    pipeline = []
    if match_filter:
        pipeline.append({"$match": match_filter})

    pipeline.extend([
        {"$unwind": "$activities"},
        {
            "$sort": {
                "_id": 1,
                "activities.act_dt": -1
            }
        },
        {
            "$group": {
                "_id": "$_id",
                "session_created_at": {"$first": "$created_at"},
                "user_name": {
                    "$first": {
                        "$ifNull": ["$ses_params.display_name", "Unknown"]
                    }
                },
                "last_activity_datetime": {"$first": "$activities.act_dt"},
                "activities": {
                    "$push": {
                        "activity_type": "$activities.act_type",
                        "activity_detail": "$activities.act_dtl",
                        "activity_datetime": "$activities.act_dt"
                    }
                }
            }
        },
        {
            "$sort": {
                "session_created_at": -1
            }
        },
        {"$skip": skip},
        {"$limit": limit},
        {
            "$project": {
                "_id": 0,
                "session_id": "$_id",
                "session_created_at": 1,
                "last_activity_datetime": 1,
                "user_name": 1,
                "activities": 1
            }
        }
    ])

    sessions = list(col.aggregate(pipeline))
    return {
        "returned_count": len(sessions),
        "sessions": sessions
    }
    
@app.get("/conversations/logs/", response_description="Conversation Logs")
def get_conversation_logs(
    request: Request,
    circle: str = '',
    district: str = '',
    hub: str = '',
    org: str = '',
    school: str = '',
    user_id: str = '',
    start_date: str = '',
    end_date: str = '',
    limit: int = 50,
    skip: int = 0
):
    col = request.app.database["conv_log"]
    match_filter = {}

    if circle:
        match_filter["circle_id"] = circle
    if district:
        match_filter["district_id"] = district
    if hub:
        match_filter["hub_id"] = hub
    if org:
        match_filter["$or"] = [
            {"part_id": org},
            {"org_id": org}
        ]
    if school:
        match_filter["org_id"] = school
    if user_id:
        match_filter["user_id"] = user_id

    # Date filter as string comparison - works because ts is ISO format "YYYY-MM-DDTHH:MM:SS..."
    if start_date or end_date:
        try:
            if start_date:
                match_filter["ts"] = match_filter.get("ts", {})
                match_filter["ts"]["$gte"] = start_date
            if end_date:
                match_filter["ts"] = match_filter.get("ts", {})
                match_filter["ts"]["$lt"] = end_date + "T23:59:59"
        except Exception:
            pass

    pipeline = []
    if match_filter:
        pipeline.append({"$match": match_filter})

    pipeline.extend([
        {"$unwind": "$convs"},
        {
            "$sort": {
                "_id": 1,
                "convs.ts": -1
            }
        },
        {
            "$group": {
                "_id": "$_id",
                "session_ts": {"$first": "$ts"},
                "user_name": {"$first": "$user_name"},
                "grade_name": {"$first": "$grade_name"},
                "subject_name": {"$first": "$subject_name"},
                "chapter_name": {"$first": "$chapter_name"},
                "last_conv_ts": {"$first": "$convs.ts"},
                "conversations": {
                    "$push": {
                        "mode": "$convs.mode",
                        "question": "$convs.q",
                        "answer": "$convs.a",
                        "datetime": "$convs.ts"
                    }
                }
            }
        },
        {
            "$sort": {"session_ts": -1}
        },
        {"$skip": skip},
        {"$limit": limit},
        {
            "$project": {
                "_id": 0,
                "session_id": "$_id",
                "session_ts": 1,
                "last_conv_ts": 1,
                "user_name": 1,
                "grade_name": 1,
                "subject_name": 1,
                "chapter_name": 1,
                "conversations": 1
            }
        }
    ])

    convs = list(col.aggregate(pipeline))
    return {
        "returned_count": len(convs),
        "conversations": convs
    }
    
@app.get("/smry_conv/")
def smry_conv(
    request: Request,
    circle_id: str = "",
    district_id: str = "",
    hub_id: str = "",
    org_id: str = "",
    user_id: str = "",
    org_partner_id: str = ""
):
    col = request.app.database["conv_log"]

    match_filter = {}
    if org_partner_id:
        match_filter["$or"] = [
            {"part_id": org_partner_id},
            {"org_id": org_partner_id}
        ]
    if circle_id:
        match_filter["circle_id"] = circle_id
    if district_id:
        match_filter["district_id"] = district_id
    if hub_id:
        match_filter["hub_id"] = hub_id
    if org_id:
        match_filter["org_id"] = org_id
    if user_id:
        match_filter["user_id"] = user_id

    # Total summary - no date filter needed
    total_pipeline = [
        {"$match": match_filter},
        {"$unwind": "$convs"},
        {
            "$group": {
                "_id": "$convs.mode",
                "count": {"$sum": 1}
            }
        },
        {"$sort": {"count": -1}}
    ]
    total_summary = list(col.aggregate(total_pipeline))
    total_count = sum(item["count"] for item in total_summary)

    # Calculate date range as strings for comparison
    no_of_days = 15
    curr_date = (datetime.utcnow() + timedelta(hours=5, minutes=30)).date()
    endt = curr_date + timedelta(days=1)
    stdt = curr_date - timedelta(days=no_of_days - 1)

    stdt_str = stdt.strftime("%Y-%m-%d")
    endt_str = endt.strftime("%Y-%m-%d")

    # Recent summary - string comparison on convs.ts
    recent_match = {**match_filter, "convs.ts": {"$gte": stdt_str, "$lt": endt_str}}

    recent_pipeline = [
        {"$match": match_filter},
        {"$unwind": "$convs"},
        {
            "$match": {
                "convs.ts": {"$gte": stdt_str, "$lt": endt_str}
            }
        },
        {
            "$group": {
                "_id": "$convs.mode",
                "count": {"$sum": 1}
            }
        },
        {"$sort": {"count": -1}}
    ]
    recent_summary = list(col.aggregate(recent_pipeline))
    recent_count = sum(item["count"] for item in recent_summary)

    return {
        "total_count": total_count,
        "total_summary": total_summary,
        "recent_count": recent_count,
        "recent_summary": recent_summary
    }
    
    
@app.get("/export/")
def export_data(request: Request,org_id: Optional[str] = None,file_type : Optional[str] = None,
    coll_name: Optional[str] = None,cat_id: Optional[str] = None,
    from_date: Optional[date] = None,dur: Optional[int] = None):

    records = {}
    print ('Collection : ',coll_name)
    if (coll_name == 'users'):
        collection = request.app.database["app04_users"]
        qry = {'org_id':org_id}
        records = list(collection.find(qry))

    # if (coll_name == 'catalogs'):
        # collection = request.app.database["libraries"]
        # qry = {'partner_id':org_id}
        # records = list(collection.find(qry))        
    if coll_name == 'catalogs':
        collection = request.app.database["books"]
        chapters_col = request.app.database["chapters"]
        qry = {'org_id': org_id}
        
        if cat_id:
            qry['catalog_id'] = cat_id

        records = list(collection.find(qry))
        for book in records:
            book_id = book.get('_id')
            chapters = list(chapters_col.find({'book_id': book_id}))
            book['chapters'] = chapters

    # if (coll_name == 'activity_log'):
        # collection = request.app.database["act_log"]
        # qry = {'ses_params.org_partner_id':org_id}
        # end   = datetime(from_date.year, from_date.month, from_date.day) + timedelta(days=1)
        # start = end - timedelta(days=dur)
        # qry["created_at"] = {"$gte": start, "$lt": end}
        # records = list(collection.find(qry))

    # if (coll_name == 'engagement_log'):
        # collection = request.app.database["conv_log"]
        # qry = {'part_id':org_id}
        # end   = datetime(from_date.year, from_date.month, from_date.day) + timedelta(days=1)
        # start = end - timedelta(days=dur)
        # qry["ts"] = {"$gte": start, "$lt": end}
        # records = list(collection.find(qry))
                
    if coll_name == 'activity_log':
        collection = request.app.database["act_log"]
        print ('org_id : ',org_id)
        
        # 1. Normalize Python datetimes to exact midnight (00:00:00)
        #start_date = datetime.combine(from_date - timedelta(days=dur), time.min)
        #end_date = datetime.combine(from_date + timedelta(days=1), time.min)

        start_date = from_date - timedelta(days=dur)
        end_date = from_date  # The last day of your range

        # 2. If 'created_at' is stored as an ISO string in DB, convert to string format "YYYY-MM-DD"
        # and slice/compare them directly.
        #start_str = start_date.strftime("%Y-%m-%d")
        #end_str = end_date.strftime("%Y-%m-%d")
        start_str = f"{start_date.strftime('%Y-%m-%d')}T00:00:00"
        end_str = f"{end_date.strftime('%Y-%m-%d')}T23:59:59"

        records = list(collection.aggregate([
            {
                "$match": {
                    "$or": [
                        {"ses_params.org_id": org_id},
                        {"ses_params.org_partner_id": org_id}
                    ],
                    "created_at": {
                        "$gte": start_str,
                        "$lt": end_str
                    }
                }
            }
        ]))

        '''
        records = list(collection.aggregate([
            {
                "$match": {
                    "ses_params.org_id": org_id,
                    # This matches string prefixes, effectively ignoring time
                    "created_at": {"$gte": start_str, "$lt": end_str}
                }
            }
        ]))
        '''

        print ('act log count : ',len(records))
        
        '''
        end   = datetime(from_date.year, from_date.month, from_date.day) + timedelta(days=1)
        start = datetime(from_date.year, from_date.month, from_date.day) - timedelta(days=dur)
        records = list(collection.aggregate([
            {"$match": {"ses_params.org_partner_id": org_id}},
            {"$addFields": {"created_at_date": {"$toDate": "$created_at"}}},
            {"$match": {"created_at_date": {"$gte": start, "$lt": end}}}
        ]))
        '''
        
    if coll_name == 'engagement_log':
        collection = request.app.database["conv_log"]


        '''
        end   = datetime(from_date.year, from_date.month, from_date.day) + timedelta(days=1)
        start = datetime(from_date.year, from_date.month, from_date.day) - timedelta(days=dur)
        records = list(collection.aggregate([
            {"$match": {"org_id": org_id}},
            {"$addFields": {"ts_date": {"$toDate": "$ts"}}},
            {"$match": {"ts_date": {"$gte": start, "$lt": end}}}
        ]))
        '''
        # 1. Calculate the start and end calendar dates
        start_date = from_date - timedelta(days=dur)
        end_date = from_date  # The last day of your range

        # 2. Pad strings using a SPACE separator to match the "ts" database field format
        # Database format uses "YYYY-MM-DD HH:MM:SS"
        start_str = f"{start_date.strftime('%Y-%m-%d')} 00:00:00.000000"
        end_str = f"{end_date.strftime('%Y-%m-%d')} 23:59:59.999999"

        print(f"Querying conv_log across {dur} days: {start_str} to {end_str}")

        # 3. Match natively using the index on 'org_id' and 'ts'
        records = list(collection.aggregate([
            {
                "$match": {
                    "$or": [
                        {"org_id": org_id},
                        {"part_id": org_id}
                    ],
                    # Because both query strings match the structure of the database "ts" strings,
                    # Cosmos DB executes this range match instantly.
                    "ts": {
                        "$gte": start_str,
                        "$lte": end_str
                    }
                }
            }
        ]))
       
        '''
        records = list(collection.aggregate([
            {
                "$match": {
                    "org_id": org_id,
                    # Because both query strings match the structure of the database "ts" strings, 
                    # Cosmos DB executes this range match instantly.
                    "ts": {"$gte": start_str, "$lte": end_str}
                }
            }
        ]))
        '''
        print('conv log count : ', len(records))


    # if (file_type == 'csv'):
        # output = io.StringIO()
        # writer = None
        # for doc in records:
            # doc.pop("_id", None)
            # if writer is None:
                # writer = csv.DictWriter(output, fieldnames=list(doc.keys()), extrasaction="ignore")
                # writer.writeheader()
            # writer.writerow(doc)

        # return Response(
            # content=output.getvalue(),
            # media_type="text/csv",
            # headers={"Content-Disposition": "attachment; filename=export.csv"}
        # )
    
        
    if file_type == 'csv':
        output = io.StringIO()
        writer = None

        for doc in records:
            doc.pop("_id", None)
            doc.pop("created_at_date", None)  # remove temp pipeline field
            doc.pop("ts_date", None)          # remove temp pipeline field

            # ── activity_log ──────────────────────────────────────────────
            activities = doc.pop("activities", None)
            if activities:
                base = {
                    "created_at":       doc.get("created_at", ""),
                    "org_id":           doc.get("ses_params", {}).get("org_id", ""),
                    "org_name":         doc.get("ses_params", {}).get("org_name", ""),
                    "user_id":          doc.get("ses_params", {}).get("user_id", ""),
                    "display_name":     doc.get("ses_params", {}).get("display_name", ""),
                    "role_name":        doc.get("ses_params", {}).get("role_name", ""),
                    "circle_name":      doc.get("ses_params", {}).get("circle_name", ""),
                    "district_name":    doc.get("ses_params", {}).get("district_name", ""),
                    "hub_name":         doc.get("ses_params", {}).get("hub_name", ""),
                    "org_partner_name": doc.get("ses_params", {}).get("org_partner_name", ""),
                }
                for act in activities:
                    flat_row = {**base, **{
                        "act_type": act.get("act_type", ""),
                        "act_dtl":  act.get("act_dtl", ""),
                        "act_dt":   act.get("act_dt", ""),
                    }}
                    if writer is None:
                        writer = csv.DictWriter(output, fieldnames=list(flat_row.keys()), extrasaction="ignore")
                        writer.writeheader()
                    writer.writerow(flat_row)

            # ── engagement_log ────────────────────────────────────────────
            convs = doc.pop("convs", None)
            if convs:
                base = {
                    "ts":            doc.get("ts", ""),
                    "org_id":        doc.get("org_id", ""),
                    "org_name":      doc.get("org_name", ""),
                    "user_id":       doc.get("user_id", ""),
                    "user_name":     doc.get("user_name", ""),
                    "role_name":     doc.get("role_name", ""),
                    "circle_name":   doc.get("circle_name", ""),
                    "district_name": doc.get("district_name", ""),
                    "hub_name":      doc.get("hub_name", ""),
                    "part_name":     doc.get("part_name", ""),
                    "grade_name":    doc.get("grade_name", ""),
                    "subject_name":  doc.get("subject_name", ""),
                    "chapter_name":  doc.get("chapter_name", ""),
                }
                for conv in convs:
                    flat_row = {**base, **{
                        "mode":     conv.get("mode", ""),
                        "language": conv.get("l", ""),
                        "question": conv.get("q", ""),
                        "answer":   conv.get("a", ""),
                        "score":    conv.get("s", ""),
                        "conv_ts":  conv.get("ts", ""),
                    }}
                    
                    if output.tell() == 0:
                        # Manual UTF-8 BOM injection for text streams
                        output.write('\ufeff')
    
                    if writer is None:
                        writer = csv.DictWriter(output, fieldnames=list(flat_row.keys()), extrasaction="ignore")
                        writer.writeheader()
                    writer.writerow(flat_row)

            # ── users / catalogs — no array, write as-is ──────────────────
            if not activities and not convs:
                if writer is None:
                    writer = csv.DictWriter(output, fieldnames=list(doc.keys()), extrasaction="ignore")
                    writer.writeheader()
                writer.writerow(doc)

        return Response(
            content=output.getvalue(),
            media_type="text/csv",
            headers={"Content-Disposition": "attachment; filename=export.csv"}
        )

    if (file_type == 'json'):
        # Remove _id from each record
        for doc in records:
            doc.pop("_id", None)

        return Response(
            # content=json.dumps(records, indent=2),  # Pretty-print with indentation
            content=json.dumps(jsonable_encoder(records), indent=2),  # Pretty-print with indentation
            media_type="application/json",
            headers={"Content-Disposition": "attachment; filename=export.json"}
        )        