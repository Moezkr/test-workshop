@echo off
rem TEACHER ONLY. Run this once, on a computer that has internet and where the lab already ran.
rem It packs every image of the workshop into ONE file: workshop-images.tar
rem Students copy that file and run import-images.cmd
echo Saving the images, this can take a few minutes...
docker save -o workshop-images.tar workshop-c-backend:latest workshop-c-frontend:latest mongo:7 ghcr.io/shopify/toxiproxy:2.9.0 locustio/locust:2.32.5 prom/prometheus:v2.55.1 prom/blackbox-exporter:v0.25.0 grafana/grafana:11.3.1
if errorlevel 1 (
  echo.
  echo FAILED. Run the lab once with internet first ^(lab start, then lab load^) so every image exists, then try again.
  exit /b 1
)
echo.
echo Done: workshop-images.tar
dir workshop-images.tar
