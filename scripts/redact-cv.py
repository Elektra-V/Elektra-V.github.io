#!/usr/bin/env python3
"""Redact the phone number from the header line of the CV PDF.

Removes the phone number and both adjacent bullet separators from the page
content stream (so the number is gone from the text layer too) and puts a
single bullet between "Germany" and the email address.

Usage: python scripts/redact-cv.py input.pdf output.pdf
Requires: pip install pypdf

Note: the replacement targets the TJ text-showing array emitted by pdfTeX for
the header line of Vedika_CV.pdf. If a future CV changes that line, update the
PATTERN below.
"""
import re
import sys

from pypdf import PdfReader, PdfWriter
from pypdf.generic import DecodedStreamObject

# Matches: bullet · phone (+49 176 67324233) · bullet, with surrounding kerning.
PATTERN = re.compile(
    rb"-?\d+\(\\225\)"          # first bullet
    rb"-?\d+\(\+49\)"           # +49
    rb"-?\d+\(176\)"            # 176
    rb"-?\d+\(67324233\)"       # 67324233
    rb"-?\d+\(\\225\)"          # second bullet
    rb"-?\d+"                   # kerning before "contact"
)
REPLACEMENT = rb"-1000(\\225)-1000"  # one centred bullet with equal spacing


def main() -> int:
    if len(sys.argv) != 3:
        print("usage: redact-cv.py input.pdf output.pdf", file=sys.stderr)
        return 1
    src, dst = sys.argv[1], sys.argv[2]

    reader = PdfReader(src)
    writer = PdfWriter()
    for page in reader.pages:
        writer.add_page(page)

    page = writer.pages[0]
    content = page.get_contents().get_data()
    matches = PATTERN.findall(content)
    if len(matches) != 1:
        print(f"expected exactly one header phone pattern, found {len(matches)}", file=sys.stderr)
        return 2

    redacted = PATTERN.sub(REPLACEMENT, content)
    stream = DecodedStreamObject()
    stream.set_data(redacted)
    page.replace_contents(stream)

    # Metadata: keep Title/Author, drop nothing else phone-related (there is none).
    writer.add_metadata(reader.metadata or {})

    with open(dst, "wb") as fh:
        writer.write(fh)

    # Verify across all pages of the written file.
    check = PdfReader(dst)
    all_text = b"".join((p.get_contents().get_data() if p.get_contents() else b"") for p in check.pages)
    for needle in (b"67324233", b"+49", b"176 67324233"):
        if needle in all_text:
            print(f"ERROR: {needle!r} still present in content streams", file=sys.stderr)
            return 3
    print(f"wrote {dst} ({len(check.pages)} pages); phone number removed from text layer")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
