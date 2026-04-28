from fastapi import FastAPI

from app.db import init_db
from app.routers import auth, comments, communities, submissions, users

app = FastAPI(title="BeBetter API", version="0.1.0")

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(communities.router)
app.include_router(submissions.router)
app.include_router(comments.router)


@app.on_event("startup")
def on_startup():
    init_db()


@app.get("/")
def root():
    return {"message": "BeBetter API is running"}
