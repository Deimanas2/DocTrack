\c doctrack_db;

-- Создать таблицу пользователей
CREATE TABLE IF NOT EXISTS users (
                                     id SERIAL PRIMARY KEY,
                                     email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

-- Вставить тестового пользователя (пароль: test123)
INSERT INTO users (email, password_hash, full_name)
VALUES ('test@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMy.Mr/.cZxXqZ5qZ5qZ5qZ5qZ5qZ5qZ5q', 'Тестовый Пользователь')
    ON CONFLICT (email) DO NOTHING;