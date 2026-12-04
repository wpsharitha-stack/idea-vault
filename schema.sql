CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS ideas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    category_id INTEGER,
    status TEXT DEFAULT 'pending', -- 'pending', 'in-progress', 'published'
    is_favorite INTEGER DEFAULT 0, -- 0 = නැත, 1 = ඔව්
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id)
);

-- මූලික categories කිහිපයක් ඇතුළත් කිරීම
INSERT OR IGNORE INTO categories (name) VALUES 
('Botanical Line Art'), 
('Minimalist Animals'), 
('Typography'), 
('Geometric Patterns');