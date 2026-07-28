#!/usr/bin/env python3
"""Set age rating for a calorie/macro tracker. Auto-corrects bool-vs-enum field
types by reading the API's TYPE errors and retrying."""
from asc import req

AID = "3dfb90e9-8727-4737-9e14-cfa1009efc92"

# Truthful answers for a calorie/macro tracker: only health & wellness is "yes".
# Enum fields use NONE; bool fields use False. We don't know every field's type
# up front, so start from a guess and let the API correct us.
attrs = {
    "alcoholTobaccoOrDrugUseOrReferences": "NONE",
    "contests": "NONE",
    "gambling": False,
    "gamblingSimulated": "NONE",
    "healthOrWellnessTopics": True,   # diet / weight tracking
    "medicalOrTreatmentInformation": "NONE",
    "messagingAndChat": False,
    "profanityOrCrudeHumor": "NONE",
    "sexualContentGraphicAndNudity": "NONE",
    "sexualContentOrNudity": "NONE",
    "horrorOrFearThemes": "NONE",
    "matureOrSuggestiveThemes": "NONE",
    "unrestrictedWebAccess": False,
    "userGeneratedContent": False,
    "violenceCartoonOrFantasy": "NONE",
    "violenceRealisticProlongedGraphicOrSadistic": "NONE",
    "violenceRealistic": "NONE",
    "gunsOrOtherWeapons": "NONE",
}

# For a wellness app the "yes" answer should be the mildest non-none. If a field
# is an enum we want NONE everywhere except health (which is bool here).
for _ in range(40):
    status, out = req("PATCH", f"/v1/ageRatingDeclarations/{AID}",
                      {"data": {"type": "ageRatingDeclarations", "id": AID, "attributes": attrs}})
    if 200 <= status < 300:
        print("OK", status, "age rating set")
        print("kidsAgeBand:", out["data"]["attributes"].get("kidsAgeBand"))
        break
    errs = out.get("errors", [])
    fixed = False
    for e in errs:
        code = e.get("code", "")
        field = e["source"]["pointer"].split("/")[-1]
        if code == "ENTITY_ERROR.ATTRIBUTE.TYPE":
            detail = e["detail"]
            attrs[field] = False if "Expected a BOOLEAN" in detail else "NONE"
            print("retype", field, "->", attrs[field])
            fixed = True
        elif code == "ENTITY_ERROR.ATTRIBUTE.REQUIRED":
            attrs[field] = False   # add as bool; type loop flips to NONE if enum
            print("add required", field, "-> False")
            fixed = True
    if not fixed:
        print("FAIL", status)
        print(out)
        break
