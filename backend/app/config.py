import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PORT: int = 8000
    HOST: str = "0.0.0.0"
    MONGODB_URL: str = "mongodb://localhost:27017"
    DATABASE_NAME: str = "scholarship_agent_db"
    SECRET_KEY: str = "scholarship_advisor_agent_super_secret_jwt_key_2026_production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    GEMINI_API_KEY: str = "your_gemini_api_key_here"
    GEMINI_MODEL: str = "gemini-2.5-flash"
    GROQ_API_KEY: str = "your_groq_api_key_here"
    GROQ_MODEL: str = "llama-3.1-8b-instant"
    TAVILY_API_KEY: str = "your_tavily_api_key_here"
    ENVIRONMENT: str = "production"

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
