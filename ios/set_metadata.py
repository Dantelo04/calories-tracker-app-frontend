#!/usr/bin/env python3
"""One-shot: set categories + marketing copy + URLs on the Macro listing."""
import sys
from asc import req

APP_INFO = "3dfb90e9-8727-4737-9e14-cfa1009efc92"
APP_INFO_LOC = "0bf2bb6b-dca6-4a1d-9fa7-428c930b4fe8"   # en-US
VER_LOC = "9b954a5a-84c1-427a-91e7-db96e5cc63e2"        # en-US, version 1.0

SUPPORT_URL = "https://macro-back.up.railway.app/support"
PRIVACY_URL = "https://macro-back.up.railway.app/privacy"

SUBTITLE = "Snap food, track macros"  # <=30
KEYWORDS = "calorie counter,macro tracker,food scanner,cutting,bodybuilding,protein,diet,weight loss,fitness"  # <=100
PROMO = ("Snap a photo of your meal for instant calories and macros. Built for cutting and "
         "bodybuilding: hit your protein, keep your streak, stay on plan.")  # <=170

DESCRIPTION = """Stop guessing your macros. Macro turns your phone camera into a calorie and macro tracker built for people who actually care about hitting their numbers.

Snap a photo of your food and Macro estimates the calories, protein, carbs, and fat in seconds. Confirm, log, and move on. No tedious database searching, no fiddly portion math.

WHY MACRO
- Photo logging: point, shoot, and get instant macro estimates for your meal.
- Built for cutting: dialed in for bodybuilders and anyone tracking a deficit who lives and dies by protein.
- Daily macro targets: set your goal and Macro computes the calories and macros you need each day.
- Streaks: log every day and build a streak that keeps you consistent.
- Weight tracking: log your bodyweight and watch the trend, with targets that adapt as you go.
- Barcode scan: scan packaged foods for fast, accurate entry.

WHO IT'S FOR
Bodybuilders on a cut, lifters chasing a protein goal, and anyone who wants calorie tracking that takes seconds instead of minutes.

Estimates are for informational purposes and are not medical or dietary advice.

Subscription unlocks unlimited photo logging. Your privacy matters: see our policy at https://macro-back.up.railway.app/privacy"""


def patch(path, body, label):
    status, out = req("PATCH", path, body)
    ok = 200 <= status < 300
    print(f"[{'OK' if ok else 'FAIL'} {status}] {label}")
    if not ok:
        print(out)
    return ok


def main():
    ok = True
    # 1. Categories on appInfo
    ok &= patch(f"/v1/appInfos/{APP_INFO}", {
        "data": {"type": "appInfos", "id": APP_INFO, "relationships": {
            "primaryCategory": {"data": {"type": "appCategories", "id": "HEALTH_AND_FITNESS"}},
            "secondaryCategory": {"data": {"type": "appCategories", "id": "FOOD_AND_DRINK"}},
        }}}, "categories -> Health & Fitness / Food & Drink")

    # 2. Subtitle + privacy URL on appInfo localization
    ok &= patch(f"/v1/appInfoLocalizations/{APP_INFO_LOC}", {
        "data": {"type": "appInfoLocalizations", "id": APP_INFO_LOC, "attributes": {
            "subtitle": SUBTITLE, "privacyPolicyUrl": PRIVACY_URL,
        }}}, "subtitle + privacyPolicyUrl")

    # 3. Description / keywords / promo / support URL on version localization
    ok &= patch(f"/v1/appStoreVersionLocalizations/{VER_LOC}", {
        "data": {"type": "appStoreVersionLocalizations", "id": VER_LOC, "attributes": {
            "description": DESCRIPTION, "keywords": KEYWORDS,
            "promotionalText": PROMO, "supportUrl": SUPPORT_URL,
        }}}, "description / keywords / promo / supportUrl")

    print("\nkeywords len:", len(KEYWORDS), " subtitle len:", len(SUBTITLE), " promo len:", len(PROMO))
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
