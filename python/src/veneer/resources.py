"""Turn a resolved OpenAPI document into a resource model (the UI's input)."""
from __future__ import annotations

import re
from dataclasses import dataclass, field
from typing import Any

_ITEM = re.compile(r"^(?P<col>/[^{}]+?)/\{(?P<param>[^{}]+)\}$")
# One level of nesting: /parents/{pid}/children and /parents/{pid}/children/{cid}
_NESTED_COL = re.compile(r"^(?P<parent>/[^{}]+?)/\{(?P<param>[^{}]+)\}(?P<child>/[^{}]+)$")
_NESTED_ITEM = re.compile(r"^(?P<parent>/[^{}]+?)/\{(?P<param>[^{}]+)\}(?P<child>/[^{}]+)/\{(?P<cid>[^{}]+)\}$")
_METHODS = ("get", "post", "put", "patch", "delete", "head", "options", "trace")


@dataclass
class Field:
    name: str
    type: str  # string | integer | number | boolean | object | array | unknown
    required: bool = False
    nullable: bool = False
    read_only: bool = False
    format: str | None = None
    enum: list | None = None


@dataclass
class Operation:
    method: str
    path: str


@dataclass
class Resource:
    name: str
    collection_path: str
    item_path: str | None = None
    id_param: str | None = None
    operations: dict[str, Operation] = field(default_factory=dict)  # list/create/detail/update/delete
    fields: list[Field] = field(default_factory=list)  # read model (list / detail)
    form_fields: list[Field] = field(default_factory=list)  # write model (create / update body)
    parent: dict | None = None  # {"name": parent resource, "param": path parameter holding the parent id}
    pagination: dict | None = None  # see _pagination_for
    search: dict | None = None  # {"param": name of a string query parameter used for free-text search}


@dataclass
class Resources:
    resources: list[Resource] = field(default_factory=list)
    unsupported: list[str] = field(default_factory=list)  # "METHOD /path: reason"

    def to_dict(self, title: str = "") -> dict:
        """JSON shape consumed by the UI bundle (camelCase)."""
        return {
            "title": title,
            "resources": [
                {
                    "name": r.name,
                    "collectionPath": r.collection_path,
                    "itemPath": r.item_path,
                    "idParam": r.id_param,
                    "parent": r.parent,
                    "pagination": r.pagination,
                    "search": r.search,
                    "operations": {k: {"method": o.method, "path": o.path} for k, o in r.operations.items()},
                    "fields": [_field_dict(f) for f in r.fields],
                    "formFields": [_field_dict(f) for f in r.form_fields],
                }
                for r in self.resources
            ],
            "unsupported": self.unsupported,
        }


def _field_dict(f: "Field") -> dict:
    return {"name": f.name, "type": f.type, "required": f.required, "nullable": f.nullable,
            "readOnly": f.read_only, "format": f.format, "enum": f.enum}


def detect_resources(spec: dict) -> Resources:
    out = Resources()
    paths: dict[str, dict] = spec.get("paths", {})
    by_col: dict[str, Resource] = {}

    for path, item in paths.items():
        if _ITEM.match(path):
            continue
        if "{" in path:
            continue  # nested paths are handled after the top-level resources exist
        res = by_col.setdefault(path, Resource(name=path.strip("/").split("/")[-1] or "root", collection_path=path))
        if "get" in item:
            res.operations["list"] = Operation("get", path)
        if "post" in item:
            res.operations["create"] = Operation("post", path)
        _note_other(out, path, item, {"get", "post"})

    for path, item in paths.items():
        m = _ITEM.match(path)
        if not m:
            continue
        res = by_col.get(m["col"])
        if res is None:
            _note_all(out, path, item, "item path without a collection path")
            continue
        if "{" in m["col"]:
            _note_all(out, path, item, "nested or unrecognised path shape")
            continue
        res.item_path, res.id_param = path, m["param"]
        for method, op in (("get", "detail"), ("put", "update"), ("patch", "update"), ("delete", "delete")):
            if method in item and op not in res.operations:
                res.operations[op] = Operation(method, path)
        _note_other(out, path, item, {"get", "put", "patch", "delete"})

    children: dict[str, Resource] = {}
    templated = [(p, i) for p, i in paths.items() if "{" in p and not _ITEM.match(p)]
    for path, item in templated:  # 3a: nested collections
        m = _NESTED_COL.match(path)
        if not m or _NESTED_ITEM.match(path):
            continue
        parent = by_col.get(m["parent"])
        if parent is None or not parent.operations or parent.item_path is None:
            _note_all(out, path, item, "nested path without a matching parent resource")
            continue
        res = Resource(name=m["child"].strip("/"), collection_path=path,
                       parent={"name": parent.name, "param": m["param"]})
        if "get" in item:
            res.operations["list"] = Operation("get", path)
        if "post" in item:
            res.operations["create"] = Operation("post", path)
        _note_other(out, path, item, {"get", "post"})
        children[path] = res
    for path, item in templated:  # 3b: nested items
        m = _NESTED_ITEM.match(path)
        if not m:
            continue
        res = children.get(f"{m['parent']}/{{{m['param']}}}{m['child']}")
        if res is None:
            _note_all(out, path, item, "nested path without a matching parent resource")
            continue
        res.item_path, res.id_param = path, m["cid"]
        for method, op in (("get", "detail"), ("put", "update"), ("patch", "update"), ("delete", "delete")):
            if method in item and op not in res.operations:
                res.operations[op] = Operation(method, path)
        _note_other(out, path, item, {"get", "put", "patch", "delete"})
    for path, item in templated:  # 3c: everything else
        if not _NESTED_COL.match(path) and not _NESTED_ITEM.match(path):
            _note_all(out, path, item, "nested or unrecognised path shape")

    for res in [*by_col.values(), *children.values()]:
        if not res.operations:
            continue
        res.fields = _fields_for(res, paths)
        res.form_fields = _form_fields_for(res, paths)
        res.pagination = _pagination_for(res, paths)
        res.search = _search_for(res, paths)
        out.resources.append(res)
    return out


def _note_all(out: Resources, path: str, item: dict, reason: str) -> None:
    for m in _METHODS:
        if m in item:
            out.unsupported.append(f"{m.upper()} {path}: {reason}")


def _note_other(out: Resources, path: str, item: dict, handled: set[str]) -> None:
    for m in _METHODS:
        if m in item and m not in handled:
            out.unsupported.append(f"{m.upper()} {path}: method not mapped to a screen")


def _json_schema(op: dict, where: str) -> dict | None:
    if where == "request":
        content = (op.get("requestBody") or {}).get("content", {})
    else:
        responses = op.get("responses", {})
        ok = next((responses[c] for c in ("200", "201", "default") if c in responses), {})
        content = ok.get("content", {})
    return (content.get("application/json") or {}).get("schema")


def _item_schema(schema: dict | None) -> dict | None:
    """From a list response, get the schema of one element (plain array or wrapped)."""
    if not schema:
        return None
    if schema.get("type") == "array":
        return schema.get("items")
    for prop in (schema.get("properties") or {}).values():
        if isinstance(prop, dict) and prop.get("type") == "array":
            return prop.get("items")
    return None


def _fields_for(res: Resource, paths: dict) -> list[Field]:
    candidates: list[dict | None] = []
    if "detail" in res.operations:
        candidates.append(_json_schema(paths[res.item_path]["get"], "response"))
    if "list" in res.operations:
        candidates.append(_item_schema(_json_schema(paths[res.collection_path]["get"], "response")))
    if "create" in res.operations:
        candidates.append(_json_schema(paths[res.collection_path]["post"], "request"))
    for schema in candidates:
        if schema and schema.get("properties"):
            return _schema_fields(schema)
    return []


_PAGE_SIZE_NAMES = ("size", "page_size", "per_page", "limit", "pageSize", "perPage")


def _pagination_for(res: Resource, paths: dict) -> dict | None:
    """Detect server-side pagination from the list operation's query parameters.

    Offset style: ``limit`` + (``offset`` | ``skip``).  Page style: ``page`` + a size parameter.
    Returns {"style", "sizeParam", "cursorParam", "base", "defaultSize", "maxSize"} or None.
    """
    if "list" not in res.operations:
        return None
    op = paths[res.collection_path].get("get", {})
    params = {p["name"]: p for p in op.get("parameters", []) if isinstance(p, dict) and p.get("in") == "query" and "name" in p}

    def num(param: dict, key: str):
        v = (param.get("schema") or {}).get(key)
        return v if isinstance(v, int) and not isinstance(v, bool) else None

    cursor = next((n for n in ("offset", "skip") if n in params), None)
    if "limit" in params and cursor:
        size, style, base = "limit", "offset", 0
    else:
        size = next((n for n in _PAGE_SIZE_NAMES if n in params), None)
        if "page" not in params or size is None:
            return None
        cursor, style = "page", "page"
        base = num(params["page"], "minimum")
        base = base if base in (0, 1) else 1
    return {"style": style, "sizeParam": size, "cursorParam": cursor, "base": base,
            "defaultSize": num(params[size], "default"), "maxSize": num(params[size], "maximum")}


_SEARCH_NAMES = ("q", "search", "query")


def _is_stringy(schema: dict) -> bool:
    """string, or an Optional string as FastAPI emits it (anyOf / oneOf with a string branch)."""
    if schema.get("type") == "string":
        return True
    return any(isinstance(o, dict) and o.get("type") == "string"
               for key in ("anyOf", "oneOf") for o in schema.get(key, []))


def _search_for(res: Resource, paths: dict) -> dict | None:
    """A free-text search parameter on the list operation: ``q``, ``search`` or ``query`` (string, in the query)."""
    if "list" not in res.operations:
        return None
    op = paths[res.collection_path].get("get", {})
    params = {p["name"]: p for p in op.get("parameters", []) if isinstance(p, dict) and p.get("in") == "query" and "name" in p}
    for name in _SEARCH_NAMES:
        if name in params and _is_stringy(params[name].get("schema") or {}):
            return {"param": name}
    return None


def _form_fields_for(res: Resource, paths: dict) -> list[Field]:
    bodies = []
    if "create" in res.operations:
        bodies.append(_json_schema(paths[res.collection_path]["post"], "request"))
    if "update" in res.operations:
        op = res.operations["update"]
        bodies.append(_json_schema(paths[res.item_path][op.method], "request"))
    for schema in bodies:
        if schema and schema.get("properties"):
            return [f for f in _schema_fields(schema) if not f.read_only]
    return []


def _schema_fields(schema: dict) -> list[Field]:
    required = set(schema.get("required", []))
    return [_field(name, s if isinstance(s, dict) else {}, name in required)
            for name, s in schema.get("properties", {}).items()]


def _field(name: str, s: dict, required: bool) -> Field:
    nullable = bool(s.get("nullable"))
    t: Any = s.get("type")
    for key in ("anyOf", "oneOf"):  # FastAPI / OpenAPI 3.1 optional fields
        if key in s:
            kinds = [o for o in s[key] if isinstance(o, dict)]
            non_null = [o for o in kinds if o.get("type") != "null"]
            nullable = nullable or len(non_null) != len(kinds)
            if len(non_null) == 1:
                s = {**non_null[0], **{k: v for k, v in s.items() if k not in ("anyOf", "oneOf")}}
                t = s.get("type")
            else:
                t = None
            break
    if isinstance(t, list):  # 3.1: ["string", "null"]
        nullable = nullable or "null" in t
        rest = [x for x in t if x != "null"]
        t = rest[0] if len(rest) == 1 else None
    return Field(
        name=name,
        type=t if isinstance(t, str) else "unknown",
        required=required,
        nullable=nullable,
        read_only=bool(s.get("readOnly")),
        format=s.get("format"),
        enum=s.get("enum"),
    )
