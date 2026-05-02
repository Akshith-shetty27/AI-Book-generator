from utils.ai_client import generate
import json
import re


async def research_topic(topic: str, num_chapters: int) -> dict:
    """
    Generate research plan: book title, chapter titles, and key themes.
    Returns a dict with 'title', 'chapter_titles', 'themes'.
    """
    prompt = f"""You are a professional book researcher and author.

Topic: "{topic}"
Number of chapters: {num_chapters}

Create a detailed research plan for a book on this topic. Respond ONLY with a valid JSON object (no markdown, no explanation) in this exact format:
{{
  "title": "A compelling book title",
  "subtitle": "A descriptive subtitle",
  "chapter_titles": [
    "Chapter title 1",
    "Chapter title 2"
  ],
  "themes": ["theme1", "theme2", "theme3"],
  "target_audience": "description of target readers",
  "overview": "2-3 sentence book overview"
}}

Ensure exactly {num_chapters} chapter titles are provided."""

    raw = await generate(prompt, system="You are an expert book planner. Always respond with valid JSON only.")
    
    # Strip markdown fences if present
    raw = re.sub(r"```(?:json)?", "", raw).strip().rstrip("```").strip()
    
    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        # Fallback: extract JSON substring
        match = re.search(r"\{.*\}", raw, re.DOTALL)
        if match:
            data = json.loads(match.group())
        else:
            raise ValueError(f"Could not parse research response as JSON: {raw[:300]}")
    
    # Ensure correct chapter count
    titles = data.get("chapter_titles", [])
    while len(titles) < num_chapters:
        titles.append(f"Chapter {len(titles) + 1}: {topic} - Part {len(titles) + 1}")
    data["chapter_titles"] = titles[:num_chapters]
    
    return data
