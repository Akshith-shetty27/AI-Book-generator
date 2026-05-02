import os
import asyncio
import httpx
from typing import Optional
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")

GROQ_BASE = "https://api.groq.com/openai/v1"
OPENAI_BASE = "https://api.openai.com/v1"

GROQ_MODEL = "llama-3.3-70b-versatile"
OPENAI_MODEL = "gpt-3.5-turbo"

MAX_RETRIES = 3
RETRY_DELAY = 2  # seconds


async def _chat(messages: list, base_url: str, api_key: str, model: str) -> str:
    headers = {"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"}
    payload = {"model": model, "messages": messages, "temperature": 0.7, "max_tokens": 2048}
    async with httpx.AsyncClient(timeout=120) as client:
        resp = await client.post(f"{base_url}/chat/completions", json=payload, headers=headers)
        resp.raise_for_status()
        data = resp.json()
        return data["choices"][0]["message"]["content"].strip()


async def generate(prompt: str, system: Optional[str] = None) -> str:
    """Call Groq first; fall back to OpenAI if Groq fails or key is missing."""
    messages = []
    if system:
        messages.append({"role": "system", "content": system})
    messages.append({"role": "user", "content": prompt})

    # Try Groq
    if GROQ_API_KEY:
        for attempt in range(MAX_RETRIES):
            try:
                return await _chat(messages, GROQ_BASE, GROQ_API_KEY, GROQ_MODEL)
            except httpx.HTTPStatusError as e:
                if e.response.status_code == 429:
                    await asyncio.sleep(RETRY_DELAY * (attempt + 1))
                else:
                    break
            except Exception:
                if attempt < MAX_RETRIES - 1:
                    await asyncio.sleep(RETRY_DELAY)

    # Try OpenAI fallback
    if OPENAI_API_KEY:
        for attempt in range(MAX_RETRIES):
            try:
                return await _chat(messages, OPENAI_BASE, OPENAI_API_KEY, OPENAI_MODEL)
            except httpx.HTTPStatusError as e:
                if e.response.status_code == 429:
                    await asyncio.sleep(RETRY_DELAY * (attempt + 1))
                else:
                    raise
            except Exception:
                if attempt < MAX_RETRIES - 1:
                    await asyncio.sleep(RETRY_DELAY)

    raise RuntimeError("No valid API key found. Set GROQ_API_KEY or OPENAI_API_KEY in your environment.")
