@echo off
rem Run ONCE at home, with internet. Downloads every image of this workshop (database, SonarQube, scanner, backend, frontend).
docker compose --profile scanner pull
if errorlevel 1 (
  echo FAILED. Is Docker Desktop running and do you have internet?
  exit /b 1
)
echo.
echo All images downloaded. You no longer need internet for this workshop.
