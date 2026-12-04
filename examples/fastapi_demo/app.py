"""Demo backend used to generate fixtures and test Veneer end to end."""
from typing import Optional

from fastapi import Depends, FastAPI, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel

app = FastAPI(title="Demo API")
bearer = HTTPBearer()
DEMO_TOKEN = "demo-token"


def auth(c: HTTPAuthorizationCredentials = Depends(bearer)) -> None:
    if c.credentials != DEMO_TOKEN:
        raise HTTPException(401, "invalid token")


class ItemIn(BaseModel):
    name: str
    note: Optional[str] = None
    price: Optional[float] = None
    live: bool = False


class Item(ItemIn):
    id: int


class ItemPage(BaseModel):
    total: int
    items: list[Item]


DB: dict[int, Item] = {1: Item(id=1, name="First item", price=9.5, live=True)}


@app.get("/items", response_model=ItemPage, dependencies=[Depends(auth)])
def list_items():
    return ItemPage(total=len(DB), items=list(DB.values()))


@app.post("/items", response_model=Item, status_code=201, dependencies=[Depends(auth)])
def create_item(body: ItemIn):
    new = Item(id=max(DB, default=0) + 1, **body.model_dump())
    DB[new.id] = new
    return new


@app.get("/items/{item_id}", response_model=Item, dependencies=[Depends(auth)])
def get_item(item_id: int):
    if item_id not in DB:
        raise HTTPException(404)
    return DB[item_id]


@app.patch("/items/{item_id}", response_model=Item, dependencies=[Depends(auth)])
def update_item(item_id: int, body: ItemIn):
    if item_id not in DB:
        raise HTTPException(404)
    DB[item_id] = Item(id=item_id, **body.model_dump())
    return DB[item_id]


@app.delete("/items/{item_id}", status_code=204, dependencies=[Depends(auth)])
def delete_item(item_id: int):
    DB.pop(item_id, None)
