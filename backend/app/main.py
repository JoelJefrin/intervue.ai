from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import Base, engine
from app.config import CORS_ORIGINS
from app.routers import auth, interview

Base.metadata.create_all(bind=engine)

app = FastAPI(title="InterVue AI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(interview.router)


@app.get("/")
def health():
    return {"status": "ok", "service": "intervue-ai-backend"}
