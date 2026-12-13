"""Build the Wuhan guide. Cloudflare Pages gets a lighter homepage; local builds stay portable."""

import base64
import gzip
import json
import os
from pathlib import Path
import re
from shutil import copyfile


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "src" / "saig_receptionist_workbench_editable.html"
DIST = ROOT / "dist"
PHOTO_PATH = re.compile(r"\.\./assets/images/[\w.-]+\.(?:jpg|webp)")
MEDIA_PATH = re.compile(r"\.\./assets/(?P<folder>images|audio)/(?P<filename>[\w.-]+\.(?:jpg|webp|mp3|wav))")
MEDIA_MIME = {".jpg": "image/jpeg", ".webp": "image/webp", ".mp3": "audio/mpeg", ".wav": "audio/wav"}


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
    hosted = os.environ.get("CF_PAGES") == "1"
    inline = {}
    DIST.mkdir(exist_ok=True)

    def relative_asset(match):
        return Path(match["folder"]) / match["filename"]

    def embed_asset(match):
        relative = relative_asset(match)
        if relative not in inline:
            inline[relative] = inline_asset(ROOT / "assets" / relative, MEDIA_MIME[relative.suffix])
        return inline[relative]

    portable = MEDIA_PATH.sub(embed_asset, html).encode("utf-8")
    # Keep the original downloadable single-file guide, including photos and audio.
    (DIST / "saig_receptionist_workbench.html").write_bytes(portable)

    def publish_asset(relative):
        target = DIST / relative
        target.parent.mkdir(exist_ok=True)
        copyfile(ROOT / "assets" / relative, target)

    # Fetch the Mandarin engine on first use, not during initial page load.
    for asset in (ROOT / "assets" / "tts").rglob("*"):
        if asset.is_file() and asset.suffix != ".gz" and asset.name != "manifest.json":
            publish_asset(asset.relative_to(ROOT / "assets"))
    # Use raw dictionaries so webviews without a browser-side gzip API can speak.
    data_path = Path("tts/spellophone-0.2.1/espeak-ng-data")
    source_data = ROOT / "assets" / data_path
    public_data = DIST / data_path
    public_data.mkdir(parents=True, exist_ok=True)
    manifest = json.loads((source_data / "manifest.json").read_text(encoding="utf-8"))
    manifest["encoding"] = "identity"
    manifest["dictionaries"] = {lang: manifest["dictionaries"][lang] for lang in ("en", "cmn")}
    for entry in (manifest["core"], *manifest["dictionaries"].values()):
        compressed = entry["file"]
        entry["file"] = compressed.removesuffix(".gz") + ".bin" if not compressed.endswith(".bin.gz") else compressed.removesuffix(".gz")
        with gzip.open(source_data / compressed, "rb") as f:
            (public_data / entry["file"]).write_bytes(f.read())
    (public_data / "manifest.json").write_text(json.dumps(manifest), encoding="utf-8")

    if hosted:
        # Route only the two chat endpoints through Pages Functions, never static media.
        (DIST / "_routes.json").write_text(json.dumps({
            "version": 1, "include": ["/api/chat", "/api/chat/health"], "exclude": []
        }), encoding="utf-8")
        # Leave media as real URLs so the browser can load only what is visible or played.
        def served_asset(match):
            return "./" + relative_asset(match).as_posix()

        for relative in inline:
            publish_asset(relative)
        index = MEDIA_PATH.sub(served_asset, html).encode("utf-8")
    else:
        # The local HTTP service can already serve the built-in voice files separately.
        for relative in inline:
            if relative.parts[0] == "audio":
                publish_asset(relative)
        index = portable

    # The public HTML carries only the Git commit ID, so deployment checks can reject stale releases.
    revision = os.environ.get("CF_PAGES_COMMIT_SHA", "")
    if hosted and re.fullmatch(r"[0-9a-fA-F]{40}", revision):
        version = f'<meta name="xiaowu-revision" content="{revision.lower()}">\n'.encode("ascii")
        index = index.replace(b"</head>", version + b"</head>", 1)

    (DIST / "index.html").write_bytes(index)
    print(f"Built Wuhan guide ({len(index):,} homepage bytes; {len(portable):,} portable bytes)")


if __name__ == "__main__":
    build()
