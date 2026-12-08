#!/usr/bin/env bash
cd "$(dirname "$0")" || exit 1
command -v node >/dev/null || { echo "Install Node.js LTS from https://nodejs.org"; exit 1; }
node scripts/check-node.js || exit 1
[ -d node_modules ] || { echo "Installing packages..."; npm install || exit 1; }
npm start
