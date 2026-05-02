from utils.ai_client import generate


async def compile_book(research: dict, chapters: list, topic: str) -> dict:
    """Generate preface/conclusion and assemble the final book structure."""
    
    book_title = research.get("title", f"Book on {topic}")
    overview = research.get("overview", "")
    
    # Generate a preface
    preface_prompt = f"""Write a compelling preface (150-200 words) for the book "{book_title}".
Topic: {topic}
Overview: {overview}

The preface should welcome the reader, explain why this topic matters, and what they will gain from reading this book. Write in a warm, professional tone."""

    preface = await generate(preface_prompt, system="You are a professional author writing a book preface.")
    
    # Generate a conclusion
    chapter_titles = [ch["title"] for ch in chapters]
    conclusion_prompt = f"""Write a powerful conclusion (150-200 words) for the book "{book_title}".
The book covered these chapters: {', '.join(chapter_titles)}

Summarize the journey, reinforce the key message, and inspire the reader to apply what they've learned."""

    conclusion = await generate(conclusion_prompt, system="You are a professional author writing a book conclusion.")
    
    return {
        "preface": preface.strip(),
        "conclusion": conclusion.strip(),
    }
