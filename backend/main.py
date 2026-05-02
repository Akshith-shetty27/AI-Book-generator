from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

from routes.books import router as books_router

app = FastAPI(
    title="AI Book Generator API",
    description="Generate complete books using AI",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:4200"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs("output", exist_ok=True)

app.include_router(books_router, prefix="/api")

@app.get("/")
def root():
    return {"message": "AI Book Generator API", "version": "1.0.0", "docs": "/docs"}
