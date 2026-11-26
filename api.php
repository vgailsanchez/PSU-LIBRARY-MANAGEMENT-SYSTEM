<?php
// api.php
error_reporting(E_ALL);
ini_set('display_errors', 0); // Keeps JSON clean
header('Content-Type: application/json');
session_start();

$host = 'localhost';
$dbname = 'psu_library';
$username = 'root';
$password = '';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch(PDOException $e) { 
    echo json_encode(['success' => false, 'message' => 'Database connection failed.']);
    exit;
}

$action = $_GET['action'] ?? '';
$input = json_decode(file_get_contents('php://input'), true) ?? [];
$today = date('Y-m-d');

function ok($data = null, $message = '') { return json_encode(['success' => true, 'message' => $message, 'data' => $data]); }
function fail($message) { return json_encode(['success' => false, 'message' => $message, 'data' => null]); }

function getFullName($u) {
    $middle = !empty($u['middle_name']) ? ' ' . strtoupper($u['middle_name'][0]) . '.' : '';
    return $u['first_name'] . $middle . ' ' . $u['last_name'];
}

function enrichRecord($pdo, $r) {
    $stmt = $pdo->prepare("SELECT b.title, b.author, b.publisher, u.first_name, u.last_name, u.middle_name, s.college, s.course FROM books b, users u, students s WHERE b.book_id = ? AND s.student_id = ? AND u.user_id = s.user_id");
    $stmt->execute([$r['book_id'], $r['student_id']]);
    $info = $stmt->fetch();
    
    $r['title'] = $info['title'] ?? 'Deleted book';
    $r['author'] = $info['author'] ?? '';
    $r['publisher'] = $info['publisher'] ?? '';
    $r['student_name'] = $info ? getFullName($info) : 'Unknown';
    $r['college'] = $info['college'] ?? '';
    $r['course'] = $info['course'] ?? '';
    
    $dueDate = new DateTime($r['due_date']);
    $todayDate = new DateTime(date('Y-m-d'));
    $daysLeft = (int)$todayDate->diff($dueDate)->format('%r%a');
    
    $r['is_overdue'] = ($r['status'] === 'Borrowed' && $daysLeft < 0);
    $r['days_left'] = $daysLeft;
    
    $stmtP = $pdo->prepare("SELECT COUNT(*) FROM borrow_records WHERE book_id = ? AND status = 'Pending'");
    $stmtP->execute([$r['book_id']]);
    $r['same_book_requests'] = ($r['status'] === 'Pending') ? $stmtP->fetchColumn() : 0;

    return $r;
}

try {
    switch ($action) {
        case 'loginStudent':
            $stmt = $pdo->prepare("SELECT u.*, s.college, s.course, s.student_id FROM users u JOIN students s ON u.user_id = s.user_id WHERE s.student_id = ? AND u.role = 'student'");
            $stmt->execute([$input['studentId']]);
            $user = $stmt->fetch();
            if ($user && password_verify($input['password'], $user['password'])) {
                unset($user['password']);
                $user['full_name'] = getFullName($user);
                echo ok($user, 'Welcome!');
            } else { echo fail('Invalid Student ID or password.'); }
            break;

        case 'loginLibrarian':
            $stmt = $pdo->prepare("SELECT * FROM users WHERE username = ? AND role = 'librarian'");
            $stmt->execute([$input['username']]);
            $user = $stmt->fetch();
            if ($user && password_verify($input['password'], $user['password'])) {
                unset($user['password']);
                $user['full_name'] = getFullName($user);
                echo ok($user, 'Welcome!');
            } else { echo fail('Invalid username or password.'); }
            break;

        case 'registerStudent':
            $sid = $input['student_id'];
            $stmt = $pdo->prepare("SELECT * FROM students WHERE student_id = ?");
            $stmt->execute([$sid]);
            if ($stmt->fetch()) { echo fail('Student ID already exists.'); break; }

            $pdo->beginTransaction();
            try {
                $hashed = password_hash($sid, PASSWORD_DEFAULT); // Password is student ID
                $stmt = $pdo->prepare("INSERT INTO users (password, role, first_name, middle_name, last_name, contact_number) VALUES (?, 'student', ?, ?, ?, ?)");
                $stmt->execute([$hashed, $input['first_name'], $input['middle_name'], $input['last_name'], $input['contact_number']]);
                $uid = $pdo->lastInsertId();

                $stmt = $pdo->prepare("INSERT INTO students (student_id, user_id, college, course) VALUES (?, ?, ?, ?)");
                $stmt->execute([$sid, $uid, $input['college'], $input['course']]);
                $pdo->commit();
            } catch (Exception $e) {
                if ($pdo->inTransaction()) $pdo->rollBack();
                throw $e;
            }
            
            echo ok(['student_id' => $sid], 'Account created.');
            break;

        case 'getUserById':
            $stmt = $pdo->prepare("SELECT u.*, s.college, s.course, s.student_id FROM users u LEFT JOIN students s ON u.user_id = s.user_id WHERE u.user_id = ?");
            $stmt->execute([$_GET['id']]);
            $user = $stmt->fetch();
            if ($user) { unset($user['password']); $user['full_name'] = getFullName($user); echo ok($user); }
            else echo fail('User not found.');
            break;

        case 'updateStudentProfile':
            $f = $input['form'];
            $pdo->beginTransaction();
            try {
                $stmt = $pdo->prepare("UPDATE users SET first_name=?, middle_name=?, last_name=?, contact_number=? WHERE user_id=?");
                $stmt->execute([$f['first_name'], $f['middle_name'], $f['last_name'], $f['contact_number'], $input['userId']]);
                $stmt = $pdo->prepare("UPDATE students SET college=?, course=? WHERE user_id=?");
                $stmt->execute([$f['college'], $f['course'], $input['userId']]);
                $pdo->commit();
            } catch (Exception $e) {
                if ($pdo->inTransaction()) $pdo->rollBack();
                throw $e;
            }

            $stmt = $pdo->prepare("SELECT u.*, s.college, s.course, s.student_id FROM users u LEFT JOIN students s ON u.user_id = s.user_id WHERE u.user_id = ?");
            $stmt->execute([$input['userId']]);
            $updated = $stmt->fetch();
            if ($updated) { unset($updated['password']); $updated['full_name'] = getFullName($updated); }
            echo ok($updated, 'Profile updated.');
            break;

        case 'changePassword':
            $stmt = $pdo->prepare("SELECT password FROM users WHERE user_id = ?");
            $stmt->execute([$input['userId']]);
            $user = $stmt->fetch();
            if ($user && password_verify($input['current'], $user['password'])) {
                if (strlen($input['next']) < 6) { echo fail('Password must be at least 6 characters.'); break; }
                $stmt = $pdo->prepare("UPDATE users SET password=? WHERE user_id=?");
                $stmt->execute([password_hash($input['next'], PASSWORD_DEFAULT), $input['userId']]);
                echo ok(null, 'Password changed.');
            } else { echo fail('Incorrect current password.'); }
            break;

        case 'searchBooks':
            $kw = '%' . ($_GET['keyword'] ?? '') . '%';
            $status = $_GET['status'] ?? 'all';
            $sql = "SELECT b.*, (SELECT COUNT(*) FROM borrow_records r WHERE r.book_id = b.book_id AND r.status = 'Pending') as pending_requests FROM books b WHERE (b.book_id LIKE ? OR b.title LIKE ? OR b.author LIKE ? OR b.publisher LIKE ?)";
            $params = [$kw, $kw, $kw, $kw];
            if ($status !== 'all') { $sql .= " AND b.status = ?"; $params[] = $status; }
            $sql .= " ORDER BY b.book_id";
            $stmt = $pdo->prepare($sql); $stmt->execute($params);
            echo ok($stmt->fetchAll());
            break;

        case 'addBook':
            $stmt = $pdo->prepare("INSERT INTO books (title, author, publisher, status) VALUES (?, ?, ?, 'Available')");
            $stmt->execute([$input['title'], $input['author'], $input['publisher']]);
            echo ok(['book_id' => $pdo->lastInsertId()], 'Book added.');
            break;

        case 'updateBook':
            $stmt = $pdo->prepare("UPDATE books SET title=?, author=?, publisher=? WHERE book_id=?");
            $stmt->execute([$input['form']['title'], $input['form']['author'], $input['form']['publisher'], $input['bookId']]);
            echo ok(['book_id' => $input['bookId']], 'Book updated.');
            break;

        case 'deleteBook':
            $stmt = $pdo->prepare("SELECT status FROM books WHERE book_id = ?"); $stmt->execute([$_GET['id']]); $book = $stmt->fetch();
            if (!$book) { echo fail('Book not found.'); break; }
            if ($book['status'] === 'Borrowed') { echo fail('Cannot delete a borrowed book.'); break; }
            $stmt = $pdo->prepare("DELETE FROM books WHERE book_id = ?"); $stmt->execute([$_GET['id']]);
            echo ok(null, 'Book deleted.');
            break;

        case 'requestBorrow':
            $stmt = $pdo->prepare("SELECT status FROM books WHERE book_id = ?");
            $stmt->execute([$input['bookId']]);
            $book = $stmt->fetch();
            if (!$book) { echo fail('Book not found.'); break; }
            if ($book['status'] !== 'Available') { echo fail('This book is not available right now.'); break; }

            $stmt = $pdo->prepare("SELECT COUNT(*) FROM students WHERE student_id = ?");
            $stmt->execute([$input['studentId']]);
            if (!$stmt->fetchColumn()) { echo fail('Student account not found.'); break; }

            $stmt = $pdo->prepare("SELECT COUNT(*) FROM borrow_records WHERE student_id = ? AND status IN ('Pending','Borrowed')");
            $stmt->execute([$input['studentId']]);
            if ((int)$stmt->fetchColumn() >= 3) { echo fail('You may have only 3 pending or borrowed books at a time.'); break; }

            $stmt = $pdo->prepare("SELECT COUNT(*) FROM borrow_records WHERE student_id = ? AND book_id = ? AND status = 'Pending'");
            $stmt->execute([$input['studentId'], $input['bookId']]);
            if ($stmt->fetchColumn()) { echo fail('You already have a pending request for this book.'); break; }

            $borrowDate = $input['borrowDate'] ?? '';
            $dueDate = $input['dueDate'] ?? '';
            $from = DateTime::createFromFormat('Y-m-d', $borrowDate);
            $to = DateTime::createFromFormat('Y-m-d', $dueDate);
            if (!$from || !$to || $from->format('Y-m-d') !== $borrowDate || $to->format('Y-m-d') !== $dueDate) { echo fail('Invalid borrow or return date.'); break; }
            if ($from < new DateTime($today)) { echo fail('The borrow date cannot be in the past.'); break; }
            if ($to <= $from) { echo fail('The return date must be after the borrow date.'); break; }
            if (($to->getTimestamp() - $from->getTimestamp()) > 14 * 86400) { echo fail('Books may be borrowed for up to 14 days.'); break; }

            $stmt = $pdo->prepare("INSERT INTO borrow_records (student_id, book_id, date_requested, date_borrowed, due_date, status) VALUES (?, ?, NOW(), ?, ?, 'Pending')");
            $stmt->execute([$input['studentId'], $input['bookId'], $borrowDate, $dueDate]);
            echo ok(null, 'Request sent to librarian.');
            break;

        case 'cancelRequest':
            $stmt = $pdo->prepare("UPDATE borrow_records SET status='Cancelled', remarks='Cancelled by student' WHERE borrow_id=? AND student_id=? AND status='Pending'");
            $stmt->execute([$input['borrowId'], $input['studentId']]);
            echo ok(null, 'Request cancelled.');
            break;

        case 'approveRequest':
            $stmt = $pdo->prepare("SELECT * FROM borrow_records WHERE borrow_id = ?"); $stmt->execute([$input['borrowId']]); $record = $stmt->fetch();
            if (!$record || $record['status'] !== 'Pending') { echo fail('This request is no longer pending.'); break; }
            $stmt = $pdo->prepare("SELECT status FROM books WHERE book_id = ?"); $stmt->execute([$record['book_id']]); $book = $stmt->fetch();
            if (!$book || $book['status'] !== 'Available') { echo fail('This book is no longer available.'); break; }

            $pdo->beginTransaction();
            $stmt = $pdo->prepare("UPDATE borrow_records SET status='Borrowed', date_approved=NOW() WHERE borrow_id=?"); $stmt->execute([$input['borrowId']]);
            $stmt = $pdo->prepare("UPDATE books SET status='Borrowed' WHERE book_id=?"); $stmt->execute([$record['book_id']]);
            $stmt = $pdo->prepare("UPDATE borrow_records SET status='Declined', remarks='Book was borrowed by another student.' WHERE book_id=? AND borrow_id<>? AND status='Pending'"); $stmt->execute([$record['book_id'], $input['borrowId']]);
            $pdo->commit();
            echo ok(null, 'Request approved.');
            break;

        case 'declineRequest':
            $stmt = $pdo->prepare("UPDATE borrow_records SET status='Declined', remarks=? WHERE borrow_id=? AND status='Pending'");
            $stmt->execute([$input['remarks'] ?: 'Declined by librarian', $input['borrowId']]);
            if ($stmt->rowCount() === 0) { echo fail('This request is no longer pending.'); break; }
            echo ok(null, 'Request declined.');
            break;

        case 'returnBook':
            $stmt = $pdo->prepare("SELECT * FROM borrow_records WHERE borrow_id = ? AND status='Borrowed'"); $stmt->execute([$input['borrowId']]); $record = $stmt->fetch();
            if (!$record) { echo fail('This book is not currently borrowed.'); break; }

            $pdo->beginTransaction();
            $stmt = $pdo->prepare("UPDATE borrow_records SET status='Returned', date_returned=NOW(), remarks=? WHERE borrow_id=?");
            $stmt->execute([$input['remarks'] ?: 'Returned', $input['borrowId']]);
            $stmt = $pdo->prepare("UPDATE books SET status='Available' WHERE book_id=?"); $stmt->execute([$record['book_id']]);
            $pdo->commit();
            echo ok(null, 'Book returned.');
            break;

        case 'getBorrowRecords':
            $sql = "SELECT r.* FROM borrow_records r JOIN students s ON r.student_id = s.student_id JOIN users u ON s.user_id = u.user_id JOIN books b ON r.book_id = b.book_id WHERE 1=1";
            $params = [];
            if (!empty($_GET['status']) && $_GET['status'] !== 'all') {
                if ($_GET['status'] === 'Overdue') { $sql .= " AND r.status = 'Borrowed' AND r.due_date < ?"; $params[] = $today; }
                else { $sql .= " AND r.status = ?"; $params[] = $_GET['status']; }
            }
            if (!empty($_GET['college'])) { $sql .= " AND s.college = ?"; $params[] = $_GET['college']; }
            if (!empty($_GET['course'])) { $sql .= " AND s.course = ?"; $params[] = $_GET['course']; }
            if (!empty($_GET['keyword'])) {
                $kw = '%' . $_GET['keyword'] . '%';
                $sql .= " AND (r.borrow_id LIKE ? OR b.book_id LIKE ? OR b.title LIKE ? OR b.author LIKE ? OR b.publisher LIKE ? OR s.student_id LIKE ? OR u.first_name LIKE ? OR u.last_name LIKE ? OR CONCAT(u.first_name, ' ', u.last_name) LIKE ?)";
                array_push($params, $kw, $kw, $kw, $kw, $kw, $kw, $kw, $kw, $kw);
            }
            $sql .= (($_GET['sort'] ?? '') === 'due') ? " ORDER BY r.due_date ASC, r.date_requested DESC" : " ORDER BY r.date_requested DESC";
            $stmt = $pdo->prepare($sql); $stmt->execute($params);
            $records = array_map(function($r) use ($pdo) { return enrichRecord($pdo, $r); }, $stmt->fetchAll());
            echo ok($records);
            break;

        case 'getMyBooks':
            $stmt = $pdo->prepare("SELECT * FROM borrow_records WHERE student_id = ? ORDER BY date_requested DESC");
            $stmt->execute([$_GET['studentId']]);
            $records = array_map(function($r) use ($pdo) { return enrichRecord($pdo, $r); }, $stmt->fetchAll());
            $pending = array_values(array_filter($records, fn($r) => $r['status'] === 'Pending'));
            $borrowed = array_values(array_filter($records, fn($r) => $r['status'] === 'Borrowed'));
            echo ok(['pending' => $pending, 'borrowed' => $borrowed, 'history' => $records]);
            break;

        case 'getDashboardStats':
            $stmt = $pdo->query("SELECT 
                (SELECT COUNT(*) FROM books) as total_books,
                (SELECT COUNT(*) FROM books WHERE status='Available') as available,
                (SELECT COUNT(*) FROM books WHERE status='Borrowed') as borrowed,
                (SELECT COUNT(*) FROM borrow_records WHERE status='Pending') as pending_requests,
                (SELECT COUNT(*) FROM borrow_records WHERE status='Borrowed' AND due_date < '$today') as overdue,
                (SELECT COUNT(*) FROM students) as total_students");
            echo ok($stmt->fetch());
            break;

        case 'getCollegeStats':
            $stmt = $pdo->query("SELECT s.college, 
                SUM(CASE WHEN r.date_borrowed = '$today' THEN 1 ELSE 0 END) as today,
                SUM(CASE WHEN r.date_borrowed BETWEEN DATE_SUB('$today', INTERVAL 6 DAY) AND '$today' THEN 1 ELSE 0 END) as week,
                SUM(CASE WHEN r.date_borrowed BETWEEN DATE_SUB('$today', INTERVAL 29 DAY) AND '$today' THEN 1 ELSE 0 END) as month
                FROM borrow_records r JOIN students s ON r.student_id = s.student_id 
                WHERE r.status IN ('Borrowed', 'Returned') GROUP BY s.college");
            echo ok($stmt->fetchAll());
            break;

        case 'resetSampleData':
            $pdo->exec("SET FOREIGN_KEY_CHECKS = 0;");
            $pdo->exec("TRUNCATE TABLE borrow_records; TRUNCATE TABLE books; TRUNCATE TABLE students; TRUNCATE TABLE users;");
            $pdo->exec("SET FOREIGN_KEY_CHECKS = 1;");
            
            // Re-insert librarian
            $hash = password_hash('lib123', PASSWORD_DEFAULT);
            $pdo->exec("INSERT INTO users (username, password, role, first_name, last_name) VALUES ('librarian', '$hash', 'librarian', 'Victoria', 'Lim')");
            
            // Sample Books
            $pdo->exec("INSERT INTO books (title, author, publisher) VALUES 
                ('Noli Me Tangere', 'José Rizal', 'Adarna House'), 
                ('El Filibusterismo', 'José Rizal', 'Adarna House'),
                ('Database System Concepts', 'Silberschatz', 'McGraw-Hill'),
                ('Introduction to Algorithms', 'Cormen', 'MIT Press')");
            
            // Sample Student (ID: 202380020, Pass: 202380020)
            $shash = password_hash('202380020', PASSWORD_DEFAULT);
            $pdo->exec("INSERT INTO users (password, role, first_name, last_name) VALUES ('$shash', 'student', 'Gail', 'Sanchez')");
            $uid = $pdo->lastInsertId();
            $pdo->exec("INSERT INTO students (student_id, user_id, college, course) VALUES ('202380020', $uid, 'College of Sciences', 'Bachelor of Science in Information Technology')");

            echo ok(null, 'Sample data restored.');
            break;

        default:
            echo fail('Unknown action.');
    }
} catch (Exception $e) {
    error_log('PSU Library API error: ' . $e->getMessage());
    echo fail('Server error. Please try again.');
}
?>