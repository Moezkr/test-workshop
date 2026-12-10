# Guided demo for the workshop. Used by:  .\lab.ps1 demo <1-5>
# Flow of every experiment:  1) break it WITHOUT the protection  2) fix it by hand
#                            3) turn the protection on          4) break it again and measure
# (this file is loaded by lab.ps1, it is not meant to be run alone)

function Say($t, $c = "Cyan") { Write-Host ""; Write-Host $t -ForegroundColor $c }
function Wait-Enter($t) { Write-Host ""; Read-Host "$t  (press Enter)" | Out-Null }
function Lab { & "$PSScriptRoot\lab.ps1" @args }

function AppOk {
  try { return ((Invoke-WebRequest "http://localhost:3000/api/health" -UseBasicParsing -TimeoutSec 2).StatusCode -eq 200) } catch { return $false }
}
function Wait-App($max = 120) {
  $sw = [Diagnostics.Stopwatch]::StartNew()
  while ($sw.Elapsed.TotalSeconds -lt $max) { if (AppOk) { return $true }; Start-Sleep -Milliseconds 500 }
  return $false
}
# Watches the app. Returns how many seconds it was DOWN, or -1 if it was still down at the end.
# $At/$Action: run something (for example "database back") after $At seconds.
function Watch-Outage($max, $At = 0, $Action = $null) {
  $sw = [Diagnostics.Stopwatch]::StartNew(); $acted = $false; $downAt = $null
  while ($sw.Elapsed.TotalSeconds -lt $max) {
    if ($Action -and -not $acted -and $sw.Elapsed.TotalSeconds -ge $At) { & $Action; $acted = $true }
    $ok = AppOk
    if (-not $ok -and $null -eq $downAt) { $downAt = $sw.Elapsed.TotalSeconds }
    if ($ok -and $null -ne $downAt -and ($acted -or -not $Action)) { return [math]::Round($sw.Elapsed.TotalSeconds - $downAt, 1) }
    Start-Sleep -Milliseconds 300
  }
  if ($null -ne $downAt) { return -1 }
  return 0
}
function Data-Time($tok, $timeout = 60) {
  try {
    $sw = [Diagnostics.Stopwatch]::StartNew()
    $r = Invoke-WebRequest "http://localhost:3000/api/projects" -Headers @{ authorization = "Bearer $tok" } -UseBasicParsing -TimeoutSec $timeout
    if ($r.StatusCode -eq 200) { return [math]::Round($sw.Elapsed.TotalSeconds, 1) }
  } catch {}
  return -1
}
function Project-Ms($tok, $times = 3) {
  try {
    $h = @{ Authorization = "Bearer $tok" }
    $id = (Invoke-RestMethod -Uri http://localhost:4000/api/projects -Headers $h -TimeoutSec 20)[0]._id
    $t = @()
    for ($i = 0; $i -lt $times; $i++) {
      $sw = [Diagnostics.Stopwatch]::StartNew()
      Invoke-RestMethod -Uri ("http://localhost:4000/api/projects/" + $id) -Headers $h -TimeoutSec 30 | Out-Null
      $t += $sw.Elapsed.TotalMilliseconds
    }
    return [math]::Round(($t | Measure-Object -Average).Average)
  } catch { return -1 }
}
function Avg-Latency($n = 4) {
  $t = @()
  for ($i = 0; $i -lt $n; $i++) {
    $sw = [Diagnostics.Stopwatch]::StartNew()
    try { Invoke-WebRequest "http://localhost:3000/api/health" -UseBasicParsing -TimeoutSec 15 | Out-Null } catch {}
    $t += $sw.Elapsed.TotalSeconds
  }
  return [math]::Round(($t | Measure-Object -Average).Average, 2)
}
function Set-Fixes($list) {
  Set-Content $FixFile (($list | ForEach-Object { "$_" }) -join "`n")
  Compose up -d --force-recreate backend | Out-Null
  if (-not (Wait-App 120)) { Say "The app did not come up. Run .\lab.ps1 status" "Red"; return $false }
  return $true
}
function New-Task($title = "Demo task") {
  $sw = [Diagnostics.Stopwatch]::StartNew()
  try {
    $h = @{ Authorization = "Bearer $(GetToken)" }
    $projId = (Invoke-RestMethod -Uri http://localhost:4000/api/projects -Headers $h -TimeoutSec 10)[0]._id
    Invoke-RestMethod -Method Post -Uri ("http://localhost:4000/api/projects/" + $projId + "/tasks") -ContentType "application/json" -Headers $h -Body (@{ title = $title } | ConvertTo-Json) -TimeoutSec 30 | Out-Null
    return @{ ok = $true; sec = [math]::Round($sw.Elapsed.TotalSeconds, 1); msg = "task created" }
  } catch {
    $m = $_.ErrorDetails.Message; if (-not $m) { $m = $_.Exception.Message }
    return @{ ok = $false; sec = [math]::Round($sw.Elapsed.TotalSeconds, 1); msg = $m }
  }
}
function Result($label, $v, $unit = "s") {
  if ($v -eq -1) { Write-Host ("  {0,-34} STILL DOWN (it never recovered)" -f $label) -ForegroundColor Red }
  else { Write-Host ("  {0,-34} {1} {2}" -f $label, $v, $unit) -ForegroundColor Green }
}

function Run-Demo($n) {
  if ($n -notmatch '^[1-5]$') { Write-Host "Usage: .\lab.ps1 demo <1-5>"; return }
  $n = [int]$n
  $prev = if ($n -gt 1) { 1..($n - 1) } else { @() }
  Say "Preparing: protections 1..$($n - 1) ON, protection $n OFF. Starting a fresh backend..." "Yellow"
  Lab break db-normal | Out-Null
  if (-not (Set-Fixes $prev)) { return }
  Say "Open Grafana (http://localhost:3001) and keep it visible. Frontend, Backend and Database should all be green." "Yellow"
  Wait-Enter "Ready? Start PART 1: break it WITHOUT the protection"

  switch ($n) {
    1 {
      Say "PART 1 - kill the backend process" "Red"
      Lab break backend-crash
      $d = Watch-Outage 25
      Result "Downtime after 25 s of waiting:" $d
      Say "Nobody restarts it. Now YOU recover it by hand: docker start wc-backend"
      Wait-Enter "Look at Grafana (red). Then press Enter to start the backend by hand"
      docker start wc-backend | Out-Null; Wait-App | Out-Null
      Say "PART 2 - turn the protection on (restart: unless-stopped)" "Green"
      Lab fix 1 | Out-Null; Wait-App | Out-Null
      Wait-Enter "Now break it again"
      Lab break backend-crash
      $d2 = Watch-Outage 60
      Say "RESULT" "Cyan"; Result "WITHOUT protection:" -1; Result "WITH protection (MTTR):" $d2
    }
    2 {
      Say "PART 1 - crash the database, start it again by hand after 20 s" "Red"
      Lab break db-down
      $d = Watch-Outage 45 20 { docker start wc-mongo | Out-Null; Write-Host "  database started again" }
      Result "App after the database is back:" $d
      Say "The database is back but the app stays down (the backend gave up on it). By hand: docker restart wc-backend"
      Wait-Enter "Press Enter to restart the backend by hand"
      docker restart wc-backend | Out-Null; Wait-App | Out-Null
      Say "PART 2 - protection 2: the database restarts by itself and the backend reconnects by itself" "Green"
      Lab fix 2 | Out-Null; Wait-App | Out-Null
      Wait-Enter "Now crash the database again (nobody will start it)"
      Lab break db-down
      $d2 = Watch-Outage 90
      Say "RESULT" "Cyan"; Result "WITHOUT protection:" -1; Result "WITH protection (MTTR):" $d2
    }
    3 {
      Write-Host "  Warming the app..." ; AppOk | Out-Null
      $tok = GetToken
      Say "PART 1 - the database answers 10 s late (a very slow database)" "Red"
      Lab break db-slow 10000; Start-Sleep -Seconds 2
      $t = Data-Time $tok 30
      if ($t -eq -1) { Write-Host "  The app gave up waiting and showed an error." -ForegroundColor Red } else { Result "Time to get the projects:" $t }
      Lab break db-normal; Start-Sleep -Seconds 15
      $back = Data-Time $tok 20
      if ($back -eq -1) { Write-Host "  The database is normal again but the app is STILL broken (it decided the database was dead)." -ForegroundColor Red } else { Result "Projects after the database is normal:" $back }
      Say "PART 2 - protection 3: be patient (wait as long as the database needs)" "Green"
      Lab fix 3 | Out-Null; Wait-App | Out-Null; AppOk | Out-Null
      Wait-Enter "Now make the database very slow again"
      Lab break db-slow 10000; Start-Sleep -Seconds 2
      $t2 = Data-Time $tok 60
      Lab break db-normal; Start-Sleep -Seconds 3
      $back2 = Data-Time $tok 20
      Say "RESULT" "Cyan"
      if ($t -eq -1) { Write-Host "  WITHOUT protection: error, and still broken afterwards" -ForegroundColor Red } else { Result "WITHOUT protection:" $t }
      if ($t2 -eq -1) { Write-Host "  WITH protection: error" -ForegroundColor Red } else { Result "WITH protection (it waited, then got the data):" $t2 }
      if ($back2 -ne -1) { Write-Host "  And it works normally again right after." -ForegroundColor Green }
    }
    4 {
      Say "PART 1 - memory limit 192 MB, then 60 different searches (each one is cached and never removed)" "Red"
      Lab break mem-limit 192 | Out-Null
      Lab break leak 60
      Start-Sleep -Seconds 3
      Write-Host "  Container state:"; Lab break oom-check
      Write-Host "  OOMKilled=true means the memory limit killed it. With protection 1 it restarts, but the leak is still there."
      Wait-Enter "Look at Grafana (memory line climbing, then a restart). Press Enter for PART 2"
      Say "PART 2 - protection 4: the cache is limited to 10 entries, memory stops growing" "Green"
      Lab fix 4 | Out-Null; Wait-App | Out-Null
      Lab break mem-limit 192 | Out-Null
      Lab break leak 60
      Start-Sleep -Seconds 3
      Write-Host "  Container state:"; Lab break oom-check
      Write-Host "  OOMKilled=false and Restarts=0: it survived the same traffic."
      Lab break mem-reset | Out-Null
    }
    5 {
      $tok = GetToken
      Say "PART 1 - the database grows: 1000000 old tasks, and there is no index on tasks.projectId" "Red"
      Lab break bulk-data
      Write-Host "  How the database loads ONE project page:"; Lab break explain
      $ms = Project-Ms $tok
      Result "Opening one project page:" $ms "ms"
      Write-Host "  Now start the load: Locust at http://localhost:8089 (10 users, spawn rate 2). Watch the p95 chart in Grafana climb."
      Wait-Enter "After 1 or 2 minutes of load, stop Locust and press Enter for PART 2"
      Say "PART 2 - protection 5: create an index on tasks.projectId" "Green"
      Lab fix 5 | Out-Null; Wait-App | Out-Null; Start-Sleep -Seconds 8
      Write-Host "  How the database loads the same page now:"; Lab break explain
      $ms2 = Project-Ms $tok
      Say "RESULT" "Cyan"; Result "WITHOUT index:" $ms "ms"; Result "WITH index:" $ms2 "ms"
      Write-Host "  Start Locust again with the same 10 users: the p95 line stays low."
    }
  }
  if ($n -lt 5) { Say "Experiment $n finished. Run .\lab.ps1 demo $($n + 1) for the next one." "Cyan" } else { Say "All 5 experiments done. Run .\lab.ps1 reset to start again." "Cyan" }
}
