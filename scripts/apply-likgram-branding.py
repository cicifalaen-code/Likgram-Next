#!/usr/bin/env python3
"""Apply Likgram identity changes to a checked-out Cherrygram source tree.

Usage:
  python3 scripts/apply-likgram-branding.py [path-to-Cherrygram]

This changes only the application ID and visible app labels. Upstream Kotlin
package names, copyright notices, and attribution are intentionally preserved.
"""
from pathlib import Path
import re
import sys

root = Path(sys.argv[1] if len(sys.argv) > 1 else "upstream/Cherrygram").resolve()
properties = root / "gradle.properties"
strings = root / "TMessagesProj/src/main/res/values/strings.xml"

for required in (properties, strings):
    if not required.is_file():
        raise SystemExit(f"Missing expected upstream file: {required}")

text = properties.read_text(encoding="utf-8")
pattern = re.compile(r"(?m)^APP_PACKAGE=.*$")
if not pattern.search(text):
    raise SystemExit("APP_PACKAGE was not found; upstream layout may have changed.")
text = pattern.sub("APP_PACKAGE=com.likgram.android", text, count=1)
properties.write_text(text, encoding="utf-8")

xml = strings.read_text(encoding="utf-8")
xml, name_count = re.subn(
    r'(<string\s+name="AppName"\s*>).*?(</string>)',
    r'\1Likgram\2',
    xml,
    count=1,
)
xml, beta_count = re.subn(
    r'(<string\s+name="AppNameBeta"\s*>).*?(</string>)',
    r'\1Likgram Beta\2',
    xml,
    count=1,
)
if name_count != 1 or beta_count != 1:
    raise SystemExit("Expected AppName and AppNameBeta strings were not both found.")
strings.write_text(xml, encoding="utf-8")

(root / "LIKGRAM_BRANDING.md").write_text(
    "# Likgram branding overlay\n\n"
    "This working tree has the Likgram application ID (com.likgram.android) "
    "and app labels applied by the overlay in Likgram-Next. Cherrygram "
    "copyright and license notices are intentionally preserved.\n",
    encoding="utf-8",
)
print("Likgram branding applied: com.likgram.android / Likgram")
