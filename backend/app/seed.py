from sqlalchemy import text
from app.database import engine

with engine.begin() as conn:
    conn.execute(
        text("""
            INSERT INTO missions (mission_name)
            VALUES ('TESS')
            ON CONFLICT (mission_name) DO NOTHING
        """)
    )

print("Seed data inserted successfully.")