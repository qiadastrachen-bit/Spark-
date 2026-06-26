from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
DATA_DIR.mkdir(exist_ok=True)


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "星卡创作 SPARK API"
    debug: bool = True
    database_url: str = f"sqlite:///{DATA_DIR / 'spark.db'}"
    cors_origins: list[str] = ["http://localhost:3000", "http://127.0.0.1:3000"]

    openai_api_key: str = ""
    openai_base_url: str = "https://api.openai.com/v1"
    ai_model: str = "gpt-4o-mini"
    ai_timeout: float = 60.0

    initial_points: int = 120
    cost_draw: int = 5
    cost_spark_guide: int = 8
    cost_plot_organize: int = 10
    cost_export: int = 20
    demo_recharge_amount: int = 50


settings = Settings()
