
import sqlite3

def connect_db():
    return sqlite3.connect("library.db")

def create_table():
    conn = connect_db()
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS books (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            book_name TEXT NOT NULL,
            author_name TEXT NOT NULL,
            isbn_number TEXT,
            category TEXT,
            book_condition TEXT,
            availability TEXT,
            issue_date TEXT,
            return_date TEXT,
            description TEXT
        )
    """)

    conn.commit()
    conn.close()

create_table()
