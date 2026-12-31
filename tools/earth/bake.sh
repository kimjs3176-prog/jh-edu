#!/usr/bin/env bash
# 공룡 지구의 그림 굽기: bash tools/earth/bake.sh  (clang++ 또는 g++, node, python3 + pillow)
set -euo pipefail
cd "$(dirname "$0")/../.."
T=$(mktemp -d)
"${CXX:-clang++}" -std=c++17 -O3 -ffast-math -pthread tools/earth/earth.cpp -o "$T/earth"
node --input-type=module -e "import { LAND } from './js/globe-land.js'; for (const r of LAND) console.log(r.map((v) => v / 5).join(' '));" > "$T/land.txt"
"$T/earth" "$T/land.txt" "$T" 4096
mkdir -p css/globe
"${PYTHON:-python3}" - "$T" css/globe <<'PY'
import sys
from PIL import Image
t, o = sys.argv[1:]
L = Image.LANCZOS
op = lambda n: Image.open(f'{t}/{n}')
op('color.ppm').resize((2048, 1024), L).save(f'{o}/earth.webp', quality=86, method=6)
op('normal.ppm').resize((2048, 1024), L).save(f'{o}/earth-normal.webp', quality=82, method=6)
op('spec.pgm').resize((1024, 512), L).convert('RGB').save(f'{o}/earth-shine.webp', quality=70, method=6)
op('height.pgm').resize((1024, 512), L).convert('RGB').save(f'{o}/earth-height.webp', quality=85, method=6)
s = op('cloud-s.pgm').resize((1024, 512), L); c = Image.merge('RGB', (s, s.point(lambda v: min(255, v + 6)), s.point(lambda v: min(255, v + 18))))
c.putalpha(op('cloud-a.pgm').resize((1024, 512), L)); c.save(f'{o}/clouds.webp', quality=78, method=6, exact=True)
PY
ls -l css/globe; echo "중간 파일: $T"
