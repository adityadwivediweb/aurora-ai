import os
import psycopg
from psycopg.rows import dict_row
from dotenv import load_dotenv

load_dotenv()  # reads backend/.env


def query(sql, params=()):
    """Run one SQL statement and return the rows. %s keeps user input safe."""
    with psycopg.connect(os.environ["DATABASE_URL"], row_factory=dict_row) as conn:
        cur = conn.execute(sql, params)
        return cur.fetchall() if cur.description else []


def create_tables():
    query("""CREATE TABLE IF NOT EXISTS tasks (
        id uuid PRIMARY KEY,
        title text NOT NULL,
        priority text NOT NULL,
        done boolean NOT NULL DEFAULT false,
        created_at timestamptz NOT NULL DEFAULT now())""")
    query("ALTER TABLE tasks ADD COLUMN IF NOT EXISTS due date")  # keeps existing tasks
    query("""CREATE TABLE IF NOT EXISTS goals (
        id uuid PRIMARY KEY,
        title text NOT NULL,
        student text NOT NULL,
        deadline date NOT NULL)""")
    query("""CREATE TABLE IF NOT EXISTS research (
        id serial PRIMARY KEY,
        topic text NOT NULL,
        summary text NOT NULL,
        sources jsonb NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now())""")
    query("""CREATE TABLE IF NOT EXISTS documents (
        id serial PRIMARY KEY, name text NOT NULL)""")
    query("""CREATE TABLE IF NOT EXISTS chunks (
        id serial PRIMARY KEY,
        document_id int NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
        page int NOT NULL,
        content text NOT NULL)""")
