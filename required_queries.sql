-- Required queries for IT8 - Advanced Database Project
-- Run these in phpMyAdmin with the psu_library database selected.

-- 1. Multi-table join: current borrows with student, book and category details.
SELECT r.borrow_id, s.student_id, u.first_name, u.last_name,
       b.title, c.category_name, r.due_date, r.status
FROM borrow_records r
JOIN students s ON r.student_id = s.student_id
JOIN users u ON s.user_id = u.user_id
JOIN books b ON r.book_id = b.book_id
LEFT JOIN categories c ON b.category_id = c.category_id
WHERE r.status IN ('Pending', 'Borrowed')
ORDER BY r.due_date;

-- 2. Aggregate query with GROUP BY and HAVING: colleges with at least 3 returned books.
SELECT s.college, COUNT(*) AS returned_books
FROM borrow_records r
JOIN students s ON r.student_id = s.student_id
WHERE r.status = 'Returned'
GROUP BY s.college
HAVING COUNT(*) >= 3
ORDER BY returned_books DESC;

-- 3. Subquery: books that have never been borrowed.
SELECT b.book_id, b.title, b.author
FROM books b
WHERE b.book_id NOT IN (SELECT book_id FROM borrow_records)
ORDER BY b.book_id;

-- 4. Transaction: approve one pending request and decline the other requests for the same book.
START TRANSACTION;
UPDATE borrow_records SET status = 'Borrowed', date_approved = NOW()
WHERE borrow_id = 1 AND status = 'Pending';
UPDATE books SET status = 'Borrowed' WHERE book_id = (SELECT book_id FROM borrow_records WHERE borrow_id = 1);
UPDATE borrow_records SET status = 'Declined', remarks = 'Book was borrowed by another student.'
WHERE book_id = (SELECT book_id FROM borrow_records WHERE borrow_id = 1)
  AND status = 'Pending' AND borrow_id <> 1;
COMMIT;
-- Use ROLLBACK instead of COMMIT to undo the changes while testing.

-- 5. View (created in psu_library.sql): five-table report view.
SELECT * FROM vw_borrow_summary WHERE status = 'Borrowed' ORDER BY due_date;

-- 6. Constraint test: the fourth active book for one student is rejected.
-- Run the first three inserts, then the fourth one (it should fail with SQLSTATE 45000).
INSERT INTO borrow_records (student_id, book_id, date_requested, date_borrowed, due_date, status)
VALUES ('202380040', 10, NOW(), CURDATE(), DATE_ADD(CURDATE(), INTERVAL 7 DAY), 'Pending');
INSERT INTO borrow_records (student_id, book_id, date_requested, date_borrowed, due_date, status)
VALUES ('202380040', 11, NOW(), CURDATE(), DATE_ADD(CURDATE(), INTERVAL 7 DAY), 'Pending');
INSERT INTO borrow_records (student_id, book_id, date_requested, date_borrowed, due_date, status)
VALUES ('202380040', 12, NOW(), CURDATE(), DATE_ADD(CURDATE(), INTERVAL 7 DAY), 'Pending');
INSERT INTO borrow_records (student_id, book_id, date_requested, date_borrowed, due_date, status)
VALUES ('202380040', 13, NOW(), CURDATE(), DATE_ADD(CURDATE(), INTERVAL 7 DAY), 'Pending');

-- 7. Constraint test: a 15-day loan should be rejected by the same trigger.
INSERT INTO borrow_records (student_id, book_id, date_requested, date_borrowed, due_date, status)
VALUES ('202380030', 3, NOW(), CURDATE(), DATE_ADD(CURDATE(), INTERVAL 15 DAY), 'Pending');

-- 8. Create / read / update / delete a book.
INSERT INTO books (title, author, publisher, category_id) VALUES ('New Book', 'Author', 'Publisher', 1);
UPDATE books SET author = 'Updated Author' WHERE title = 'New Book';
SELECT * FROM books WHERE title = 'New Book';
DELETE FROM books WHERE title = 'New Book';
