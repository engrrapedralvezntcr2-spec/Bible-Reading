#!/bin/bash
# Rebuilds public/fb.js. Needed only when tools/fb.src.js changes.
set -e; cd "$(dirname "$0")"; T=$(mktemp -d); (cd $T; npm init -y >/dev/null; npm i --silent --ignore-scripts firebase@13.5.1 esbuild@0.24.0; node node_modules/esbuild/install.js)
cp fb.src.js $T/; (cd $T; npx esbuild fb.src.js --bundle --minify --format=iife --target=chrome90,safari15 --legal-comments=inline --outfile=fb.js --log-level=error); { echo '// Firebase JavaScript SDK 13.5.1, Apache License 2.0, Google LLC. Built from tools/fb.src.js.'; cat $T/fb.js; } > ../public/fb.js; rm -rf $T
