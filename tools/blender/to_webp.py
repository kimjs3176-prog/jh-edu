# 렌더한 PNG 층을 앱에서 쓰는 webp로: python tools/blender/to_webp.py <렌더 폴더> css/scenes/valley
import os, sys
from PIL import Image
src, dst = sys.argv[1:3]
os.makedirs(dst, exist_ok=True)
for n in ('far-dino', 'far-truck', 'near-dino', 'near-truck', 'clouds'):
    im = Image.open(f'{src}/{n}.png').convert('RGBA')
    im.save(f'{dst}/{n}.webp', quality=82, method=6, alpha_quality=90)
    print(n, im.size, os.path.getsize(f'{dst}/{n}.webp') // 1024, 'KB')
