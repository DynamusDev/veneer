"""Load an OpenAPI document (3.0 / 3.1, JSON) and resolve local $refs."""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any


class SpecError(ValueError):
    pass


def load_spec(source: str | Path | dict) -> dict:
    """Return the spec with every local ``#/...`` $ref replaced by its target.

    Recursive references are cut at the second visit and replaced by
    ``{"x-veneer-recursive": "<ref>"}`` so the result is always finite.
    """
    if isinstance(source, dict):
        spec = source
    else:
        try:
            spec = json.loads(Path(source).read_text(encoding="utf-8"))
        except json.JSONDecodeError as e:
            raise SpecError(f"not valid JSON: {e}") from e
    version = str(spec.get("openapi", ""))
    if not version.startswith("3."):
        raise SpecError(f"unsupported or missing 'openapi' version: {version!r}")
    if "paths" not in spec:
        raise SpecError("spec has no 'paths'")
    return _resolve(spec, spec, ())


def _lookup(root: dict, ref: str) -> Any:
    if not ref.startswith("#/"):
        raise SpecError(f"only local $ref is supported, got {ref!r}")
    node: Any = root
    for part in ref[2:].split("/"):
        part = part.replace("~1", "/").replace("~0", "~")
        try:
            node = node[part]
        except (KeyError, TypeError) as e:
            raise SpecError(f"unresolvable $ref {ref!r}") from e
    return node


def _resolve(node: Any, root: dict, stack: tuple[str, ...]) -> Any:
    if isinstance(node, list):
        return [_resolve(n, root, stack) for n in node]
    if not isinstance(node, dict):
        return node
    ref = node.get("$ref")
    if isinstance(ref, str):
        if ref in stack:
            return {"x-veneer-recursive": ref}
        return _resolve(_lookup(root, ref), root, stack + (ref,))
    return {k: _resolve(v, root, stack) for k, v in node.items()}
