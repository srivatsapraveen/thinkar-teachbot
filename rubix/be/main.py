import os, json, base64
from fastapi import FastAPI, Request, Form
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, RedirectResponse
from dotenv import load_dotenv
from rubix.be.db import dbconn
from starlette.middleware.sessions import SessionMiddleware
from starlette.responses import RedirectResponse
from starlette.staticfiles import StaticFiles
from rubix.be.login.api import do_login 
from starlette.datastructures import URL


load_dotenv()
x_app = FastAPI()
x_app.mode = 'portal'

x_app.mongodb_client = dbconn
x_app.dbname = "DB_NAME00"
x_app.database = x_app.mongodb_client[x_app.dbname]

x_app.mount("/fe/rubix", StaticFiles(directory="rubix/fe"))

x_app.add_middleware(SessionMiddleware, secret_key=os.getenv("SECRET_KEY"))

from rubix.be.login.api import rubix_login_api as rubix_login_api_apiroutes
x_app.include_router(rubix_login_api_apiroutes, tags=["login"], prefix="/be/rubix/login")

def parse_base_url(url: URL) -> str:
    _url = str(url.replace(path="").replace(query=""))
    if 'localhost' in _url:
        return _url
    else:
        return _url.replace('http://','https://')
    
@x_app.get("/baseurl")
async def get_baseurl(request: Request):
    base_url = parse_base_url(request.url)
    #base_url = str(request.url.replace(path="").replace(query=""))
    return base_url


@x_app.get("/logout")
async def logout(request: Request):
    # Remove user info from session
    request.session.pop("user", None)

    # Optionally redirect to home or login page
    return RedirectResponse(url="/")
    
@x_app.get("/sw/web")
async def service_worker():
    headers = {"Service-Worker-Allowed": "/"}
    return FileResponse("rubix/fe/lib/pwa/web/service-worker.js", headers=headers)

@x_app.get("/sw/mob")
async def service_worker():
    headers = {"Service-Worker-Allowed": "/"}
    return FileResponse("rubix/fe/lib/pwa/mob/service-worker.js", headers=headers)

def isMobileDevice(request): 
  result = False 
  #devices = ["Android", "webOS", "iPhone", "iPad", "iPod", "BlackBerry", "IEMobile", "Opera Mini"]
  devices = ["Android", "iPhone", "iPad"] 
  if any (device in request.headers['user-agent'] for device in devices): result = True 
  return result
    
@x_app.get("/")
async def home(request: Request):    
    print (request.headers['user-agent'])
    if (isMobileDevice(request)):
        return FileResponse('rubix/fe/main/mob/index.html')
        #return RedirectResponse('/fe/rubix/main/mob/index.html')
        #return RedirectResponse('/fe/site/mob/index.html')
    else:
        return FileResponse('rubix/fe/main/web/index.html')
        #return RedirectResponse('/fe/rubix/main/web/index.html')
        #return RedirectResponse('/fe/site/web/index.html')

@x_app.get("/web")
async def neev_web(request: Request):    
    return FileResponse('rubix/fe/main/web/index.html')
    #return RedirectResponse('/fe/rubix/main/web/index.html')
 
@x_app.get("/mob")
async def neev_mob(request: Request):
    return FileResponse('rubix/fe/main/mob/index.html')
    #return RedirectResponse('/fe/rubix/main/mob/index.html')
    
@x_app.get("/tab")
async def neev_tab(request: Request):
    return FileResponse('rubix/fe/main/tab/index.html')
    #return RedirectResponse('/fe/rubix/main/tab/index_tab.html')

@x_app.get("/circles/{code}")
async def circle_web(request: Request):
    return FileResponse('rubix/fe/main/web/index.html')
    #return RedirectResponse('/fe/rubix/main/tab/index_tab.html')


def mount_space():
    print ('Mounting app00_neev!')
    from space.app00_neev.be.main.app import app as app00_neev
    x_app.mount("/be/neev/", app00_neev)
    x_app.mount("/fe/neev/", StaticFiles(directory="space/app00_neev/fe/"))


def mount_apps():

    if (0==4 and os.path.exists('store/app24004_teachbot/be/main/app.py')):
        print ('Mounting app24004_teachbot!')
        from store.app24004_teachbot.be.main.app import app as app24004
        x_app.mount("/be/app/24004", app24004)
        x_app.mount("/fe/app/24004/", StaticFiles(directory="store/app24004_teachbot/fe/"))
          
mount_space()
mount_apps()

@x_app.get("/auth/google/callback")
async def auth_google(request: Request):
    try:
        print ('callback URL >>>>> ',request.url)
        
        token = await oauth.google.authorize_access_token(request)
        user_info = await oauth.google.get("https://www.googleapis.com/oauth2/v3/userinfo", token=token)
        user = user_info.json()
        print(user)

        token_data = {
            "status": "OK",
            "provider": 'google',
            "emailid": user["email"],
            "username": user["name"]
        }
        
    except Exception as e:
        token_data = {
            "status": "ERR",
            "message": str(e)
        }
    except OAuthError as e:
        token_data = {
            "status": "ERR",
            "message": "SSO Error: " + str(e)
        }

    encoded = base64.urlsafe_b64encode(json.dumps(token_data).encode()).decode()
    return RedirectResponse(f"/#token={encoded}")    
    #return do_login(request, email, name, 'SSO')

@x_app.get("/auth/outlook/callback")
async def auth_microsoft(request: Request):

    try:
        token = await oauth.microsoft.authorize_access_token(request)
        #user_info = await oauth.microsoft.get("me", token=token)
        #user = user_info.json()

        token_data = {
            "status": "OK",
            "provider": 'microsoft',
            "emailid": token['userinfo']['email'],
            "username": token['userinfo']['name']
        }
    except Exception as e:
        token_data = {
            "status": "ERR",
            "message": str(e)
        }
    except OAuthError as e:
        token_data = {
            "status": "ERR",
            "message": "SSO Error: " + str(e)
        }

    encoded = base64.urlsafe_b64encode(json.dumps(token_data).encode()).decode()
    
    return RedirectResponse(f"/#token={encoded}")    

@x_app.get("/auth/sso/callback")
async def sso_callback(request: Request):
    provider = request.query_params.get('provider')
    req_path = request.query_params.get('path', '/')

    try:
        token = await oauth.create_client(provider).authorize_access_token(request)
        user_info = await oauth.create_client(provider).parse_id_token(request, token)

        #Don't return the email ID, return the _id from the user_accounts.

        token_data = {
            "status": "OK",
            "provider": provider,
            "userid": user_info.get("email"),
            "username": user_info.get("name")
        }
        
    except Exception as e:
        token_data = {
            "status": "ERR",
            "provider": provider,
            "msg": "Invalid Credentials: " + str(e)
        }

    encoded = base64.urlsafe_b64encode(json.dumps(token_data).encode()).decode()
    return RedirectResponse(f"{req_path}#token={encoded}")    
    
