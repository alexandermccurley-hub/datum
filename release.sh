#!/bin/sh
# Run after changing any file: stamps sw.js so installed copies pick up the update.
cd "$(dirname "$0")" || exit 1
FILES=$(find . -type f \( -name '*.js' -o -name '*.css' -o -name '*.woff2' -o -name '*.png' -o -name '*.webmanifest' -o -name 'index.html' \) ! -name sw.js ! -path './.git/*' | sed 's#^\./##' | sort)
HASH=$(cat $FILES | sha256sum | cut -c1-10)
{
  echo "// Offline support. Written by release.sh; do not edit by hand."
  echo "const VERSION = \"datum-$HASH\";"
  echo "const FILES = [\"./\","
  for f in $FILES; do echo "  \"$f\","; done
  echo "];"
  cat <<'J'
addEventListener("install", e => e.waitUntil(caches.open(VERSION)
  .then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => skipWaiting())));
addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith("datum-") && k !== VERSION).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(r.mode === "navigate" ? "./" : r, { ignoreSearch: true })).then(hit => hit || fetch(r)));
});
J
} > sw.js
