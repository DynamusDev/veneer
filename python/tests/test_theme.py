import json
from pathlib import Path

import pytest

from veneer.theme import ThemeError, manifest_for, validate_theme

CASES = json.loads((Path(__file__).resolve().parents[2] / "fixtures" / "theme" / "cases.json").read_text())


@pytest.mark.parametrize("case", CASES["valid"], ids=lambda c: c["name"])
def test_valid_themes_are_normalised(case):
    assert validate_theme(case["input"]) == case["expected"]


@pytest.mark.parametrize("case", CASES["invalid"], ids=lambda c: c["name"])
def test_invalid_themes_are_rejected(case):
    with pytest.raises(ThemeError):
        validate_theme(case["input"])


def test_manifest_uses_theme_name_then_api_title_then_a_default():
    assert manifest_for({"name": "Acme Orders"}, "Demo API")["name"] == "Acme Orders"
    assert manifest_for(None, "Demo API")["name"] == "Demo API"
    assert manifest_for(None, "")["name"] == "App"
    assert manifest_for({"name": "A very long product name"}, "")["short_name"] == "A very long "


def test_manifest_icons_default_to_the_generic_set_and_switch_to_the_theme_icon():
    assert [i["src"] for i in manifest_for(None, "x")["icons"]] == ["icon-192.png", "icon-512.png", "icon.svg"]
    m = manifest_for({"icon": "https://cdn.example.com/i.png"}, "x")
    assert m["icons"] == [{"src": "https://cdn.example.com/i.png", "sizes": "512x512", "purpose": "any"}]
