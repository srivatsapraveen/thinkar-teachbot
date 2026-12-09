from dotenv import load_dotenv
load_dotenv()


import os, json, base64
from fastapi import FastAPI, Request, Form
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, RedirectResponse
from rubix.be.sso.api import sso_request,sso_callback
from starlette.middleware.sessions import SessionMiddleware
from starlette.responses import RedirectResponse
from starlette.staticfiles import StaticFiles
#from authlib.integrations.starlette_client import OAuth
#from space.app00_portal.be.login.api import do_login 
from starlette.datastructures import URL
import asyncio

x_app = FastAPI()
#x_app.mode = 'portal'

#x_app.mongodb_client = dbconn
#x_app.dbname = "DB_NAME00"
#x_app.database = x_app.mongodb_client[x_app.dbname]

x_app.mount("/fe/rubix/lib", StaticFiles(directory="rubix/fe/lib"))

from space.app00_portal.be.login.api import app00_login_api as app00_login_api_apiroutes
x_app.include_router(app00_login_api_apiroutes, tags=["login"], prefix="/be/app/00/login")

############### PWA Service Web Section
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

def parse_base_url(url: URL, agent:str) -> str:
    _url = str(url.replace(path="").replace(query=""))
    _url = _url + '#' + agent
    if 'localhost' in _url:
        return _url
    else:
        return _url.replace('http://','https://')


############### PWA Service Web Section

############### SSO Service Web Section
x_app.add_middleware(SessionMiddleware, secret_key=os.getenv("SECRET_KEY"))

@x_app.get("/sso/docs/{doc_type}")
async def sso_auth(doc_type:str,request: Request):
    return FileResponse('space/app00_portal/fe/main/web/docs/' + doc_type + '.html')


@x_app.get("/auth/sso/{provider}")
async def sso_auth(provider:str,request: Request):
    print ('soooo11')
    #base_url = str(request.url.replace(path="").replace(query=""))
    base_url = str(request.base_url).rstrip("/")
    
    if not base_url.startswith("http://localhost") and \
       not base_url.startswith("http://127.0.0.1"):
        base_url = base_url.replace("http://", "https://", 1)    
    
    redirect_url = f"{base_url}/auth/sso/callback/{provider}"
    #redirect_url = f"{base_url}/auth/callback"
    return await sso_request(request, provider, base_url, redirect_url)
    
    
@x_app.get("/auth/sso/callback/{provider}")
async def web_sso_callback(provider:str,request: Request):
    print ('calling back from ', provider)
    return await sso_callback(request,provider)
    
############### SSO Service Web Section
@x_app.get("/app/{appid}/{device}")
async def get_appurl(appid: str,device: str,request: Request):
    base_url = '/fe/app/' + appid + '/main/' + device + '/index.htm' 
    #return base_url
    return RedirectResponse(base_url)

@x_app.get("/")
async def home(request: Request):    
    print("in / of main.py")
    print (request.headers['user-agent'])
    if (isMobileDevice(request)):
        print ('in if...')
        return FileResponse('space/app00_portal/fe/main/mob/index.html')
        #return RedirectResponse('/fe/app/00/main/mob/index.html')
        #return RedirectResponse('/fe/site/mob/index.html')
    else:
        print ('in else...')
        return FileResponse('space/app00_portal/fe/main/web/index.html')
        #return RedirectResponse('/fe/app/00/main/web/index.html')
        #return RedirectResponse('/fe/site/web/index.html')

@x_app.get("/neev/web")
async def neev_web(request: Request):    
    return FileResponse('space/app00_portal/fe/main/web/index.html')
    #return RedirectResponse('/fe/rubix/main/web/index.html')
 
@x_app.get("/neev/mob")
async def neev_mob(request: Request):
    return FileResponse('space/app00_portal/fe/main/mob/index.html')
    #return RedirectResponse('/fe/rubix/main/mob/index.html')
    
@x_app.get("/neev/tab")
async def neev_tab(request: Request):
    return FileResponse('space/app00_portal/fe/main/tab/main/index_tab.html')
    #return RedirectResponse('/fe/rubix/main/tab/index_tab.html')

@x_app.get("/circles/{code}")
async def circle_web(request: Request):
    return FileResponse('space/app00_portal/fe/main/web/index.html')
    #return RedirectResponse('/fe/rubix/main/tab/index_tab.html')

@x_app.get("/baseurl")
async def get_baseurl(request: Request):
    _isM = isMobileDevice(request)
    base_url = parse_base_url(request.url,str(_isM))
    #base_url = str(request.url.replace(path="").replace(query=""))
    return base_url

@x_app.get("/logout")
async def logout(request: Request):
    # Remove user info from session
    request.session.pop("user", None)
    # Optionally redirect to home or login page
    return RedirectResponse(url="/")
    
 
#Mount the workspace apps.    
@x_app.on_event("startup")
async def mount_workspace_apps():
    from space.app00_portal.be.main.app import app as app00_portal
    x_app.mount("/be/app/00", app00_portal)
    x_app.mount("/fe/app/00", StaticFiles(directory="space/app00_portal/fe/"))
    
#Mount the playstore apps.
@x_app.on_event("startup")    
async def mount_store_apps():
    if (4==4 and os.path.exists('store/app24004_teachbot/be/main/app.py')):
        print ('Mounting app24004_teachbot!')
        from store.app24004_teachbot.be.main.app import app as app24004
        x_app.mount("/be/app/24004", app24004)
        x_app.mount("/fe/app/24004/", StaticFiles(directory="store/app24004_teachbot/fe/"))
   
