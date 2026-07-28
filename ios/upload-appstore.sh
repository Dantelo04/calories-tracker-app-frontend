#!/usr/bin/env bash
# One-shot: archive -> export -> validate -> upload to App Store Connect (no EAS).
# Manual signing using cert in macro-build keychain + "Macro App Store" profile.
# Usage: KEY_ID=XXXX ISSUER_ID=yyyy-... ./upload-appstore.sh
set -euo pipefail
cd "$(dirname "$0")"

: "${KEY_ID:?set KEY_ID}"
: "${ISSUER_ID:?set ISSUER_ID}"

TEAM_ID="U2YG6W9SG7"
WORKSPACE="Macro.xcworkspace"
SCHEME="Macro"
PROFILE="Macro App Store"
ARCHIVE="build/Macro.xcarchive"
EXPORT_DIR="build/export"
KEY_PATH="$HOME/.appstoreconnect/private_keys/AuthKey_${KEY_ID}.p8"
KCNAME="macro-build.keychain-db"
KCPW=buildpw

[ -f "$KEY_PATH" ] || { echo "Missing key: $KEY_PATH"; exit 1; }

# ensure build keychain unlocked + in search list
security unlock-keychain -p "$KCPW" "$KCNAME"
security list-keychains -d user -s "$KCNAME" $(security list-keychains -d user | sed s/\"//g) >/dev/null

echo "==> Archiving (manual signing, team $TEAM_ID)"
xcodebuild -workspace "$WORKSPACE" -scheme "$SCHEME" \
  -configuration Release \
  -destination 'generic/platform=iOS' \
  -archivePath "$ARCHIVE" \
  DEVELOPMENT_TEAM="$TEAM_ID" \
  CODE_SIGN_STYLE=Manual \
  CODE_SIGN_IDENTITY="Apple Distribution" \
  PROVISIONING_PROFILE_SPECIFIER="$PROFILE" \
  OTHER_CODE_SIGN_FLAGS="--keychain $KCNAME" \
  clean archive

echo "==> Exporting .ipa"
rm -rf "$EXPORT_DIR"
xcodebuild -exportArchive \
  -archivePath "$ARCHIVE" \
  -exportPath "$EXPORT_DIR" \
  -exportOptionsPlist ExportOptions.plist \
  OTHER_CODE_SIGN_FLAGS="--keychain $KCNAME"

IPA=$(ls "$EXPORT_DIR"/*.ipa | head -1)
echo "==> Validating $IPA"
xcrun altool --validate-app -f "$IPA" -t ios \
  --apiKey "$KEY_ID" --apiIssuer "$ISSUER_ID"

echo "==> Uploading to App Store Connect"
xcrun altool --upload-app -f "$IPA" -t ios \
  --apiKey "$KEY_ID" --apiIssuer "$ISSUER_ID"

echo "==> Done. App Store Connect > Food scanner - Macro > TestFlight (processing ~5-15 min)."
