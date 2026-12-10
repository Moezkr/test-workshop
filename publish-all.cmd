@echo off
rem TEACHER ONLY. Builds and publishes the app images of all workshops to Docker Hub. Run docker login first.
if "%DOCKERHUB_USER%"=="" set DOCKERHUB_USER=moezkr
echo [1/3] workshop-b
cd /d "%~dp0workshop-b" || goto fail
docker compose build --no-cache || goto fail
docker compose push || goto fail
echo [2/3] workshop-c
cd /d "%~dp0workshop-c" || goto fail
call publish-images.cmd || goto fail
echo [3/3] workshop-d
cd /d "%~dp0workshop-d\SakuraMart" || goto fail
call publish-images.cmd || goto fail
echo.
echo All published. Make sure the 6 repositories are Public on hub.docker.com
exit /b 0
:fail
echo FAILED.
exit /b 1
