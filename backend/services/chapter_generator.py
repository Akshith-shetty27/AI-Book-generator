from utils.ai_client import generate


async def generate_chapter(
    book_title: str,
    chapter_title: str,
    chapter_number: int,
    total_chapters: int,
    topic: str,
    themes: list,
    words_per_chapter: int,
) -> dict:
    """
    Generate a full chapter with intro, body, and summary.
    Returns dict with 'title' and 'content'.
    """
    theme_str = ", ".join(themes[:3]) if themes else topic
    
    prompt = f"""You are writing Chapter {chapter_number} of {total_chapters} for a book titled "{book_title}".

Chapter Title: "{chapter_title}"
Main Topic: {topic}
Key Themes: {theme_str}
Target length: approximately {words_per_chapter} words

Write this chapter with the following structure:
1. **Introduction** (1-2 paragraphs) — Hook the reader, introduce the chapter's focus.
2. **Main Content** (multiple paragraphs) — Deep exploration of the subject with examples, explanations, and insights.
3. **Summary** (1 paragraph) — Recap key takeaways and transition to the next chapter.

Write in a clear, engaging, authoritative style. Use proper paragraphs. Do NOT use bullet points or numbered lists. Write flowing prose only. Target {words_per_chapter} words."""

    content = await generate(
        prompt,
        system=f"You are a professional author writing the book '{book_title}'. Write in a clear, engaging style with proper paragraph structure.",
    )
    
    return {
        "title": chapter_title,
        "number": chapter_number,
        "content": content.strip(),
        "word_count": len(content.split()),
    }
