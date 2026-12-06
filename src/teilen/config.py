"""teilen backend configuration."""

import os
from pathlib import Path
from dataclasses import dataclass

import teilen


@dataclass(kw_only=True)
class AppConfig:
    """teilen-backend configuration."""

    mode: str = os.environ.get("MODE", "prod")  # "prod" | "dev"
    bind: str = os.environ.get("BIND", "0.0.0.0")
    port: int = int(os.environ.get("PORT", "27183"))

    static_path: Path = Path(teilen.__file__).parent / "frontend"
    working_dir: Path = Path(os.environ.get("WORKING_DIR", Path.cwd())).resolve()
    password: str | None = os.environ.get("PASSWORD")
    archives_ttl: float = float(os.environ.get("ARCHIVES_TTL", 3600))
    allow_upload: bool = bool(os.environ.get("ALLOW_UPLOAD", "0") == "1")
    upload_limit: int = int(os.environ.get("UPLOAD_LIMIT", 64 * 1024 * 1024))
