"""Junta las piezas en una hoja para repasarlas: python3 hoja.py carpeta salida.png [nombre,nombre…]"""
import sys, json
from PIL import Image, ImageDraw
d, out = sys.argv[1:3]
n = json.load(open(d + '/cajas.json'))
if len(sys.argv) > 3: n = {k: n[k] for k in sys.argv[3].split(',')}
W = 1900; o = Image.new('RGB', (W, 3000), '#b9b08c'); g = ImageDraw.Draw(o); x = y = 10; h = 0
for k in n:
    i = Image.open(f'{d}/{k}.webp').convert('RGBA')
    if x + i.width > W - 10: x = 10; y += h + 22; h = 0
    o.paste(i, (x, y), i); g.text((x, y + i.height), k, fill='black'); x += i.width + 10; h = max(h, i.height)
o.crop((0, 0, W, y + h + 30)).save(out)
