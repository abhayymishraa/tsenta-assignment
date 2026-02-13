#!/usr/bin/env bash
# Starts the mock server, runs the automator, then stops the server.
# Usage: npm start

set -e

cleanup() {
  if [ -n "$SERVER_PID" ]; then
    kill "$SERVER_PID" 2>/dev/null || true
  fi
}
trap cleanup EXIT

# Start server in background
node_modules/.bin/serve mock-ats -p 3939 &
SERVER_PID=$!

# Wait for server to be ready
for i in $(seq 1 20); do
  if curl -s http://localhost:3939/ > /dev/null 2>&1; then
    break
  fi
  sleep 0.5
done

# Run the automator
npx tsx src/automator.ts
