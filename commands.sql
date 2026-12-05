CREATE TABLE blogs (
    id SERIAL PRIMARY KEY,
    author TEXT,
    url TEXT NOT NULL,
    title TEXT NOT NULL,
    likes INTEGER DEFAULT 0
);

INSERT INTO blogs (author, url, title, likes)
VALUES (
    'Robert C. Martin',
    'https://blog.cleancoder.com',
    'Clean Code',
    5
);

INSERT INTO blogs (author, url, title)
VALUES (
    'Martin Fowler',
    'https://martinfowler.com',
    'Refactoring'
);

SELECT * FROM blogs;