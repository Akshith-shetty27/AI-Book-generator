import uuid
from datetime import datetime
from typing import Callable, Optional

from services.research import research_topic
from services.chapter_generator import generate_chapter
from services.compiler import compile_book


class BookService:
    async def generate_book(
        self,
        topic: str,
        num_chapters: int,
        words_per_chapter: int,
        progress_callback: Optional[Callable[[int, str], None]] = None,
    ) -> dict:
        """
        Full pipeline:
          1. Research → title + chapter outline
          2. Generate each chapter
          3. Compile preface + conclusion
          4. Return structured book dict
        """

        def progress(pct: int, msg: str):
            if progress_callback:
                progress_callback(pct, msg)

        # Step 1: Research
        progress(10, "Researching topic and planning chapters...")
        research = await research_topic(topic, num_chapters)
        book_title = research.get("title", f"Book on {topic}")
        themes = research.get("themes", [topic])

        # Step 2: Generate chapters
        chapters = []
        chapter_titles = research.get("chapter_titles", [])
        for i, chapter_title in enumerate(chapter_titles, 1):
            pct = 15 + int((i / num_chapters) * 65)
            progress(pct, f"Writing chapter {i} of {num_chapters}: {chapter_title[:40]}...")

            chapter = await generate_chapter(
                book_title=book_title,
                chapter_title=chapter_title,
                chapter_number=i,
                total_chapters=num_chapters,
                topic=topic,
                themes=themes,
                words_per_chapter=words_per_chapter,
            )
            chapters.append(chapter)

        # Step 3: Compile
        progress(85, "Writing preface and conclusion...")
        extras = await compile_book(research, chapters, topic)

        # Step 4: Assemble
        progress(95, "Assembling final book...")
        total_words = sum(ch.get("word_count", 0) for ch in chapters)

        book = {
            "id": str(uuid.uuid4()),
            "title": book_title,
            "subtitle": research.get("subtitle", ""),
            "topic": topic,
            "overview": research.get("overview", ""),
            "target_audience": research.get("target_audience", "General readers"),
            "themes": themes,
            "preface": extras["preface"],
            "chapters": chapters,
            "conclusion": extras["conclusion"],
            "chapter_count": len(chapters),
            "total_words": total_words,
            "created_at": datetime.utcnow().isoformat() + "Z",
        }

        progress(100, "Book complete!")
        return book
