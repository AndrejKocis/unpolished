#!/bin/sh
# Zostaví 3D hodinky pre úvodnú stránku a stránku Servis (servis.js; verzia je aj v components/ServiceWatch3D.tsx). Potrebuje three@0.188.0 a esbuild (nie sú závislosťou webu):
#   npm install --prefix /tmp/hero3d three@0.188.0 esbuild && NODE_PATH=/tmp/hero3d/node_modules sh scripts/hero3d/build.sh
# Pri zmene zvýš číslo verzie súborov tu, vo viewer.js aj v components/HeroWatch3D.tsx, aby prehliadače nenačítali staré.
set -e
cd "$(dirname "$0")"
for f in viewer.js:viewer.v6.js kaliber.js:kaliber.v3.js ryba.js:ryba.v1.js seamaster/omega.js:omega.v1.js servis.js:servis.v4.js; do
  "$NODE_PATH/.bin/esbuild" "${f%%:*}" --bundle --minify --format=esm --loader:.webp=binary --loader:.bin=binary --outfile="../../public/hero/3d/${f##*:}"
done
