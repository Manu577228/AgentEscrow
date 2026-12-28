#  ╔══════════════════════════════════════════════════════════════════╗
#  ║                                                                  ║
#  ║   ███╗   ███╗ █████╗ ███╗   ██╗██╗   ██╗                         ║
#  ║   ████╗ ████║██╔══██╗████╗  ██║██║   ██║                         ║
#  ║   ██╔████╔██║███████║██╔██╗ ██║██║   ██║                         ║
#  ║   ██║╚██╔╝██║██╔══██║██║╚██╗██║██║   ██║                         ║
#  ║   ██║ ╚═╝ ██║██║  ██║██║ ╚████║╚██████╔╝                         ║
#  ║   ╚═╝     ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝ ╚═════╝                          ║
#  ║                                                                  ║
#  ║                    PERSONAL PORTFOLIO                            ║
#  ║                    Designed & Developed                          ║
#  ║                                                                  ║
#  ╠══════════════════════════════════════════════════════════════════╣
#  ║                                                                  ║
#  ║  AUTHOR    : Manu Bharadwaj                                      ║
#  ║  GITHUB    : https://github.com/Manu577228                       ║
#  ║  YOUTUBE   : https://www.youtube.com/@code-with-Bharadwaj        ║
#  ║  PORTFOLIO : https://manu-bharadwaj-portfolio.vercel.app/        ║
#  ║                                                                  ║
#  ║  © 2026 Manu Bharadwaj. All rights reserved.                     ║
#  ║                                                                  ║
#  ╚══════════════════════════════════════════════════════════════════╝

"""Apply the checked-in additive schema using a direct Postgres URL."""

import os
from pathlib import Path

import psycopg


def main() -> None:
    url = os.environ.get("DATABASE_URL_UNPOOLED") or os.environ.get("DATABASE_URL")
    if not url:
        raise SystemExit("Set DATABASE_URL_UNPOOLED (direct Postgres connection).")
    schema = Path(__file__).resolve().parent.parent / "migrations" / "001_escrow_index.sql"
    try:
        with psycopg.connect(url, connect_timeout=10, prepare_threshold=None) as connection:
            connection.execute(schema.read_text())
    except psycopg.Error:
        raise SystemExit("Schema migration failed; verify database configuration.") from None
    print("Escrow index schema is ready.")


if __name__ == "__main__":
    main()
