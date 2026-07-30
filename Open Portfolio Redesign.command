#!/bin/bash
# Double-click this file to view the redesign. It starts a tiny local
# server in the background and opens your default browser straight to it.
# This is the only reliable fix for Chrome's file:// security restrictions
# (command-line flags no longer work around this in current Chrome versions).
#
# The server sends no-cache headers on every response (see no-cache-server.py)
# and this script always restarts it fresh and appends a unique timestamp to
# the URL, so double-clicking this file always shows you the latest version —
# no stale cached copy from an earlier session.

DIR="$(cd "$(dirname "$0")" && pwd)"
PORT=8899
URL="http://localhost:$PORT/redesign/index.html?t=$(date +%s)"

# always restart fresh so you're never left running an older server
if lsof -i ":$PORT" >/dev/null 2>&1; then
  lsof -ti ":$PORT" | xargs kill -9 2>/dev/null
  sleep 0.3
fi

cd "$DIR" || exit 1
nohup python3 no-cache-server.py "$PORT" > /tmp/portfolio-local-server.log 2>&1 &
disown
sleep 1

open "$URL"
