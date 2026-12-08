#!/usr/bin/env bash
cd "$(dirname "$0")" || exit 1
rm -rf node_modules .angular package-lock.json
npm cache verify && npm install && echo "Done. Run ./start.sh"
