#!/usr/bin/env bash
# FlowBoard · Workshop C helper (Mac / Linux / Git Bash / WSL)
# Usage: ./lab.sh <command> [args]     (run ./lab.sh help)
cd "$(dirname "$0")" || exit 1
FIXFILE=.lab-fixes
touch "$FIXFILE"
NET=workshop-c_default
JSON='Content-Type: application/json'

ensure_base() {
  # Experiment 5 must show ONLY the index problem, so the protections of experiments 1 to 4 are switched on first.
  local added=0 n
  for n in 1 2 3 4; do grep -qx "$n" "$FIXFILE" || { echo "$n" >> "$FIXFILE"; added=1; }; done
  if [ "$added" = 1 ]; then
    echo "Turning on protections 1 to 4 first, so this experiment shows only the index problem (about 30 seconds)..."
    compose up -d >/dev/null
    for _ in $(seq 1 90); do curl -sf -m 2 http://localhost:3000/api/health >/dev/null && break; sleep 2; done
  fi
}

compose() {
  local args=(-f docker-compose.yml) n f
  for n in $(cat "$FIXFILE"); do
    f=$(ls fixes/"$(printf '%02d' "$n")"-*.yml 2>/dev/null | head -1)
    [ -n "$f" ] && args+=(-f "$f")
  done
  docker compose "${args[@]}" "$@"
}

urls() {
  echo ""
  echo "  App        : http://localhost:3000        (demo login: demo@flowboard.test / demo123)"
  echo "  Grafana    : http://localhost:3001        (the dashboard opens by itself, keep it open)"
  echo "  Prometheus : http://localhost:9090"
  echo "  Locust     : http://localhost:8089        (only after: ./lab.sh load)"
  echo "  Active fixes: $(tr '\n' ' ' < "$FIXFILE")"
  echo ""
}

toxic_add() {  # proxy name latency_ms
  curl -s -X POST "http://localhost:8474/proxies/$1/toxics" -H "$JSON" \
    -d "{\"name\":\"slow\",\"type\":\"latency\",\"stream\":\"downstream\",\"attributes\":{\"latency\":$2}}" >/dev/null
}
toxic_remove() { curl -s -X DELETE "http://localhost:8474/proxies/$1/toxics/slow" >/dev/null; }

case "$1" in
  start)  compose up -d && urls ;;
  pull)   compose --profile load pull && echo "All images downloaded." ;;
  build)  compose build --no-cache backend frontend ;;
  stop)   compose down ;;
  reset)
    compose down -v; : > "$FIXFILE"
    docker compose -f docker-compose.yml up -d && urls ;;
  clear-stats)
    docker rm -f wc-prometheus >/dev/null
    docker compose -f docker-compose.yml up -d prometheus && echo "Old Grafana stats deleted. Wait 10 seconds and refresh Grafana: the charts start again from empty." ;;
  load)   compose --profile load up -d locust && echo "Locust is starting. Open http://localhost:8089 in 5 seconds (the host is already set, just press Start)." ;;
  fix)
    [ -z "$2" ] && { echo "Usage: ./lab.sh fix <1-5>"; exit 1; }
    grep -qx "$2" "$FIXFILE" || echo "$2" >> "$FIXFILE"
    compose up -d && urls ;;
  unfix)
    [ -z "$2" ] && { echo "Usage: ./lab.sh unfix <1-5>"; exit 1; }
    grep -vx "$2" "$FIXFILE" > "$FIXFILE.tmp"; mv "$FIXFILE.tmp" "$FIXFILE"
    compose up -d --force-recreate backend && urls ;;
  status)
    docker ps -a --filter "name=wc-" --format "table {{.Names}}\t{{.Status}}"
    echo ""; curl -s -m 3 http://localhost:4000/api/status || echo "backend not answering"; echo ""; urls ;;
  break)
    case "$2" in
      backend-up)    docker start wc-backend >/dev/null; echo "Backend started by hand at $(date +%T). Refresh Grafana in a few seconds." ;;
      backend-crash) curl -s -m 5 -X POST http://localhost:4000/api/lab/crash >/dev/null; echo "Backend crashed at $(date +%T)" ;;
      db-down)       docker exec wc-mongo sh -c "kill 1" >/dev/null; echo "Database crashed at $(date +%T)" ;;
      db-up)         docker start wc-mongo && echo "Database started at $(date +%T)" ;;
      db-slow)       toxic_add mongo "${3:-3000}"; echo "Database now answers ${3:-3000} ms late" ;;
      db-normal)     toxic_remove mongo; echo "Database speed back to normal" ;;
      mem-limit)     docker update --memory "${3:-192}m" --memory-swap "${3:-192}m" wc-backend >/dev/null && echo "Backend memory limit is now $(( $(docker inspect -f '{{.HostConfig.Memory}}' wc-backend) / 1048576 )) MB (Docker confirms it)" ;;
      mem-reset)     docker update --memory 384m --memory-swap 384m wc-backend >/dev/null && echo "Backend memory limit back to 384 MB" ;;
      leak)
        n=${3:-60}; echo "Simulating $n different searches (each one is cached in the backend memory)..."
        token=$(curl -s -m 5 -X POST http://localhost:4000/api/auth/login -H "$JSON" -d '{"email":"demo@flowboard.test","password":"demo123"}' | sed -E 's/.*"token":"([^"]+)".*/\1/')
        for i in $(seq 1 "$n"); do
          curl -s -m 5 -H "Authorization: Bearer $token" "http://localhost:4000/api/projects?q=search$i" -o /dev/null || { echo "Backend stopped answering after $i searches"; break; }
        done; echo "Done. Run: lab break oom-check" ;;
      oom-check)     docker inspect -f 'Status={{.State.Status}}  OOMKilled={{.State.OOMKilled}}  ExitCode={{.State.ExitCode}}  Restarts={{.RestartCount}}' wc-backend ;;
      bulk-data)     ensure_base; { echo "var N = ${3:-1000000};"; cat lab-scripts/bulk-data.js; } | docker exec -i wc-mongo mongosh flowboard --quiet ;;
      bulk-clear)    docker exec -i wc-mongo mongosh flowboard --quiet < lab-scripts/bulk-clear.js ;;
      explain)       docker exec -i wc-mongo mongosh flowboard --quiet < lab-scripts/explain.js ;;
      *) echo "Break commands: backend-crash | db-down | db-up | db-slow [ms] | db-normal | mem-limit [mb] | mem-reset | leak [n] | oom-check | bulk-data [n] | bulk-clear | explain" ;;
    esac ;;
  *)
    cat <<'HELP'
Lab commands
  ./lab.sh start              start everything (uses the images already on this computer, no internet needed)
  ./lab.sh pull               download all the images (needs internet, do it once at home)
  ./lab.sh build              rebuild the backend and frontend images (needs internet, for the teacher)
  ./lab.sh status             containers + backend status
  ./lab.sh load               start Locust (needed before http://localhost:8089 works)
  ./lab.sh fix <1-5>          turn a protection on (files in fixes/)
  ./lab.sh unfix <1-5>        turn a protection off
  ./lab.sh reset              remove all fixes and all data, start fresh
  ./lab.sh stop               stop everything

Break commands  (./lab.sh break <name>)
  1 backend-crash                    kill the backend
  2 db-down / db-up                  crash the database / start it again by hand
  3 db-slow [ms] / db-normal         make the database slow (default 3000 ms) / normal
  4 mem-limit [mb] / leak [n] / oom-check / mem-reset
                                     small memory limit, then load, then check OOMKilled
  5 bulk-data [n] / explain / bulk-clear
                                     fill the database with old tasks (default 1000000) / show how a page query runs / remove them
HELP
    ;;
esac
