@echo off
rem STUDENTS. Run this once, in the same folder as workshop-images.tar (no internet needed).
if not exist workshop-images.tar (
  echo workshop-images.tar was not found in this folder. Copy it here first.
  exit /b 1
)
echo Loading the images, this can take a few minutes...
docker load -i workshop-images.tar
if errorlevel 1 (
  echo FAILED. Is Docker Desktop running?
  exit /b 1
)
echo.
echo Images on this computer:
docker images --format "table {{.Repository}}\t{{.Tag}}\t{{.Size}}"
echo.
echo Done. Now run: lab start
