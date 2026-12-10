# FlowBoard · Workshop C helper for Windows PowerShell
# Usage:  powershell -ExecutionPolicy Bypass -File .\lab.ps1 <command> [args]
#   or:   .\lab.ps1 <command> [args]     (if scripts are allowed)
param([string]$Cmd = "help", [string]$A = "", [string]$B = "")

Set-Location $PSScriptRoot
$FixFile = ".lab-fixes"
if (-not (Test-Path $FixFile)) { New-Item $FixFile -ItemType File | Out-Null }
$Net = "workshop-c_default"

function Compose {
  $c = @("-f", "docker-compose.yml")
  foreach ($n in (Get-Content $FixFile)) {
    if ($n.Trim()) {
      $f = Get-ChildItem "fixes" -Filter ("{0:D2}-*.yml" -f [int]$n) | Select-Object -First 1
      if ($f) { $c += @("-f", "fixes/$($f.Name)") }
    }
  }
  & docker compose @c @args
}

function Urls {
  Write-Host ""
  Write-Host "  App        : http://localhost:3000        (demo login: demo@flowboard.test / demo123)"
  Write-Host "  Grafana    : http://localhost:3001        (the dashboard opens by itself, keep it open)"
  Write-Host "  Prometheus : http://localhost:9090"
  Write-Host "  Locust     : http://localhost:8089        (only after: lab load)"
  Write-Host ("  Active fixes: " + ((Get-Content $FixFile) -join " "))
  Write-Host ""
}

function ToxicAdd($proxy, $ms) {
  $body = @{ name = "slow"; type = "latency"; stream = "downstream"; attributes = @{ latency = [int]$ms } } | ConvertTo-Json -Depth 5
  ToxicRemove $proxy
  Invoke-RestMethod -Method Post -Uri "http://localhost:8474/proxies/$proxy/toxics" -ContentType "application/json" -Body $body -UserAgent "lab-cli/1.0" -ErrorAction Stop | Out-Null
}
function ToxicRemove($proxy) {
  try { Invoke-RestMethod -Method Delete -Uri "http://localhost:8474/proxies/$proxy/toxics/slow" -UserAgent "lab-cli/1.0" | Out-Null } catch {}
}
. "$PSScriptRoot\demo.ps1"
function Now { Get-Date -Format "HH:mm:ss" }
function GetToken {
  $body = @{ email = "demo@flowboard.test"; password = "demo123" } | ConvertTo-Json
  (Invoke-RestMethod -Method Post -Uri http://localhost:4000/api/auth/login -ContentType "application/json" -Body $body -TimeoutSec 5).token
}
function Ok($what) { if ($LASTEXITCODE -ne 0) { Write-Host "$what failed. Is Docker Desktop running? Read the error above." -ForegroundColor Red; return $false }; return $true }

function Ensure-Base {
  # Experiment 5 must show ONLY the index problem, so the protections of experiments 1 to 4 are switched on first.
  $have = @(Get-Content $FixFile | Where-Object { $_.Trim() })
  $missing = @(1..4 | Where-Object { $have -notcontains "$_" })
  if ($missing.Count -eq 0) { return }
  Write-Host "Turning on protections 1 to 4 first, so this experiment shows only the index problem (about 30 seconds)..." -ForegroundColor Yellow
  foreach ($m in $missing) { Add-Content $FixFile "$m" }
  Compose up -d | Out-Null
  Wait-App 180 | Out-Null
}

switch ($Cmd) {
  "start"  { Compose up -d; if (Ok "Start") { Urls } }
  "pull"   { Compose --profile load pull; if (Ok "Pull") { Write-Host "All images downloaded. They are now on this computer, no internet needed." -ForegroundColor Green } }
  "build"  { Compose build --no-cache backend frontend }
  "stop"   { Compose down }
  "reset"  {
    Compose down -v
    Set-Content $FixFile ""
    docker compose -f docker-compose.yml up -d
    Urls
  }
  "load"   { Compose --profile load up -d locust; if (Ok "Locust start") { Write-Host "Locust is starting. Open http://localhost:8089 in 5 seconds (the host is already set, just press Start)." } }
  "fix"    {
    if (-not $A) { Write-Host "Usage: .\lab.ps1 fix <1-5>"; break }
    if (-not ((Get-Content $FixFile) -contains $A)) { Add-Content $FixFile $A }
    Compose up -d; Urls
  }
  "unfix"  {
    if (-not $A) { Write-Host "Usage: .\lab.ps1 unfix <1-5>"; break }
    Set-Content $FixFile ((Get-Content $FixFile) | Where-Object { $_ -ne $A })
    Compose up -d --force-recreate backend; Urls
  }
  "clear-stats" {
    # Prometheus keeps its numbers inside the container, so recreating it wipes all old history.
    docker rm -f wc-prometheus | Out-Null
    docker compose -f docker-compose.yml up -d prometheus
    if (Ok "Clear stats") { Write-Host "Old Grafana stats deleted. Wait 10 seconds and refresh Grafana: the charts start again from empty." -ForegroundColor Green }
  }
  "demo"   { Run-Demo $A }
  "status" {
    docker ps -a --filter "name=wc-" --format "table {{.Names}}`t{{.Status}}"
    try { (Invoke-RestMethod -Uri http://localhost:4000/api/status -TimeoutSec 3) | ConvertTo-Json -Depth 5 } catch { Write-Host "backend not answering" }
    Urls
  }
  "break"  {
    switch ($A) {
      "backend-up"    { docker start wc-backend | Out-Null; Write-Host "Backend started by hand at $(Now). Refresh Grafana in a few seconds." }
      "backend-crash" { try { Invoke-RestMethod -Method Post -Uri http://localhost:4000/api/lab/crash -TimeoutSec 5 | Out-Null } catch {}; Write-Host "Backend crashed at $(Now)" }
      "db-down"       { docker exec wc-mongo sh -c "kill 1" | Out-Null; Write-Host "Database crashed at $(Now)" }
      "db-up"         { docker start wc-mongo | Out-Null; Write-Host "Database started at $(Now)" }
      "db-slow"       { $ms = if ($B) { $B } else { 3000 }; try { ToxicAdd "mongo" $ms; Write-Host "Database now answers $ms ms late" } catch { Write-Host "Could not slow the database: $($_.Exception.Message)" -ForegroundColor Red } }
      "db-normal"     { ToxicRemove "mongo"; Write-Host "Database speed back to normal" }
      "mem-limit"     { $mb = if ($B) { $B } else { 192 }; docker update --memory "${mb}m" --memory-swap "${mb}m" wc-backend | Out-Null; $real = [math]::Round([int64](docker inspect -f "{{.HostConfig.Memory}}" wc-backend) / 1MB); Write-Host "Backend memory limit is now $real MB (Docker confirms it)" }
      "mem-reset"     { docker update --memory 384m --memory-swap 384m wc-backend | Out-Null; Write-Host "Backend memory limit back to 384 MB" }
      "leak"          {
        $n = if ($B) { [int]$B } else { 60 }
        Write-Host "Simulating $n different searches (each one is cached in the backend memory)..."
        $tok = GetToken
        for ($i = 1; $i -le $n; $i++) {
          try { Invoke-RestMethod -Uri "http://localhost:4000/api/projects?q=search$i" -Headers @{ authorization = "Bearer $tok" } -TimeoutSec 5 | Out-Null }
          catch { Write-Host "Backend stopped answering after $i searches"; break }
        }
        Write-Host "Done. Run: lab break oom-check"
      }
      "oom-check"     { docker inspect -f "Status={{.State.Status}}  OOMKilled={{.State.OOMKilled}}  ExitCode={{.State.ExitCode}}  Restarts={{.RestartCount}}" wc-backend }
      "bulk-data"     {
        Ensure-Base
        $n = if ($B) { [int]$B } else { 1000000 }
        Write-Host "Adding $n old tasks (about 1 to 2 minutes, please wait)..."
        ("var N = $n;`n" + (Get-Content "$PSScriptRoot\lab-scripts\bulk-data.js" -Raw)) | docker exec -i wc-mongo mongosh flowboard --quiet
      }
      "bulk-clear"    { (Get-Content "$PSScriptRoot\lab-scripts\bulk-clear.js" -Raw) | docker exec -i wc-mongo mongosh flowboard --quiet }
      "explain"       { (Get-Content "$PSScriptRoot\lab-scripts\explain.js" -Raw) | docker exec -i wc-mongo mongosh flowboard --quiet }
      default { Write-Host "Break commands: backend-crash | backend-up | db-down | db-up | db-slow [ms] | db-normal | mem-limit [mb] | mem-reset | leak [n] | oom-check | bulk-data [n] | bulk-clear | explain" }
    }
  }
  default {
    Write-Host @"
Lab commands
  .\lab.ps1 start              start everything (uses the images already on this computer, no internet needed)
  .\lab.ps1 pull               download all the images (needs internet, do it once at home)
  .\lab.ps1 build              rebuild the backend and frontend images (needs internet, for the teacher)
  .\lab.ps1 demo <1-5>        GUIDED workshop run: break it, fix it, break it again, shows the numbers
  .\lab.ps1 status             containers + backend status
  .\lab.ps1 load               start Locust (needed before http://localhost:8089 works)
  .\lab.ps1 fix <1-5>          turn a protection on (files in fixes\)
  .\lab.ps1 unfix <1-5>        turn a protection off
  .\lab.ps1 clear-stats       delete ALL old Grafana numbers (charts restart from empty)
  .\lab.ps1 reset              remove all fixes and all data, start fresh
  .\lab.ps1 stop               stop everything

Break commands  (.\lab.ps1 break <name>)
  1 backend-crash / backend-up       kill the backend / start it again by hand
  2 db-down / db-up                  crash the database / start it again by hand
  3 db-slow [ms] / db-normal         make the database slow (default 3000 ms) / normal
  4 mem-limit [mb] / leak [n] / oom-check / mem-reset
                                     small memory limit, then load, then check OOMKilled
  5 bulk-data [n] / explain / bulk-clear
                                     fill the database with old tasks (default 1000000) / show how a page query runs / remove them
"@
  }
}
