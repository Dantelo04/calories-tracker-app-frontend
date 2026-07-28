#!/usr/bin/env python3
"""Upload App Store screenshots to the 6.9" set: reserve -> PUT bytes -> commit."""
import hashlib, os, sys, urllib.request
from asc import req

VER_LOC = os.environ.get("VER_LOC", "9b954a5a-84c1-427a-91e7-db96e5cc63e2")  # en-US, version 1.0
DISPLAY = os.environ.get("DISPLAY_TYPE", "APP_IPHONE_67")  # 6.9"/6.7" share this
DIR = os.environ.get("SHOT_DIR", "/tmp/macro-shots/upload")


def get_or_create_set():
    s, out = req("GET", f"/v1/appStoreVersionLocalizations/{VER_LOC}/appScreenshotSets")
    for item in out.get("data", []):
        if item["attributes"]["screenshotDisplayType"] == DISPLAY:
            print("reuse set", item["id"])
            return item["id"]
    s, out = req("POST", "/v1/appScreenshotSets", {"data": {
        "type": "appScreenshotSets",
        "attributes": {"screenshotDisplayType": DISPLAY},
        "relationships": {"appStoreVersionLocalization": {
            "data": {"type": "appStoreVersionLocalizations", "id": VER_LOC}}},
    }})
    if not (200 <= s < 300):
        print("set create FAIL", s, out); sys.exit(1)
    print("created set", out["data"]["id"])
    return out["data"]["id"]


def upload_one(set_id, path):
    name = os.path.basename(path)
    data = open(path, "rb").read()
    s, out = req("POST", "/v1/appScreenshots", {"data": {
        "type": "appScreenshots",
        "attributes": {"fileName": name, "fileSize": len(data)},
        "relationships": {"appScreenshotSet": {
            "data": {"type": "appScreenshotSets", "id": set_id}}},
    }})
    if not (200 <= s < 300):
        print("  reserve FAIL", s, out); return False
    ss_id = out["data"]["id"]
    for op in out["data"]["attributes"]["uploadOperations"]:
        chunk = data[op["offset"]:op["offset"] + op["length"]]
        r = urllib.request.Request(op["url"], data=chunk, method=op["method"])
        for h in op["requestHeaders"]:
            r.add_header(h["name"], h["value"])
        urllib.request.urlopen(r).read()
    md5 = hashlib.md5(data).hexdigest()
    s, out = req("PATCH", f"/v1/appScreenshots/{ss_id}", {"data": {
        "type": "appScreenshots", "id": ss_id,
        "attributes": {"uploaded": True, "sourceFileChecksum": md5}}})
    ok = 200 <= s < 300
    print(f"  {'OK' if ok else 'FAIL'} {name} ({len(data)} bytes)")
    if not ok:
        print(out)
    return ok


def main():
    set_id = get_or_create_set()
    files = sorted(os.path.join(DIR, f) for f in os.listdir(DIR) if f.endswith(".png"))
    ok = True
    for p in files:
        ok &= upload_one(set_id, p)
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
