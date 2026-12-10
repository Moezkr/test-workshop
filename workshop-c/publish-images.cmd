@echo off
rem TEACHER ONLY. Builds the two app images and publishes them to Docker Hub, so students can download them with: lab pull
rem 1) docker login   (once)   2) run this file   3) on Docker Hub make both repositories public
if "%DOCKERHUB_USER%"=="" set DOCKERHUB_USER=moezkr
docker compose build --no-cache backend frontend
if errorlevel 1 exit /b 1
docker push %DOCKERHUB_USER%/workshop-c-backend:latest
docker push %DOCKERHUB_USER%/workshop-c-frontend:latest
echo.
echo Published. Students can now run: lab pull
