import json
from pathlib import Path

import pytest

from veneer.access import AccessError, OPS, apply_allow, validate_allow, validate_auth

CASES = json.loads((Path(__file__).resolve().parents[2] / "fixtures" / "access" / "cases.json").read_text())


@pytest.mark.parametrize("c", CASES["auth_valid"], ids=lambda c: c["name"])
def test_valid_auth(c):
    assert validate_auth(c["py"]) == c["expected"]


@pytest.mark.parametrize("c", CASES["auth_invalid"], ids=lambda c: c["name"])
def test_invalid_auth(c):
    with pytest.raises(AccessError):
        validate_auth(c["py"])


def model():
    ops = {o: {"method": "get", "path": "/x"} for o in OPS}
    return {"resources": [{"name": "items", "operations": dict(ops)}, {"name": "comments", "operations": dict(ops)}]}


@pytest.mark.parametrize("c", CASES["allow_valid"], ids=lambda c: c["name"])
def test_allow_filters_operations(c):
    m = model()
    apply_allow(m, validate_allow(c["allow"]))
    assert {r["name"]: list(r["operations"]) for r in m["resources"]} == c["expected"]


@pytest.mark.parametrize("c", CASES["allow_invalid"], ids=lambda c: c["name"])
def test_invalid_allow(c):
    with pytest.raises(AccessError):
        validate_allow(c["allow"])
