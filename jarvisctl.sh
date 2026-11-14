#!/bin/zsh
set -u
HERE="${0:A:h}"
PIDFILE="$HERE/data/jarvis.pid"
LOG="$HERE/logs/jarvis.log"
mkdir -p "$HERE/data" "$HERE/logs"

case "${1:-}" in
  start)
    if [[ -f "$PIDFILE" ]] && kill -0 "$(cat "$PIDFILE")" 2>/dev/null; then
      echo "Jarvis is already running at http://127.0.0.1:8765"
      exit 0
    fi
    cd "$HERE"
    nohup python3 app.py >> "$LOG" 2>&1 &
    echo $! > "$PIDFILE"
    sleep 1
    if kill -0 "$(cat "$PIDFILE")" 2>/dev/null; then
      echo "Jarvis started: http://127.0.0.1:8765"
      if [[ "$(uname -s)" == "Darwin" ]] && command -v open >/dev/null; then
        open http://127.0.0.1:8765 >/dev/null 2>&1 || true
      fi
    else
      echo "Jarvis failed to start. See $LOG"
      exit 1
    fi
    ;;
  stop)
    if [[ -f "$PIDFILE" ]] && kill -0 "$(cat "$PIDFILE")" 2>/dev/null; then kill "$(cat "$PIDFILE")"; fi
    rm -f "$PIDFILE"
    echo "Jarvis stopped."
    ;;
  status)
    if [[ -f "$PIDFILE" ]] && kill -0 "$(cat "$PIDFILE")" 2>/dev/null; then echo "Jarvis running (PID $(cat "$PIDFILE")): http://127.0.0.1:8765"; else echo "Jarvis not running."; fi
    ;;
  test) cd "$HERE" && python3 -m unittest discover -s tests -v ;;
  demo) cd "$HERE" && python3 -c 'from app import STORE; STORE.reset_demo(); print("Demo data restored.")' ;;
  *) echo "usage: $0 {start|stop|status|test|demo}"; exit 1 ;;
esac

