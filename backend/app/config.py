import os
from dotenv import load_dotenv

load_dotenv()

# Free, local LLM via Ollama - no API key, no cost.
# Install Ollama (https://ollama.com) and run `ollama pull llama3.1`
# before starting this backend. See README for details.
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3.1")

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./intervue.db")
CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")
SESSION_SECRET = os.getenv("SESSION_SECRET", "dev-secret-change-me")
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID", "")
