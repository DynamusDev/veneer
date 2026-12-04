from pathlib import Path

import pytest

from veneer import detect_resources, load_spec
from veneer.loader import SpecError

FIX = Path(__file__).resolve().parents[2] / "fixtures"


@pytest.fixture
def items():
    return detect_resources(load_spec(FIX / "fastapi_items.json"))


def test_detects_items_resource_and_operations(items):
    names = {r.name for r in items.resources}
    assert "items" in names
    r = next(r for r in items.resources if r.name == "items")
    assert set(r.operations) == {"list", "create", "detail", "update", "delete"}
    assert r.operations["update"].method == "patch"
    assert r.id_param == "item_id"


def test_fields_from_detail_schema(items):
    r = next(r for r in items.resources if r.name == "items")
    f = {x.name: x for x in r.fields}
    assert f["id"].read_only and f["id"].required and f["id"].type == "integer"
    assert f["name"].required and not f["name"].nullable
    assert f["note"].type == "string" and f["note"].nullable  # anyOf [string, null]
    assert f["price"].type == "number" and f["price"].nullable  # type [number, null]
    assert f["status"].enum == ["draft", "live"]
    assert f["created"].format == "date-time"


def test_recursive_ref_is_finite_and_marked():
    spec = load_spec(FIX / "fastapi_items.json")
    parent = spec["components"]["schemas"]["Item"]["properties"]["parent"]
    assert parent["properties"]["parent"] == {"x-veneer-recursive": "#/components/schemas/Item"}


def test_unsupported_is_reported_not_dropped(items):
    joined = "\n".join(items.unsupported)
    assert "GET /items/{item_id}/comments" in joined
    assert "HEAD /health: method not mapped to a screen" in joined
    assert not any(u.startswith("GET /health") for u in items.unsupported)  # GET becomes a list screen


def test_list_fields_used_when_no_detail():
    spec = {"openapi": "3.0.3", "paths": {"/tags": {"get": {"responses": {"200": {"content": {"application/json": {"schema": {
        "type": "array", "items": {"type": "object", "properties": {"label": {"type": "string", "nullable": True}}}}}}}}}}}}
    r = detect_resources(load_spec(spec)).resources[0]
    assert [(f.name, f.nullable) for f in r.fields] == [("label", True)]


@pytest.mark.parametrize("bad", [{}, {"openapi": "2.0", "paths": {}}, {"openapi": "3.1.0"}])
def test_rejects_bad_specs(bad):
    with pytest.raises(SpecError):
        load_spec(bad)


def test_rejects_remote_ref():
    with pytest.raises(SpecError):
        load_spec({"openapi": "3.1.0", "paths": {"/x": {"get": {"responses": {"200": {"$ref": "http://evil/x"}}}}}})


def test_real_fastapi_output():
    r = detect_resources(load_spec(FIX / "fastapi_real.json"))
    assert [x.name for x in r.resources] == ["items"]
    items = r.resources[0]
    assert set(items.operations) == {"list", "create", "detail", "update", "delete"}
    f = {x.name: x for x in items.fields}
    assert f["id"].type == "integer" and f["id"].required
    assert f["note"].type == "string" and f["note"].nullable
    assert f["price"].type == "number" and f["price"].nullable
    assert f["live"].type == "boolean"
    assert r.unsupported == []


def test_to_dict_is_json_serialisable_and_camel_case():
    import json
    d = detect_resources(load_spec(FIX / "fastapi_real.json")).to_dict(title="Demo")
    json.dumps(d)
    r = d["resources"][0]
    assert d["title"] == "Demo" and r["collectionPath"] == "/items" and r["idParam"] == "item_id"
    assert {f["name"] for f in r["fields"]} == {"name", "note", "price", "live", "id"}


def test_form_fields_come_from_request_body():
    r = detect_resources(load_spec(FIX / "fastapi_real.json")).resources[0]
    assert {f.name for f in r.form_fields} == {"name", "note", "price", "live"}  # no id
    assert next(f for f in r.form_fields if f.name == "name").required


@pytest.mark.parametrize("name", ["fastapi_items", "fastapi_real", "edge_30"])
def test_matches_golden_model(name):
    import json
    spec = load_spec(FIX / f"{name}.json")
    got = detect_resources(spec).to_dict(title=spec.get("info", {}).get("title", ""))
    want = json.loads((FIX / "golden" / f"{name}.model.json").read_text())
    assert got == want  # regenerate with scripts/gen_golden.py only for intended changes
