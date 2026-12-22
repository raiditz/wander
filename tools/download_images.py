#!/usr/bin/env python3
"""
Wander Commons image collector
Downloads up to 3 high-resolution, openly licensed Wikimedia Commons images
for each destination in destinations_manifest.csv.

Usage:
  python -m pip install requests
  python download_images.py

The script saves original-resolution files where practical, records file-level
licence/author/source metadata, and never assumes all Commons files share one licence.
Review every attribution and licence before publishing.
"""
import csv, json, os, re, sys, time
from pathlib import Path
from urllib.parse import urlparse
import requests

ROOT = Path(__file__).resolve().parent
MANIFEST = ROOT / "destinations_manifest.csv"
IMAGE_ROOT = ROOT.parent / "public" / "images"
OUT_CSV = ROOT / "image_attribution.csv"
USER_AGENT = "WanderDestinationCollector/1.0 (personal research; set a real contact email in this script)"
API = "https://commons.wikimedia.org/w/api.php"
TARGET_PER_PLACE = 3
MIN_WIDTH = 1400
MAX_BYTES = 25 * 1024 * 1024
ALLOWED_LICENSE_HINTS = (
    "cc0", "cc by", "cc by-sa", "public domain", "pd-",
    "public-domain", "copyrighted free use"
)

session = requests.Session()
session.headers.update({"User-Agent": USER_AGENT})

def clean_html(value):
    if not value:
        return ""
    value = re.sub(r"<[^>]+>", " ", str(value))
    return re.sub(r"\s+", " ", value).strip()

def safe_ext(url, mime):
    ext = os.path.splitext(urlparse(url).path)[1].lower()
    if ext in (".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff"):
        return ".jpg" if ext == ".jpeg" else ext
    return {"image/jpeg": ".jpg", "image/png": ".png",
            "image/webp": ".webp", "image/tiff": ".tif"}.get(mime, ".jpg")

def api_get(params):
    params = dict(params)
    params["format"] = "json"
    response = session.get(API, params=params, timeout=45)
    response.raise_for_status()
    data = response.json()
    if "error" in data:
        raise RuntimeError(data["error"])
    return data

def search_files(destination):
    data = api_get({
        "action": "query", "list": "search", "srnamespace": 6,
        "srsearch": f'"{destination}"', "srlimit": 35
    })
    return [x["title"] for x in data.get("query", {}).get("search", [])]

def get_infos(titles):
    if not titles:
        return []
    data = api_get({
        "action": "query", "prop": "imageinfo",
        "titles": "|".join(titles[:50]),
        "iiprop": "url|size|mime|extmetadata",
        "iiurlwidth": 2200
    })
    pages = data.get("query", {}).get("pages", {})
    return [p for p in pages.values() if p.get("imageinfo")]

def get_meta(info, key):
    return clean_html(info.get("extmetadata", {}).get(key, {}).get("value", ""))

def allowed(info):
    lic = (get_meta(info, "LicenseShortName") + " " +
           get_meta(info, "UsageTerms")).lower()
    return any(h in lic for h in ALLOWED_LICENSE_HINTS)

def main():
    with MANIFEST.open(encoding="utf-8-sig", newline="") as f:
        destinations = list(csv.DictReader(f))
    attribution_rows = []
    downloaded_total = 0
    failed = []

    for n, dest in enumerate(destinations, 1):
        country_dir = IMAGE_ROOT / dest["country_folder"] / dest["destination_folder"]
        country_dir.mkdir(parents=True, exist_ok=True)
        existing = sorted(country_dir.glob("image_*"))
        if len(existing) >= TARGET_PER_PLACE:
            print(f"[{n}/{len(destinations)}] Already complete: {dest['destination']}")
            continue

        print(f"[{n}/{len(destinations)}] Searching: {dest['destination']}")
        try:
            titles = search_files(dest["destination"])
            infos = get_infos(titles)
            candidates = []
            for page in infos:
                ii = page["imageinfo"][0]
                if not allowed(ii):
                    continue
                if ii.get("width", 0) < MIN_WIDTH:
                    continue
                if ii.get("size", MAX_BYTES + 1) > MAX_BYTES:
                    continue
                if not ii.get("url") or not ii.get("descriptionurl"):
                    continue
                candidates.append((page, ii))

            saved = 0
            for page, ii in candidates:
                if saved >= TARGET_PER_PLACE:
                    break
                ext = safe_ext(ii["url"], ii.get("mime", ""))
                filename = f"image_{saved+1}{ext}"
                target = country_dir / filename
                if target.exists():
                    saved += 1
                    continue
                try:
                    r = session.get(ii["url"], timeout=90, stream=True)
                    r.raise_for_status()
                    content_length = int(r.headers.get("content-length", "0") or 0)
                    if content_length > MAX_BYTES:
                        continue
                    total = 0
                    with target.open("wb") as out:
                        for chunk in r.iter_content(1024 * 256):
                            if not chunk:
                                continue
                            total += len(chunk)
                            if total > MAX_BYTES:
                                break
                            out.write(chunk)
                    if total > MAX_BYTES or total == 0:
                        target.unlink(missing_ok=True)
                        continue
                except Exception:
                    target.unlink(missing_ok=True)
                    continue

                extmeta = ii.get("extmetadata", {})
                attribution_rows.append({
                    "country": dest["country"],
                    "destination": dest["destination"],
                    "local_filename": str(target.relative_to(ROOT.parent)).replace("\\\\", "/"),
                    "commons_file_title": page["title"],
                    "creator_artist": get_meta(extmeta, "Artist"),
                    "credit": get_meta(extmeta, "Credit"),
                    "license": get_meta(extmeta, "LicenseShortName"),
                    "license_url": get_meta(extmeta, "LicenseUrl"),
                    "source_file_page": ii.get("descriptionurl", ""),
                    "original_image_url": ii.get("url", ""),
                    "width_px": ii.get("width", ""),
                    "height_px": ii.get("height", ""),
                    "file_size_bytes": total,
                    "description": get_meta(extmeta, "ImageDescription"),
                    "date_original": get_meta(extmeta, "DateTimeOriginal")
                })
                saved += 1
                downloaded_total += 1
                time.sleep(0.15)

            if saved < TARGET_PER_PLACE:
                failed.append((dest["country"], dest["destination"], saved))
                print(f"  Only found/downloaded {saved}/{TARGET_PER_PLACE}; review manually.")
            else:
                print("  Downloaded 3 images.")
        except Exception as e:
            failed.append((dest["country"], dest["destination"], 0))
            print(f"  ERROR: {e}")
        time.sleep(0.25)

        # Save progress after each destination so an interrupted run can be resumed.
        if attribution_rows:
            write_attribution(attribution_rows)

    write_attribution(attribution_rows)
    report = {
        "destinations_in_manifest": len(destinations),
        "images_downloaded_this_run": downloaded_total,
        "destinations_needing_manual_review": [
            {"country": c, "destination": d, "images_found": k}
            for c, d, k in failed
        ],
        "note": "Search results and licence metadata must be checked before commercial publication."
    }
    (ROOT / "download_report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report, indent=2))

def write_attribution(rows):
    if not rows:
        return
    fields = list(rows[0].keys())
    with OUT_CSV.open("w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        w.writerows(rows)

if __name__ == "__main__":
    main()
