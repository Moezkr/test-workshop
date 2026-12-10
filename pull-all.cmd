@echo off
rem STUDENTS: run ONCE at home, with internet. Downloads every image of every workshop.
echo [1/3] workshop-b
cd /d "%~dp0workshop-b" || goto fail
docker compose pull || goto fail
echo [2/3] workshop-c
cd /d "%~dp0workshop-c" || goto fail
docker compose --profile load pull || goto fail
echo [3/3] workshop-d
cd /d "%~dp0workshop-d\SakuraMart" || goto fail
docker compose --profile scanner pull || goto fail
echo.
echo All images downloaded. You no longer need internet for the workshops.
exit /b 0
:fail
echo FAILED. Is Docker Desktop running and do you have internet?
exit /b 1
