from langchain_openai import ChatOpenAI
from langchain_google_genai import ChatGoogleGenerativeAI
from app.config import settings

def get_llm():
    """Factory to get the configured LLM client"""
    if settings.AI_PROVIDER.lower() == "openai":
        return ChatOpenAI(
            model=settings.AI_MODEL_NAME,
            temperature=0,
            api_key=settings.OPENAI_API_KEY,
            request_timeout=settings.AI_TIMEOUT_SECONDS
        )
    elif settings.AI_PROVIDER.lower() == "google":
        return ChatGoogleGenerativeAI(
            model=settings.AI_MODEL_NAME,
            temperature=0,
            google_api_key=settings.GOOGLE_API_KEY,
            timeout=settings.AI_TIMEOUT_SECONDS
        )
    else:
        raise ValueError("Unsupported AI Provider")
