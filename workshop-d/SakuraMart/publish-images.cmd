@echo off
rem TEACHER ONLY. Builds the backend and frontend images and publishes them to Docker Hub, so students can download them with pull-images.cmd
rem 1) docker login (once)   2) run this file   3) on Docker Hub make both repositories public
if "%DOCKERHUB_USER%"=="" set DOCKERHUB_USER=moezkr
docker compose build --no-cache backend frontend
if errorlevel 1 exit /b 1
docker push %DOCKERHUB_USER%/sakuramart-backend:latest
docker push %DOCKERHUB_USER%/sakuramart-frontend:latest
echo.
echo Published. Students can now run pull-images.cmd
