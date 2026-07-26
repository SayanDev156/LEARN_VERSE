import sqlite3
import os

DEFAULT_DB_PATH = os.path.join(os.path.dirname(__file__), "learning_tracker.db")


def get_db_path():
    return os.environ.get("LEARNING_TRACKER_DB_PATH") or os.environ.get("USER_DB_PATH") or DEFAULT_DB_PATH


def init_database():
    """Initialize the SQLite database with tables"""
    db_path = get_db_path()
    db_dir = os.path.dirname(db_path)
    if db_dir:
        os.makedirs(db_dir, exist_ok=True)

    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Create users table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'Student',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            tier TEXT DEFAULT 'Basic',
            xp INTEGER DEFAULT 0,
            last_active_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    # Alter users table to add new columns if they do not exist
    for col_name, col_type in [("tier", "TEXT DEFAULT 'Basic'"), ("xp", "INTEGER DEFAULT 0"), ("last_active_at", "TIMESTAMP"), ("streak", "INTEGER DEFAULT 1")]:
        try:
            cursor.execute(f"ALTER TABLE users ADD COLUMN {col_name} {col_type}")
        except sqlite3.OperationalError:
            pass
    
    # Create progress table (optional - for tracking user progress)
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS user_progress (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            topic TEXT NOT NULL,
            progress_percentage INTEGER DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    ''')
    
    # Create syllabus table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS syllabuses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            title TEXT NOT NULL,
            topics TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    ''')

    # Alter syllabuses to add file_content column
    try:
        cursor.execute("ALTER TABLE syllabuses ADD COLUMN file_content TEXT")
    except sqlite3.OperationalError:
        pass

    # Create video_analyses table (history)
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS video_analyses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            video_url TEXT NOT NULL,
            title TEXT,
            transcript TEXT,
            summaries TEXT,
            notes TEXT,
            flashcards TEXT,
            quiz TEXT,
            coverage_percentage INTEGER DEFAULT 0,
            difficulty TEXT,
            estimated_time TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    ''')

    # Create achievements (badges) table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS achievements (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            badge_name TEXT NOT NULL,
            xp_rewarded INTEGER DEFAULT 0,
            earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    ''')

    # Create certificates table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS certificates (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            course_title TEXT NOT NULL,
            certificate_id TEXT NOT NULL UNIQUE,
            issued_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    ''')

    # Create payments table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            plan_tier TEXT NOT NULL,
            amount_usd REAL NOT NULL,
            amount_inr REAL NOT NULL,
            transaction_id TEXT NOT NULL UNIQUE,
            status TEXT NOT NULL DEFAULT 'completed',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    ''')

    # Create quiz_attempts table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS quiz_attempts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            video_url TEXT,
            score INTEGER NOT NULL,
            total_questions INTEGER NOT NULL,
            percentage INTEGER NOT NULL,
            mode TEXT NOT NULL,
            time_taken_seconds INTEGER DEFAULT 0,
            accuracy_percentage INTEGER DEFAULT 0,
            topic_performance TEXT,
            weak_topics TEXT,
            strong_topics TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    ''')
    
    conn.commit()
    conn.close()
    print("Database initialized at: " + db_path)

def get_db_connection():
    """Get a database connection"""
    conn = sqlite3.connect(get_db_path())
    conn.row_factory = sqlite3.Row
    return conn

def close_db_connection(conn):
    """Close database connection"""
    if conn:
        conn.close()

if __name__ == "__main__":
    init_database()
