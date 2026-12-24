#!/bin/sh
# bench.sh QUERY PORT SECONDS OUT.png
cd "$(dirname "$0")"; P=$(mktemp -d "$PWD/prof.XXXX")
timeout $3 "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --user-data-dir="$P" --no-first-run --disable-background-networking --hide-scrollbars --window-size=1440,900 --enable-logging=stderr --remote-debugging-port=0 "http://127.0.0.1:$2/?$1" 2>&1 | grep --line-buffered -oE "BENCH[^\"]*|WGSL.*" | awk '!s[$0]++ { print; fflush() }' & 
wait; rm -rf "$P"
