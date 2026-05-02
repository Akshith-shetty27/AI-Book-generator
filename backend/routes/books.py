from fastapi import APIRouter, HTTPException, BackgroundTasks
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import Optional
import uuid
import os

from services.book_service import BookService
from utils.storage import BookStorage

router = APIRouter()
book_service = BookService()
storage = BookStorage()


class GenerateBookRequest(BaseModel):
    topic: str
    chapters: int = 5
    words_per_chapter: int = 500


class BookStatus(BaseModel):
    id: str
    status: str
    progress: int
    message: str


# In-memory job tracker
jobs: dict = {}


@router.post("/generate-book")
async def generate_book(request: GenerateBookRequest, background_tasks: BackgroundTasks):
    """Start async book generation and return a job ID."""
    if not request.topic.strip():
        raise HTTPException(status_code=400, detail="Topic cannot be empty")
    if not 1 <= request.chapters <= 20:
        raise HTTPException(status_code=400, detail="Chapters must be between 1 and 20")
    if not 100 <= request.words_per_chapter <= 3000:
        raise HTTPException(status_code=400, detail="Words per chapter must be between 100 and 3000")

    job_id = str(uuid.uuid4())
    jobs[job_id] = {"status": "queued", "progress": 0, "message": "Starting...", "book": None, "error": None}

    background_tasks.add_task(run_generation, job_id, request)
    return {"job_id": job_id, "status": "queued"}


async def run_generation(job_id: str, request: GenerateBookRequest):
    """Background task that generates the book and updates job state."""
    try:
        jobs[job_id] = {"status": "running", "progress": 5, "message": "Researching topic...", "book": None, "error": None}

        def progress_cb(pct: int, msg: str):
            jobs[job_id]["progress"] = pct
            jobs[job_id]["message"] = msg

        book = await book_service.generate_book(
            topic=request.topic,
            num_chapters=request.chapters,
            words_per_chapter=request.words_per_chapter,
            progress_callback=progress_cb,
        )

        storage.save_book(book)
        jobs[job_id] = {"status": "done", "progress": 100, "message": "Book ready!", "book": book, "error": None}

    except Exception as e:
        jobs[job_id] = {"status": "error", "progress": 0, "message": str(e), "book": None, "error": str(e)}


@router.get("/jobs/{job_id}")
def get_job_status(job_id: str):
    """Poll job progress."""
    if job_id not in jobs:
        raise HTTPException(status_code=404, detail="Job not found")
    job = jobs[job_id]
    response = {
        "job_id": job_id,
        "status": job["status"],
        "progress": job["progress"],
        "message": job["message"],
    }
    if job["status"] == "done" and job["book"]:
        response["book_id"] = job["book"]["id"]
    if job["error"]:
        response["error"] = job["error"]
    return response


@router.get("/books")
def list_books():
    """Return all stored books (metadata only)."""
    return {"books": storage.list_books()}


@router.get("/books/{book_id}")
def get_book(book_id: str):
    """Return full book content."""
    book = storage.get_book(book_id)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    return book


@router.get("/books/{book_id}/download")
def download_book(book_id: str):
    """Download book as a .txt file."""
    book = storage.get_book(book_id)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    file_path = storage.get_book_file(book_id)
    if not file_path or not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Book file not found")
    return FileResponse(file_path, media_type="text/plain", filename=f"{book['title']}.txt")


@router.delete("/books/{book_id}")
def delete_book(book_id: str):
    """Delete a book."""
    if not storage.delete_book(book_id):
        raise HTTPException(status_code=404, detail="Book not found")
    return {"message": "Book deleted"}


@router.get("/stats")
def get_stats():
    """Return mocked API usage stats for admin dashboard."""
    books = storage.list_books()
    total_chapters = sum(b.get("chapter_count", 0) for b in books)
    return {
        "total_books": len(books),
        "total_chapters": total_chapters,
        "api_calls_today": len(books) * 3,
        "tokens_used": total_chapters * 800,
        "avg_generation_time_sec": 45,
        "recent_activity": [
            {"event": f"Book generated: {b['title'][:30]}", "time": b.get("created_at", "")}
            for b in books[-5:]
        ],
    }
