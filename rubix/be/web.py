from fastapi import FastAPI

app = FastAPI()

@app.get("/")
def read_root():
    return {"message": "Hello World"}


'''
import os, json, base64
from fastapi import FastAPI, Request, Form
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, RedirectResponse

x_app = FastAPI()
x_app.mount("/fe/rubix", StaticFiles(directory="rubix/fe"))
  
@x_app.get("/")
async def home(request: Request):    
    print (request.headers['user-agent'])
    return FileResponse('rubix/fe/main/web/index.html')
'''
