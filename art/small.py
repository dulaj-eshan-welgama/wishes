"""Makes the 400 pixel wide copies that phones download. Run it again after changing a picture: python3 art/small.py"""
from pathlib import Path
from PIL import Image

public = Path(__file__).parent.parent / 'public'
drawn = [p for p in (public / 'art').glob('*-en.webp')]                      # New Year cards, 800 by 500
deep = [p.with_name(p.name.replace('-small', '')) for p in (public / 'images').glob('*-small.webp')]   # 3D designs, 640 by 640
for p in drawn + deep:
    picture = Image.open(p)
    small = picture.resize((400, round(400 * picture.height / picture.width)), Image.LANCZOS)
    small.save(p.with_name(p.stem + '-400.webp'), quality=80, method=6)
