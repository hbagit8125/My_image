---
title: "Wrapping a fine-tuned model in a small, reliable API"
date: 2026-12-02
summary: "A fine-tuned model is only useful once something can call it. These are the habits I follow when I put one behind an API."
tags: [LLMs, FastAPI, Deployment]
---

Fine-tuning gets most of the attention, but a model sitting in a folder helps
nobody. Before a frontend, another service or a teammate can use it, it needs
an API in front of it. That layer is small, and it is also where most of the
problems I've hit in production actually came from.

These are the habits I follow now. The examples use FastAPI and a Hugging Face
pipeline, but the ideas carry over to other stacks.

## Load the model once, at startup

Loading a model takes seconds and a lot of memory. Doing it inside the request
handler means every call pays that cost. Load it once when the server starts and
keep it on the application:

```python
from contextlib import asynccontextmanager

from fastapi import FastAPI
from transformers import pipeline

MODEL_PATH = "models/my-finetuned-model"


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Runs once before the server accepts requests.
    app.state.generator = pipeline("text-generation", model=MODEL_PATH, device_map="auto")
    yield
    # Runs once on shutdown.
    del app.state.generator


app = FastAPI(lifespan=lifespan)
```

`device_map="auto"` places the model on a GPU if one is available, and needs the
`accelerate` package installed.

## Be strict about what comes in

A language model will happily accept a 50,000-word prompt and try to answer it.
Validation is the cheapest protection you have, so I put limits on every input
before it reaches the model:

```python
from pydantic import BaseModel, Field


class GenerateRequest(BaseModel):
    prompt: str = Field(min_length=1, max_length=4000)
    max_new_tokens: int = Field(default=256, ge=1, le=1024)


class GenerateResponse(BaseModel):
    text: str
```

A bad request now fails immediately with a clear error, instead of tying up the
GPU and timing out.

## Don't block the server while the model thinks

Model inference is slow, ordinary Python work. If it runs directly inside an
`async` handler, the whole server stops responding until it finishes, including
the health check. Running it in a worker thread keeps the server responsive:

```python
from fastapi import Request
from fastapi.concurrency import run_in_threadpool


@app.post("/generate", response_model=GenerateResponse)
async def generate(body: GenerateRequest, request: Request) -> GenerateResponse:
    generator = request.app.state.generator
    result = await run_in_threadpool(
        generator,
        body.prompt,
        max_new_tokens=body.max_new_tokens,
        return_full_text=False,
    )
    return GenerateResponse(text=result[0]["generated_text"])
```

`return_full_text=False` returns only the new text, not the prompt repeated back.

## Say when you're ready

Container platforms and load balancers need to know when a server can take
traffic. A model server is not ready the moment the process starts, it's ready
once the model has loaded. A small endpoint makes that explicit:

```python
@app.get("/health")
def health(request: Request) -> dict[str, bool]:
    return {"ready": hasattr(request.app.state, "generator")}
```

## Package it the same way every time

Docker removes the "works on my machine" problem, which matters more than usual
when CUDA versions and large libraries are involved:

```dockerfile
FROM python:3.11-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

One detail catches people out: each Uvicorn worker loads its own copy of the
model. Four workers means four copies in memory. For a large model on one GPU,
start with a single worker and scale by adding containers instead.

## When this stops being enough

This setup handles one request at a time per worker, which is fine for internal
tools and modest traffic. When many people call the model at once, a dedicated
serving engine such as vLLM, which batches requests together on the GPU, is the
next step. The habits above still apply in front of it: validate inputs, report
readiness and keep the packaging repeatable.

The model is the interesting part, but the API is what people actually touch.
It's worth getting right.
