from fastapi import FastAPI

from app.routers import auth, communities, notifications, rewards, submissions, users

app = FastAPI(title="BeBetter API", version="0.1.0")

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(communities.router)
app.include_router(submissions.router)
app.include_router(rewards.router)
app.include_router(notifications.router)


@app.get("/")
def root():
    return {"message": "BeBetter API is running"}
