# Draft: FastAPI issue (NOT filed — needs the founder's decision)

Checked 2026-12-04: a public GitHub search in fastapi/fastapi and open-telemetry/opentelemetry-python found no matching issue. A search can miss things; look again right before filing.

---

**Title:** Every request returns 500 with opentelemetry-api 1.46.0: `TypeError: get_logger() takes 1 positional argument but 3 positional arguments ...`

**Versions:** fastapi 0.165.1, opentelemetry-api 1.46.0, starlette 1.10.0, uvicorn 0.55.0. Reproduced on Python 3.12.13 and 3.15.2 in clean virtualenvs.

**Reproduction** (clean venv, nothing configured for telemetry):
```bash
python -m venv v && v/bin/pip install fastapi uvicorn   # resolves opentelemetry-api 1.46.0
```
```python
# app.py
from fastapi import FastAPI
app = FastAPI()

@app.get("/")
def root():
    return {"ok": True}
```
```bash
v/bin/uvicorn app:app &
curl -i http://127.0.0.1:8000/     # HTTP 500
```

**Traceback (tail):**
```
  File ".../fastapi/telemetry/_asgi.py", line 332, in __call__
    logger=_logs.get_logger(
        "fastapi",
        __version__,
        config["logger_provider"],
        schema_url=_SCHEMA_URL,
    )
TypeError: get_logger() takes 1 positional argument but 3 positional arguments (and 1 keyword-only argument) were given
```

**What I found**
- `fastapi` declares `opentelemetry-api>=1.44.0` (no upper bound), so a fresh install picks 1.46.0.
- With 1.45.3 the signature is `get_logger(instrumenting_module_name, instrumenting_library_version='', logger_provider=None, schema_url=None, attributes=None)`, and the call works.
- With 1.46.0, importing `opentelemetry._logs` emits `DeprecationWarning: The opentelemetry._logs module is deprecated since version 1.46.0 ... Use opentelemetry.logs instead`, and the signature is `get_logger(name, *, version=None, schema_url=None, attributes=None, logger_provider=None)`: `version` and `logger_provider` are now keyword-only.

**Workaround:** `pip install "opentelemetry-api==1.45.3"` (verified: request returns 200).

**Possible fixes (my reading, not verified against maintainers' intent):** call with keyword arguments / migrate to `opentelemetry.logs`, and/or cap `opentelemetry-api<1.46` until then. Since the app has no telemetry configured, it may also be worth making the telemetry path not able to break plain requests.

**Not checked:** whether `[standard]` extras or an installed SDK changes the behaviour; I only tested a bare install.
