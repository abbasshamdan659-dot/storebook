-- Create database
CREATE DATABASE IF NOT EXISTS bookstore_db;
USE bookstore_db;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Books table
CREATE TABLE IF NOT EXISTS books (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  author VARCHAR(100) NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  image_url VARCHAR(255),
  stock INT DEFAULT 0,
  category VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Cart table
CREATE TABLE IF NOT EXISTS cart (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  book_id INT NOT NULL,
  quantity INT DEFAULT 1,
  added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_book (user_id, book_id)
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  total_amount DECIMAL(10, 2) NOT NULL,
  status VARCHAR(50) DEFAULT 'completed',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Order items table
CREATE TABLE IF NOT EXISTS order_items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  order_id INT NOT NULL,
  book_id INT NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
);

-- Sample books data
INSERT INTO books (title, author, description, price, image_url, stock, category) VALUES
('The Great Gatsby', 'F. Scott Fitzgerald', 'A classic American novel set in the Jazz Age, exploring themes of wealth, love, and the American Dream.', 12.99, 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400', 25, 'Fiction'),
('To Kill a Mockingbird', 'Harper Lee', 'A gripping tale of racial injustice and childhood innocence in the American South.', 14.99, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400', 30, 'Fiction'),
('1984', 'George Orwell', 'A dystopian social science fiction novel and cautionary tale about totalitarianism.', 13.99, 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=400', 20, 'Science Fiction'),
('Pride and Prejudice', 'Jane Austen', 'A romantic novel of manners that critiques the British landed gentry at the end of the 18th century.', 11.99, 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400', 18, 'Romance'),
('The Hobbit', 'J.R.R. Tolkien', 'A fantasy novel about the quest of home-loving Bilbo Baggins to win a share of treasure guarded by a dragon.', 15.99, 'https://images.unsplash.com/photo-1621351183012-e2f9972dd9bf?w=400', 22, 'Fantasy'),
('Harry Potter and the Sorcerer''s Stone', 'J.K. Rowling', 'The first novel in the Harry Potter series, following a young wizard''s journey.', 16.99, 'https://images.unsplash.com/photo-1551029506-0807df4e2031?w=400', 35, 'Fantasy'),
('The Catcher in the Rye', 'J.D. Salinger', 'A story about teenage rebellion and alienation narrated by Holden Caulfield.', 12.49, 'https://images.unsplash.com/photo-1589998059171-988d887df646?w=400', 15, 'Fiction'),
('Brave New World', 'Aldous Huxley', 'A dystopian novel set in a futuristic World State of genetically modified citizens.', 13.49, 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=400', 28, 'Science Fiction'),
('The Lord of the Rings', 'J.R.R. Tolkien', 'An epic high-fantasy novel following the quest to destroy the One Ring.', 24.99, 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=400', 12, 'Fantasy'),
('Moby-Dick', 'Herman Melville', 'The narrative of Captain Ahab''s obsessive quest to kill the white whale.', 14.49, 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?w=400', 10, 'Adventure');
