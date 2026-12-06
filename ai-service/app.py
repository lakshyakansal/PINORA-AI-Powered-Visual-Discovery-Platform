import os, io
from typing import List, Optional
import numpy as np
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, HttpUrl
from PIL import Image
import httpx

app = FastAPI(title="Pinora AI Discovery", version="1.0.0")
model = None
preprocess = None
tokenizer = None

def load_clip():
    global model, preprocess, tokenizer
    if model is None:
        try:
            import open_clip
            model, _, preprocess = open_clip.create_model_and_transforms(
                os.getenv("CLIP_MODEL", "ViT-B-32"),
                pretrained=os.getenv("CLIP_PRETRAINED", "laion2b_s34b_b79k")
            )
            tokenizer = open_clip.get_tokenizer(os.getenv("CLIP_MODEL", "ViT-B-32"))
            model.eval()
        except Exception as exc:
            raise HTTPException(status_code=503, detail=f"CLIP model unavailable: {exc}")
    return model, preprocess, tokenizer

class TextQuery(BaseModel):
    query: str
    candidates: List[dict] = []

class HybridRequest(BaseModel):
    user_interests: List[str] = []
    recently_saved_categories: List[str] = []
    candidates: List[dict] = []
    semantic_weight: float = 0.65
    popularity_weight: float = 0.20
    freshness_weight: float = 0.15

@app.get("/health")
def health():
    return {"status":"ok","clip_loaded":model is not None}

@app.post("/embed/text")
def embed_text(payload: TextQuery):
    m, _, tok = load_clip()
    import torch
    with torch.no_grad():
        features = m.encode_text(tok([payload.query]))
        features = features / features.norm(dim=-1, keepdim=True)
    return {"embedding":features[0].cpu().tolist()}

@app.post("/recommendations/hybrid")
def recommend(payload: HybridRequest):
    # Semantic similarity can be supplied by the vector index; the AI service blends it
    # with popularity and freshness signals in a transparent weighted ranker.
    total = payload.semantic_weight + payload.popularity_weight + payload.freshness_weight
    if total <= 0: raise HTTPException(400, "At least one ranking weight must be positive")
    results=[]
    interests={x.lower() for x in payload.user_interests + payload.recently_saved_categories}
    for item in payload.candidates:
        semantic=float(item.get("semantic_score",0.0))
        popularity=min(float(item.get("popularity_score",0.0)),1.0)
        freshness=min(float(item.get("freshness_score",0.0)),1.0)
        category=str(item.get("category","")).lower()
        preference=1.0 if category in interests else 0.0
        semantic=min(max(semantic + preference*0.08,0.0),1.0)
        score=(payload.semantic_weight*semantic + payload.popularity_weight*popularity + payload.freshness_weight*freshness)/total
        results.append({**item,"recommendation_score":round(score,5)})
    return sorted(results,key=lambda x:x["recommendation_score"],reverse=True)

@app.post("/embed/image-url")
async def embed_image_url(url: HttpUrl):
    m, prep, _ = load_clip()
    import torch
    async with httpx.AsyncClient(timeout=15,follow_redirects=True) as client:
        response=await client.get(str(url))
    if response.status_code != 200: raise HTTPException(400,"Could not retrieve image")
    try: image=Image.open(io.BytesIO(response.content)).convert("RGB")
    except Exception: raise HTTPException(400,"URL did not contain a supported image")
    with torch.no_grad():
        features=m.encode_image(prep(image).unsqueeze(0))
        features=features/features.norm(dim=-1,keepdim=True)
    return {"embedding":features[0].cpu().tolist()}
