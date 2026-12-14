"""Fetch the app's background photos from Wikimedia Commons through its official API,
resize them for the TV, and record each photo's author and licence for the on-screen credit."""
import json, urllib.request, urllib.parse, io, os
from PIL import Image

UA = "kids-day-firetv/1.0 (https://github.com/BKAY-ai/kids-day-firetv; family TV app build)"
PHOTOS = {  # time of day -> Commons file
    "dawn":    "File:Al_Masjid_an_Nabawi.jpg",                          # Nabawi umbrellas, golden low sun
    "morning": "File:Al-Masjid_an-Nabawi.jpg",                          # Nabawi wall, early clear sky
    "noon":    "File:The_Blue_Mosque_at_sunset.jpg",                    # Blue Mosque, bright sea and sky
    "golden":  "File:Madinah_Haram_at_sunset_(2560580351).jpg",         # Nabawi green dome, afternoon light
    "sunset":  "File:Blue_Mosque_Courtyard_Dusk_Wikimedia_Commons.jpg", # Blue Mosque courtyard lit at blue hour
    "dusk":    "File:The_Enlightened_City.jpg",                         # Nabawi lit up at night
    "night":   "File:The_Enlightened_City.jpg",
}
OUT = "app/src/main/assets/photos"
os.makedirs(OUT, exist_ok=True)

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()

def plain(html):
    import re
    return re.sub(r"<[^>]+>", "", html or "").strip()

credits = {}
for key, title in PHOTOS.items():
    q = urllib.parse.urlencode({"action": "query", "titles": title, "prop": "imageinfo",
        "iiprop": "url|extmetadata", "iiurlwidth": 2400, "format": "json"})
    data = json.loads(get("https://commons.wikimedia.org/w/api.php?" + q))
    page = next(iter(data["query"]["pages"].values()))
    info = page["imageinfo"][0]; meta = info.get("extmetadata", {})
    img = Image.open(io.BytesIO(get(info.get("thumburl") or info["url"]))).convert("RGB")
    w, h = img.size
    # background: 16:9 centre crop at 1920x1080
    bw, bh = (w, int(w * 9 / 16)) if w / h < 16 / 9 else (int(h * 16 / 9), h)
    x, y = (w - bw) // 2, (h - bh) // 2
    img.crop((x, y, x + bw, y + bh)).resize((1920, 1080), Image.LANCZOS).save(f"{OUT}/{key}-bg.jpg", quality=78, optimize=False)
    # tile: 4:5 centre crop at 480x600
    tw, th = (w, int(w * 5 / 4)) if w / h < 4 / 5 else (int(h * 4 / 5), h)
    x, y = (w - tw) // 2, (h - th) // 2
    img.crop((x, y, x + tw, y + th)).resize((480, 600), Image.LANCZOS).save(f"{OUT}/{key}.jpg", quality=84)
    credits[key] = {"artist": plain(meta.get("Artist", {}).get("value")) or "Unknown",
                    "licence": plain(meta.get("LicenseShortName", {}).get("value")) or "see source",
                    "source": info["descriptionurl"], "size": f"{w}x{h}"}
    print(key, w, h, credits[key]["artist"], "|", credits[key]["licence"])

with open(f"{OUT}/credits.js", "w") as f:
    f.write("window.CREDITS=" + json.dumps(credits, ensure_ascii=False, indent=1) + ";\n")
