@echo off
REM echo %1
start msedge http://localhost:8010/ -inPrivate
uvicorn space.app00_portal.be.main.main:x_app --reload --port 8010

REM gunicorn -w 4 -k uvicorn.workers.UvicornWorker main:app
