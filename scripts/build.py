"""Build the portable Wuhan guide with the Python standard library."""

import base64
import json
from pathlib import Path
import re
from shutil import copyfile


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "src" / "saig_receptionist_workbench_editable.html"
DIST = ROOT / "dist"
PHOTO_PATH = re.compile(r"\.\./assets/images/[\w.-]+\.(?:jpg|webp)")


def inline_asset(path, mime):
    content = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{content}"


def inline_resource(match):
    is_stylesheet = match["css"] is not None
    tag = "style" if is_stylesheet else "script"
    path = SOURCE.parent / (match["css"] if is_stylesheet else match["script"])
    content = path.read_text(encoding="utf-8").rstrip()
    content = re.sub(fr"</{tag}", lambda closing: closing[0].replace("/", r"\/"), content, flags=re.I)
    return f"<{tag}>\n{content}\n</{tag}>"


def visit_photos():
    visits = json.loads((ROOT / "assets" / "visit-details.json").read_text(encoding="utf-8"))
    places = set()
    for module in ("guide-data.js", "atlas-regions.js"):
        source = (SOURCE.parent / module).read_text(encoding="utf-8")
        places.update(re.findall(r"\{\s*id:\s*'(m-[a-z0-9-]+)'", source))
    for place in sorted(places):
        photos = visits.get(place, {}).get("photos", [])
        if not photos or any(not PHOTO_PATH.fullmatch(photo.get("src", "")) for photo in photos):
            raise ValueError(f"Missing or invalid local photos for {place}")
    return visits


def build():
    html = SOURCE.read_text(encoding="utf-8")
    visits = visit_photos()
    visit_data = json.dumps(visits, ensure_ascii=False).replace("<", r"\u003c")
    html = html.replace('id="scenic-visit-data">{}</script>', 'id="scenic-visit-data">' + visit_data + '</script>')
    html = re.sub(r'<link rel="stylesheet" href="(?P<css>[^"]+)">'
                  r'|<script src="(?P<script>[^"]+)"></script>', inline_resource, html)
    assets = {}
    mime_types = {".jpg": "image/jpeg", ".webp": "image/webp", ".mp3": "audio/mpeg", ".wav": "audio/wav"}

    def asset(match):
        relative = Path(match["folder"]) / match["filename"]
        if relative not in assets:
            assets[relative] = inline_asset(ROOT / "assets" / relative, mime_types[relative.suffix])
        return assets[relative]

    html = re.sub(r"\.\./assets/(?P<folder>images|audio)/(?P<filename>[\w.-]+\.(?:jpg|webp|mp3|wav))", asset, html)
    content = html.encode("utf-8")
    DIST.mkdir(exist_ok=True)
    for filename in ("index.html", "saig_receptionist_workbench.html"):
        (DIST / filename).write_bytes(content)
    audio_dir = DIST / "audio"
    audio_dir.mkdir(exist_ok=True)
    for relative in assets:
        if relative.parts[0] == "audio":
            copyfile(ROOT / "assets" / relative, audio_dir / relative.name)
    print(f"Built portable Wuhan guide ({len(content):,} bytes)")


if __name__ == "__main__":
    build()
