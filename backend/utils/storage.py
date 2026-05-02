import os
import json
import uuid
from datetime import datetime
from typing import Optional


OUTPUT_DIR = "output"


class BookStorage:
    def __init__(self):
        os.makedirs(OUTPUT_DIR, exist_ok=True)
        self._index_path = os.path.join(OUTPUT_DIR, "index.json")
        if not os.path.exists(self._index_path):
            self._write_index([])

    def _read_index(self) -> list:
        try:
            with open(self._index_path, "r") as f:
                return json.load(f)
        except Exception:
            return []

    def _write_index(self, data: list):
        with open(self._index_path, "w") as f:
            json.dump(data, f, indent=2)

    def save_book(self, book: dict):
        """Persist book JSON + plain text file."""
        book_id = book["id"]
        safe_title = "".join(c if c.isalnum() or c in " _-" else "_" for c in book["title"])[:60]
        book_dir = os.path.join(OUTPUT_DIR, f"{safe_title}_{book_id[:8]}")
        os.makedirs(book_dir, exist_ok=True)

        # Save each chapter as markdown
        for i, ch in enumerate(book.get("chapters", []), 1):
            ch_path = os.path.join(book_dir, f"chapter_{i:02d}.md")
            with open(ch_path, "w") as f:
                f.write(f"# {ch['title']}\n\n{ch['content']}\n")

        # Save compiled book as txt
        full_text = _compile_text(book)
        txt_path = os.path.join(book_dir, "book.txt")
        with open(txt_path, "w") as f:
            f.write(full_text)

        # Save full JSON
        json_path = os.path.join(book_dir, "book.json")
        book["file_path"] = txt_path
        with open(json_path, "w") as f:
            json.dump(book, f, indent=2)

        # Update index
        index = self._read_index()
        index.append({
            "id": book_id,
            "title": book["title"],
            "topic": book.get("topic", ""),
            "chapter_count": len(book.get("chapters", [])),
            "created_at": book.get("created_at", ""),
            "dir": book_dir,
        })
        self._write_index(index)

    def list_books(self) -> list:
        return self._read_index()

    def get_book(self, book_id: str) -> Optional[dict]:
        index = self._read_index()
        entry = next((b for b in index if b["id"] == book_id), None)
        if not entry:
            return None
        json_path = os.path.join(entry["dir"], "book.json")
        if not os.path.exists(json_path):
            return None
        with open(json_path, "r") as f:
            return json.load(f)

    def get_book_file(self, book_id: str) -> Optional[str]:
        book = self.get_book(book_id)
        return book.get("file_path") if book else None

    def delete_book(self, book_id: str) -> bool:
        import shutil
        index = self._read_index()
        entry = next((b for b in index if b["id"] == book_id), None)
        if not entry:
            return False
        if os.path.exists(entry["dir"]):
            shutil.rmtree(entry["dir"])
        index = [b for b in index if b["id"] != book_id]
        self._write_index(index)
        return True


def _compile_text(book: dict) -> str:
    lines = []
    lines.append("=" * 70)
    lines.append(book["title"].upper())
    lines.append("=" * 70)
    lines.append(f"\nTopic: {book.get('topic', '')}")
    lines.append(f"Generated: {book.get('created_at', '')}\n")
    lines.append("=" * 70)
    lines.append("TABLE OF CONTENTS")
    lines.append("=" * 70)
    for i, ch in enumerate(book.get("chapters", []), 1):
        lines.append(f"  Chapter {i}: {ch['title']}")
    lines.append("\n")
    for i, ch in enumerate(book.get("chapters", []), 1):
        lines.append("=" * 70)
        lines.append(f"CHAPTER {i}: {ch['title'].upper()}")
        lines.append("=" * 70)
        lines.append(ch["content"])
        lines.append("\n")
    return "\n".join(lines)
