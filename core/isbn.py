"""
Comic Radar OS - ISBN & ASIN Validation and Translation Core (core/isbn.py)
Provides mathematical check digit calculations (Modulo 11 for ISBN-10, Modulo 10
alternating weights for ISBN-13), bi-directional translation, URL extraction,
and pre-search validation.
"""
import re
from typing import Optional, Tuple, Dict, Any


def extract_identifier_from_url(url: str) -> str:
    """Extracts ASIN or ISBN from an Amazon product URL if present."""
    match = re.search(r'/(?:dp|product|gp/product)/([A-Za-z0-9]{10,13})', url)
    if match:
        return match.group(1)
    return url


def clean_identifier(raw: str) -> str:
    """Strips URLs, whitespace, hyphens, and common prefixes."""
    if not raw:
        return ""
    text = raw.strip()
    text = extract_identifier_from_url(text)
    # Strip common prefixes like 'ISBN:', 'ISBN-13:', 'ASIN:'
    text = re.sub(r'^(?:ISBN(?:-1[03])?|ASIN)\s*[:#-]?\s*', '', text, flags=re.IGNORECASE)
    # Strip all hyphens, spaces, and formatting characters
    cleaned = re.sub(r'[^A-Za-z0-9]', '', text).upper()
    return cleaned


def calculate_isbn10_checksum(digits9: str) -> str:
    """
    Computes the ISBN-10 Modulo 11 check digit for the first 9 digits.
    Weights: 10 down to 2.
    """
    if len(digits9) != 9 or not digits9.isdigit():
        return ""
    total = sum(int(d) * (10 - i) for i, d in enumerate(digits9))
    remainder = (11 - (total % 11)) % 11
    return "X" if remainder == 10 else str(remainder)


def calculate_isbn13_checksum(digits12: str) -> str:
    """
    Computes the ISBN-13 Modulo 10 check digit for the first 12 digits.
    Alternating weights: 1, 3, 1, 3...
    """
    if len(digits12) != 12 or not digits12.isdigit():
        return ""
    total = sum(int(d) * (1 if i % 2 == 0 else 3) for i, d in enumerate(digits12))
    remainder = (10 - (total % 10)) % 10
    return str(remainder)


def validate_isbn10(clean_id: str) -> Tuple[bool, str, str]:
    """Validates an ISBN-10 string using Modulo 11."""
    if len(clean_id) != 10:
        return False, "", "ISBN-10 must be exactly 10 characters."
    if not clean_id[:9].isdigit():
        return False, "", "First 9 characters of ISBN-10 must be numeric digits."
    
    last_char = clean_id[9]
    if not (last_char.isdigit() or last_char == "X"):
        return False, "", "Check digit of ISBN-10 must be a digit (0-9) or 'X'."
    
    expected = calculate_isbn10_checksum(clean_id[:9])
    if last_char == expected:
        return True, expected, "Valid ISBN-10"
    return False, expected, f"Invalid checksum: expected '{expected}', found '{last_char}'"


def validate_isbn13(clean_id: str) -> Tuple[bool, str, str]:
    """Validates an ISBN-13 string using Modulo 10 with alternating weights."""
    if len(clean_id) != 13:
        return False, "", "ISBN-13 must be exactly 13 digits."
    if not clean_id.isdigit():
        return False, "", "ISBN-13 must contain digits only."
    
    expected = calculate_isbn13_checksum(clean_id[:12])
    actual = clean_id[12]
    if actual == expected:
        return True, expected, "Valid ISBN-13"
    return False, expected, f"Invalid checksum: expected '{expected}', found '{actual}'"


def isbn13_to_isbn10(clean_isbn13: str) -> Optional[str]:
    """
    Converts a valid 978-prefix ISBN-13 into its canonical 10-character ISBN-10 (Amazon ASIN).
    """
    if len(clean_isbn13) == 13 and clean_isbn13.startswith("978"):
        core9 = clean_isbn13[3:12]
        check = calculate_isbn10_checksum(core9)
        return f"{core9}{check}"
    return None


def isbn10_to_isbn13(clean_isbn10: str) -> Optional[str]:
    """
    Converts a 10-character ISBN-10 into its 13-digit EAN-13 representation with a 978 prefix.
    """
    if len(clean_isbn10) == 10 and clean_isbn10[:9].isdigit():
        core12 = f"978{clean_isbn10[:9]}"
        check = calculate_isbn13_checksum(core12)
        return f"{core12}{check}"
    return None


def format_isbn13(clean_isbn13: str) -> str:
    """Formats an ISBN-13 into standard hyphenated representation (e.g. 978-1-63849-365-5)."""
    if len(clean_isbn13) == 13 and clean_isbn13.isdigit():
        # Standard 978-prefix hyphenation pattern: Prefix - Registration Group - Registrant - Publication - Check
        return f"{clean_isbn13[:3]}-{clean_isbn13[3]}-{clean_isbn13[4:9]}-{clean_isbn13[9:12]}-{clean_isbn13[12]}"
    return clean_isbn13


def resolve_comic_identifier(raw: str) -> Dict[str, Any]:
    """
    Analyzes, validates, and normalizes any input string (ASIN, ISBN-10, ISBN-13, or URL).
    Returns normalized target ASIN for Amazon lookup, corresponding ISBNs, and error diagnostics.
    """
    clean_id = clean_identifier(raw)
    if not clean_id:
        return {
            "valid": False,
            "type": "EMPTY",
            "clean_id": "",
            "target_asin": "",
            "isbn10": None,
            "isbn13": None,
            "isbn13_formatted": None,
            "expected_check": "",
            "error": "No identifier provided."
        }

    # 1. Test for ISBN-13
    if len(clean_id) == 13 and clean_id.isdigit():
        is_valid, expected, msg = validate_isbn13(clean_id)
        if is_valid:
            isbn10 = isbn13_to_isbn10(clean_id)
            target = isbn10 if isbn10 else clean_id
            return {
                "valid": True,
                "type": "ISBN-13",
                "clean_id": clean_id,
                "target_asin": target,
                "isbn10": isbn10,
                "isbn13": clean_id,
                "isbn13_formatted": format_isbn13(clean_id),
                "expected_check": expected,
                "error": None
            }
        else:
            return {
                "valid": False,
                "type": "ISBN-13",
                "clean_id": clean_id,
                "target_asin": "",
                "isbn10": None,
                "isbn13": clean_id,
                "isbn13_formatted": None,
                "expected_check": expected,
                "error": msg
            }

    # 2. Test for ISBN-10
    if len(clean_id) == 10 and clean_id[:9].isdigit() and (clean_id[9].isdigit() or clean_id[9] == "X"):
        is_valid, expected, msg = validate_isbn10(clean_id)
        if is_valid:
            isbn13 = isbn10_to_isbn13(clean_id)
            return {
                "valid": True,
                "type": "ISBN-10",
                "clean_id": clean_id,
                "target_asin": clean_id,
                "isbn10": clean_id,
                "isbn13": isbn13,
                "isbn13_formatted": format_isbn13(isbn13) if isbn13 else None,
                "expected_check": expected,
                "error": None
            }
        else:
            return {
                "valid": False,
                "type": "ISBN-10",
                "clean_id": clean_id,
                "target_asin": "",
                "isbn10": clean_id,
                "isbn13": None,
                "isbn13_formatted": None,
                "expected_check": expected,
                "error": msg
            }

    # 3. Test for Standard Amazon ASIN (e.g. B0... for Kindle/Digital Comics or general 10-char alphanumeric)
    if len(clean_id) == 10 and re.match(r'^[B0-9][A-Z0-9]{9}$', clean_id):
        return {
            "valid": True,
            "type": "ASIN",
            "clean_id": clean_id,
            "target_asin": clean_id,
            "isbn10": None,
            "isbn13": None,
            "isbn13_formatted": None,
            "expected_check": "",
            "error": None
        }

    # 4. Unknown / Malformed
    return {
        "valid": False,
        "type": "UNKNOWN",
        "clean_id": clean_id,
        "target_asin": clean_id,
        "isbn10": None,
        "isbn13": None,
        "isbn13_formatted": None,
        "expected_check": "",
        "error": f"Unrecognized identifier '{clean_id}'. Please provide a 10-digit ASIN/ISBN-10 or 13-digit ISBN-13."
    }
