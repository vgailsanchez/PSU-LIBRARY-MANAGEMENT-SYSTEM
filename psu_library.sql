-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Nov 26, 2026 at 06:00 PM
-- Server version: 10.11.16-MariaDB
-- PHP Version: 8.3.36

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `psu_library`
--

-- --------------------------------------------------------

--
-- Table structure for table `books`
--

CREATE TABLE `books` (
  `book_id` int(11) NOT NULL,
  `title` varchar(150) NOT NULL,
  `author` varchar(255) NOT NULL,
  `publisher` varchar(255) NOT NULL,
  `category_id` int(11) DEFAULT NULL,
  `status` enum('Available','Borrowed') DEFAULT 'Available'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `books`
--

INSERT INTO `books` (`book_id`, `title`, `author`, `publisher`, `category_id`, `status`) VALUES
(1, 'Noli Me Tangere', 'José Rizal', 'Adarna House', 2, 'Available'),
(2, 'El Filibusterismo', 'José Rizal', 'Adarna House', 2, 'Available'),
(3, 'Database System Concepts', 'Silberschatz', 'McGraw-Hill', 5, 'Available'),
(4, 'Introduction to Algorithms', 'Cormen', 'MIT Press', 6, 'Available'),
(5, 'Clean Code', 'Robert C. Martin', 'Prentice Hall', 6, 'Available'),
(6, 'The Pragmatic Programmer', 'Andrew Hunt', 'Addison-Wesley', 6, 'Available'),
(7, 'Web Design with HTML, CSS and JavaScript', 'Jon Duckett', 'Wiley', 7, 'Available'),
(8, 'JavaScript: The Good Parts', 'Douglas Crockford', 'O''Reilly', 7, 'Available'),
(9, 'Learning PHP, MySQL and JavaScript', 'Robin Nixon', 'O''Reilly', 3, 'Available'),
(10, 'Design Patterns', 'Gamma et al.', 'Addison-Wesley', 8, 'Available'),
(11, 'Software Engineering', 'Ian Sommerville', 'Pearson', 8, 'Available'),
(12, 'Operating System Concepts', 'Silberschatz', 'Wiley', 4, 'Available'),
(13, 'Computer Networks', 'Tanenbaum', 'Pearson', 4, 'Available'),
(14, 'Data Structures and Algorithms in Java', 'Goodrich', 'Wiley', 6, 'Available'),
(15, 'SQL for Dummies', 'Allen Taylor', 'Wiley', 5, 'Available'),
(16, 'MySQL Cookbook', 'Paul DuBois', 'O''Reilly', 5, 'Available'),
(17, 'Python Crash Course', 'Eric Matthes', 'No Starch Press', 6, 'Available'),
(18, 'Introduction to the Theory of Computation', 'Sipser', 'Cengage', 4, 'Available'),
(19, 'Discrete Mathematics and Its Applications', 'Rosen', 'McGraw-Hill', 9, 'Available'),
(20, 'Calculus', 'James Stewart', 'Cengage', 9, 'Borrowed'),
(21, 'Elementary Statistics', 'Mario Triola', 'Pearson', 10, 'Borrowed'),
(22, 'College Physics', 'Serway', 'Cengage', 11, 'Borrowed'),
(23, 'General Chemistry', 'Petrucci', 'Pearson', 12, 'Borrowed'),
(24, 'Biology', 'Campbell', 'Pearson', 13, 'Borrowed'),
(25, 'Marine Biology', 'Castro and Huber', 'McGraw-Hill', 14, 'Borrowed'),
(26, 'Environmental Science', 'Miller', 'Cengage', 15, 'Borrowed'),
(27, 'Fundamentals of Nursing', 'Kozier', 'Pearson', 16, 'Borrowed'),
(28, 'Midwifery Practice', 'Johnson', 'Elsevier', 17, 'Borrowed'),
(29, 'Community Health Nursing', 'Stanhope', 'Elsevier', 18, 'Borrowed'),
(30, 'Psychology in Modules', 'Myers', 'Worth', 19, 'Borrowed'),
(31, 'Introduction to Social Work', 'Zastrow', 'Cengage', 20, 'Borrowed'),
(32, 'Philippine Political Science', 'Abinales', 'UP Press', 21, 'Borrowed'),
(33, 'Philippine History', 'Agoncillo', 'UP Press', 22, 'Borrowed'),
(34, 'Public Relations Principles', 'Cutlip', 'Pearson', 23, 'Borrowed'),
(35, 'Accounting Principles', 'Weygandt', 'Wiley', 24, 'Available'),
(36, 'Managerial Accounting', 'Garrison', 'McGraw-Hill', 25, 'Available'),
(37, 'Principles of Management', 'Robbins', 'Pearson', 26, 'Available'),
(38, 'Economics', 'McConnell', 'McGraw-Hill', 27, 'Available'),
(39, 'Corporate Finance', 'Ross', 'McGraw-Hill', 28, 'Available'),
(40, 'Marketing Management', 'Kotler', 'Pearson', 29, 'Available'),
(41, 'Entrepreneurship in the Philippines', 'Hisrich', 'McGraw-Hill', 30, 'Available'),
(42, 'Public Administration Basics', 'Stillman', 'Cengage', 31, 'Available'),
(43, 'Introduction to Criminology', 'Siegel', 'Cengage', 32, 'Available'),
(44, 'Architectural Design', 'Ching', 'Wiley', 33, 'Available'),
(45, 'Structural Theory', 'Singer', 'Wiley', 34, 'Available'),
(46, 'Electrical Engineering Principles', 'Hambley', 'Pearson', 35, 'Available'),
(47, 'Machine Design', 'Shigley', 'McGraw-Hill', 36, 'Available'),
(48, 'Petroleum Engineering Handbook', 'Economides', 'Wiley', 37, 'Available'),
(49, 'Hospitality Management', 'Barrows', 'Pearson', 38, 'Available'),
(50, 'Tourism Principles', 'Cooper', 'Pearson', 39, 'Available');

-- --------------------------------------------------------

--
-- Table structure for table `borrow_records`
--

CREATE TABLE `borrow_records` (
  `borrow_id` int(11) NOT NULL,
  `student_id` varchar(9) NOT NULL,
  `book_id` int(11) NOT NULL,
  `date_requested` datetime NOT NULL,
  `date_borrowed` date NOT NULL,
  `due_date` date NOT NULL,
  `date_approved` datetime DEFAULT NULL,
  `date_returned` datetime DEFAULT NULL,
  `status` enum('Pending','Borrowed','Returned','Declined','Cancelled','Overdue') NOT NULL,
  `remarks` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `borrow_records`
--

INSERT INTO `borrow_records` (`borrow_id`, `student_id`, `book_id`, `date_requested`, `date_borrowed`, `due_date`, `date_approved`, `date_returned`, `status`, `remarks`) VALUES
(1, '202380001', 5, '2026-11-25 10:30:00', '2026-11-26', '2026-12-03', NULL, NULL, 'Pending', NULL),
(2, '202380002', 6, '2026-11-25 10:30:00', '2026-11-27', '2026-12-04', NULL, NULL, 'Pending', NULL),
(3, '202380003', 7, '2026-11-25 10:30:00', '2026-11-28', '2026-12-05', NULL, NULL, 'Pending', NULL),
(4, '202380004', 8, '2026-11-25 10:30:00', '2026-11-29', '2026-12-06', NULL, NULL, 'Pending', NULL),
(5, '202380005', 9, '2026-11-25 10:30:00', '2026-11-26', '2026-12-07', NULL, NULL, 'Pending', NULL),
(6, '202380006', 10, '2026-11-25 10:30:00', '2026-11-27', '2026-12-08', NULL, NULL, 'Pending', NULL),
(7, '202380007', 11, '2026-11-25 10:30:00', '2026-11-28', '2026-12-09', NULL, NULL, 'Pending', NULL),
(8, '202380008', 12, '2026-11-25 10:30:00', '2026-11-29', '2026-12-03', NULL, NULL, 'Pending', NULL),
(9, '202380009', 13, '2026-11-25 10:30:00', '2026-11-26', '2026-12-04', NULL, NULL, 'Pending', NULL),
(10, '202380010', 14, '2026-11-25 10:30:00', '2026-11-27', '2026-12-05', NULL, NULL, 'Pending', NULL),
(11, '202380011', 15, '2026-11-25 10:30:00', '2026-11-28', '2026-12-06', NULL, NULL, 'Pending', NULL),
(12, '202380012', 16, '2026-11-25 10:30:00', '2026-11-29', '2026-12-07', NULL, NULL, 'Pending', NULL),
(13, '202380013', 20, '2026-10-22 10:30:00', '2026-10-27', '2026-11-08', '2026-10-23 11:00:00', NULL, 'Borrowed', NULL),
(14, '202380014', 21, '2026-10-23 10:30:00', '2026-10-29', '2026-11-10', '2026-10-24 11:00:00', NULL, 'Borrowed', NULL),
(15, '202380015', 22, '2026-10-24 10:30:00', '2026-10-31', '2026-11-12', '2026-10-25 11:00:00', NULL, 'Borrowed', NULL),
(16, '202380016', 23, '2026-10-25 10:30:00', '2026-11-02', '2026-11-14', '2026-10-26 11:00:00', NULL, 'Borrowed', NULL),
(17, '202380017', 24, '2026-10-26 10:30:00', '2026-11-04', '2026-11-16', '2026-10-27 11:00:00', NULL, 'Borrowed', NULL),
(18, '202380018', 25, '2026-10-27 10:30:00', '2026-11-06', '2026-11-18', '2026-10-28 11:00:00', NULL, 'Borrowed', NULL),
(19, '202380019', 26, '2026-10-28 10:30:00', '2026-11-08', '2026-11-20', '2026-10-29 11:00:00', NULL, 'Borrowed', NULL),
(20, '202380020', 27, '2026-10-29 10:30:00', '2026-11-10', '2026-11-22', '2026-10-30 11:00:00', NULL, 'Borrowed', NULL),
(21, '202380021', 28, '2026-10-30 10:30:00', '2026-11-12', '2026-11-24', '2026-10-31 11:00:00', NULL, 'Borrowed', NULL),
(22, '202380022', 29, '2026-10-31 10:30:00', '2026-11-14', '2026-11-26', '2026-11-01 11:00:00', NULL, 'Borrowed', NULL),
(23, '202380023', 30, '2026-11-01 10:30:00', '2026-11-16', '2026-11-28', '2026-11-02 11:00:00', NULL, 'Borrowed', NULL),
(24, '202380024', 31, '2026-11-02 10:30:00', '2026-11-18', '2026-11-30', '2026-11-03 11:00:00', NULL, 'Borrowed', NULL),
(25, '202380025', 32, '2026-11-03 10:30:00', '2026-11-20', '2026-12-02', '2026-11-04 11:00:00', NULL, 'Borrowed', NULL),
(26, '202380026', 33, '2026-11-04 10:30:00', '2026-11-22', '2026-12-04', '2026-11-05 11:00:00', NULL, 'Borrowed', NULL),
(27, '202380027', 34, '2026-11-05 10:30:00', '2026-11-24', '2026-12-06', '2026-11-06 11:00:00', NULL, 'Borrowed', NULL),
(28, '202380028', 1, '2026-09-17 10:30:00', '2026-09-22', '2026-10-06', '2026-09-23 11:00:00', '2026-10-05 15:00:00', 'Returned', 'Returned in good condition'),
(29, '202380029', 2, '2026-09-18 10:30:00', '2026-09-23', '2026-10-07', '2026-09-24 11:00:00', '2026-10-06 15:00:00', 'Returned', 'Returned in good condition'),
(30, '202380030', 3, '2026-09-19 10:30:00', '2026-09-24', '2026-10-08', '2026-09-25 11:00:00', '2026-10-07 15:00:00', 'Returned', 'Returned in good condition'),
(31, '202380031', 4, '2026-09-20 10:30:00', '2026-09-25', '2026-10-09', '2026-09-26 11:00:00', '2026-10-08 15:00:00', 'Returned', 'Returned in good condition'),
(32, '202380032', 5, '2026-09-21 10:30:00', '2026-09-26', '2026-10-10', '2026-09-27 11:00:00', '2026-10-09 15:00:00', 'Returned', 'Returned in good condition'),
(33, '202380033', 6, '2026-09-22 10:30:00', '2026-09-27', '2026-10-11', '2026-09-28 11:00:00', '2026-10-10 15:00:00', 'Returned', 'Returned in good condition'),
(34, '202380034', 7, '2026-09-23 10:30:00', '2026-09-28', '2026-10-12', '2026-09-29 11:00:00', '2026-10-11 15:00:00', 'Returned', 'Returned in good condition'),
(35, '202380035', 8, '2026-09-24 10:30:00', '2026-09-29', '2026-10-13', '2026-09-30 11:00:00', '2026-10-12 15:00:00', 'Returned', 'Returned in good condition'),
(36, '202380036', 9, '2026-09-25 10:30:00', '2026-09-30', '2026-10-14', '2026-10-01 11:00:00', '2026-10-13 15:00:00', 'Returned', 'Returned in good condition'),
(37, '202380037', 10, '2026-09-26 10:30:00', '2026-10-01', '2026-10-15', '2026-10-02 11:00:00', '2026-10-14 15:00:00', 'Returned', 'Returned in good condition'),
(38, '202380038', 11, '2026-09-27 10:30:00', '2026-10-02', '2026-10-16', '2026-10-03 11:00:00', '2026-10-15 15:00:00', 'Returned', 'Returned in good condition'),
(39, '202380039', 12, '2026-09-28 10:30:00', '2026-10-03', '2026-10-17', '2026-10-04 11:00:00', '2026-10-16 15:00:00', 'Returned', 'Returned in good condition'),
(40, '202380040', 13, '2026-09-29 10:30:00', '2026-10-04', '2026-10-18', '2026-10-05 11:00:00', '2026-10-17 15:00:00', 'Returned', 'Returned in good condition'),
(41, '202380041', 14, '2026-09-30 10:30:00', '2026-10-05', '2026-10-19', '2026-10-06 11:00:00', '2026-10-18 15:00:00', 'Returned', 'Returned in good condition'),
(42, '202380042', 15, '2026-10-01 10:30:00', '2026-10-06', '2026-10-20', '2026-10-07 11:00:00', '2026-10-19 15:00:00', 'Returned', 'Returned in good condition'),
(43, '202380043', 16, '2026-10-02 10:30:00', '2026-10-07', '2026-10-21', '2026-10-08 11:00:00', '2026-10-20 15:00:00', 'Returned', 'Returned in good condition'),
(44, '202380044', 17, '2026-10-03 10:30:00', '2026-10-08', '2026-10-22', '2026-10-09 11:00:00', '2026-10-21 15:00:00', 'Returned', 'Returned in good condition'),
(45, '202380045', 18, '2026-10-04 10:30:00', '2026-10-09', '2026-10-23', '2026-10-10 11:00:00', '2026-10-22 15:00:00', 'Returned', 'Returned in good condition'),
(46, '202380001', 40, '2026-11-20 10:30:00', '2026-11-21', '2026-11-28', NULL, NULL, 'Declined', 'Copy reserved for class use'),
(47, '202380002', 41, '2026-11-20 10:30:00', '2026-11-21', '2026-11-28', NULL, NULL, 'Declined', 'Copy reserved for class use'),
(48, '202380003', 42, '2026-11-20 10:30:00', '2026-11-21', '2026-11-28', NULL, NULL, 'Declined', 'Copy reserved for class use'),
(49, '202380004', 45, '2026-11-22 10:30:00', '2026-11-23', '2026-11-30', NULL, NULL, 'Cancelled', 'Cancelled by student'),
(50, '202380005', 46, '2026-11-22 10:30:00', '2026-11-23', '2026-11-30', NULL, NULL, 'Cancelled', 'Cancelled by student');

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `category_id` int(11) NOT NULL,
  `category_name` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`category_id`, `category_name`) VALUES
(1, 'General Reference'),
(2, 'Philippine Literature'),
(3, 'Information Technology'),
(4, 'Computer Science'),
(5, 'Database Systems'),
(6, 'Programming'),
(7, 'Web Development'),
(8, 'Software Engineering'),
(9, 'Mathematics'),
(10, 'Statistics'),
(11, 'Physics'),
(12, 'Chemistry'),
(13, 'Biology'),
(14, 'Marine Biology'),
(15, 'Environmental Science'),
(16, 'Nursing'),
(17, 'Midwifery'),
(18, 'Public Health'),
(19, 'Psychology'),
(20, 'Social Work'),
(21, 'Political Science'),
(22, 'Philippine Studies'),
(23, 'Communication'),
(24, 'Accountancy'),
(25, 'Management Accounting'),
(26, 'Business Administration'),
(27, 'Economics'),
(28, 'Finance'),
(29, 'Marketing'),
(30, 'Entrepreneurship'),
(31, 'Public Administration'),
(32, 'Criminology'),
(33, 'Architecture'),
(34, 'Civil Engineering'),
(35, 'Electrical Engineering'),
(36, 'Mechanical Engineering'),
(37, 'Petroleum Engineering'),
(38, 'Hospitality Management'),
(39, 'Tourism Management'),
(40, 'Education');

-- --------------------------------------------------------

--
-- Table structure for table `students`
--

CREATE TABLE `students` (
  `student_id` varchar(9) NOT NULL,
  `user_id` int(11) NOT NULL,
  `college` varchar(255) NOT NULL,
  `course` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `students`
--

INSERT INTO `students` (`student_id`, `user_id`, `college`, `course`) VALUES
('202380001', 2, 'College of Arts and Humanities', 'Bachelor of Arts in Communication'),
('202380002', 3, 'College of Business and Accountancy', 'Bachelor of Science in Accountancy'),
('202380003', 4, 'College of Criminal Justice Education', 'Bachelor of Science in Criminology'),
('202380004', 5, 'College of Engineering, Architecture and Technology', 'Bachelor of Science in Civil Engineering'),
('202380005', 6, 'College of Hospitality Management and Tourism', 'Bachelor of Science in Hospitality Management'),
('202380006', 7, 'College of Nursing and Health Sciences', 'Bachelor of Science in Nursing'),
('202380007', 8, 'College of Sciences', 'Bachelor of Science in Information Technology'),
('202380008', 9, 'College of Teacher Education', 'Bachelor of Elementary Education'),
('202380009', 10, 'College of Arts and Humanities', 'Bachelor of Arts in Communication'),
('202380010', 11, 'College of Business and Accountancy', 'Bachelor of Science in Accountancy'),
('202380011', 12, 'College of Criminal Justice Education', 'Bachelor of Science in Criminology'),
('202380012', 13, 'College of Engineering, Architecture and Technology', 'Bachelor of Science in Civil Engineering'),
('202380013', 14, 'College of Hospitality Management and Tourism', 'Bachelor of Science in Hospitality Management'),
('202380014', 15, 'College of Nursing and Health Sciences', 'Bachelor of Science in Nursing'),
('202380015', 16, 'College of Sciences', 'Bachelor of Science in Information Technology'),
('202380016', 17, 'College of Teacher Education', 'Bachelor of Elementary Education'),
('202380017', 18, 'College of Arts and Humanities', 'Bachelor of Arts in Communication'),
('202380018', 19, 'College of Business and Accountancy', 'Bachelor of Science in Accountancy'),
('202380019', 20, 'College of Criminal Justice Education', 'Bachelor of Science in Criminology'),
('202380020', 21, 'College of Sciences', 'Bachelor of Science in Information Technology'),
('202380021', 22, 'College of Hospitality Management and Tourism', 'Bachelor of Science in Hospitality Management'),
('202380022', 23, 'College of Nursing and Health Sciences', 'Bachelor of Science in Nursing'),
('202380023', 24, 'College of Sciences', 'Bachelor of Science in Information Technology'),
('202380024', 25, 'College of Teacher Education', 'Bachelor of Elementary Education'),
('202380025', 26, 'College of Arts and Humanities', 'Bachelor of Arts in Communication'),
('202380026', 27, 'College of Business and Accountancy', 'Bachelor of Science in Accountancy'),
('202380027', 28, 'College of Criminal Justice Education', 'Bachelor of Science in Criminology'),
('202380028', 29, 'College of Engineering, Architecture and Technology', 'Bachelor of Science in Civil Engineering'),
('202380029', 30, 'College of Hospitality Management and Tourism', 'Bachelor of Science in Hospitality Management'),
('202380030', 31, 'College of Nursing and Health Sciences', 'Bachelor of Science in Nursing'),
('202380031', 32, 'College of Sciences', 'Bachelor of Science in Information Technology'),
('202380032', 33, 'College of Teacher Education', 'Bachelor of Elementary Education'),
('202380033', 34, 'College of Arts and Humanities', 'Bachelor of Arts in Communication'),
('202380034', 35, 'College of Business and Accountancy', 'Bachelor of Science in Accountancy'),
('202380035', 36, 'College of Criminal Justice Education', 'Bachelor of Science in Criminology'),
('202380036', 37, 'College of Engineering, Architecture and Technology', 'Bachelor of Science in Civil Engineering'),
('202380037', 38, 'College of Hospitality Management and Tourism', 'Bachelor of Science in Hospitality Management'),
('202380038', 39, 'College of Nursing and Health Sciences', 'Bachelor of Science in Nursing'),
('202380039', 40, 'College of Sciences', 'Bachelor of Science in Information Technology'),
('202380040', 41, 'College of Teacher Education', 'Bachelor of Elementary Education'),
('202380041', 42, 'College of Arts and Humanities', 'Bachelor of Arts in Communication'),
('202380042', 43, 'College of Business and Accountancy', 'Bachelor of Science in Accountancy'),
('202380043', 44, 'College of Criminal Justice Education', 'Bachelor of Science in Criminology'),
('202380044', 45, 'College of Engineering, Architecture and Technology', 'Bachelor of Science in Civil Engineering'),
('202380045', 46, 'College of Hospitality Management and Tourism', 'Bachelor of Science in Hospitality Management'),
('202380046', 47, 'College of Nursing and Health Sciences', 'Bachelor of Science in Nursing'),
('202380047', 48, 'College of Sciences', 'Bachelor of Science in Information Technology'),
('202380048', 49, 'College of Teacher Education', 'Bachelor of Elementary Education'),
('202380049', 50, 'College of Arts and Humanities', 'Bachelor of Arts in Communication');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `user_id` int(11) NOT NULL,
  `username` varchar(50) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('student','librarian') NOT NULL,
  `first_name` varchar(50) NOT NULL,
  `middle_name` varchar(50) DEFAULT NULL,
  `last_name` varchar(50) NOT NULL,
  `contact_number` varchar(15) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`user_id`, `username`, `password`, `role`, `first_name`, `middle_name`, `last_name`, `contact_number`) VALUES
(1, 'librarian', '$2y$10$ASKcoyLxTCxB9uiFtVIOqe7urdKDWZB3qolH/Eja9t9Z/DmFq43VK', 'librarian', 'Victoria', NULL, 'Lim', NULL),
(2, NULL, '$2y$10$MOMoUIdZXN21pgvQ/JRl5epazopS5BfTiJCj83jY7ahxrG3komXNS', 'student', 'Ana', NULL, 'Reyes', '09900000002'),
(3, NULL, '$2y$10$FuQHti5Wt5VFsJufeWofduwuM6GA0t8AdlAIIWD6E4rGj/StimRI.', 'student', 'Ben', NULL, 'Santos', '09900000003'),
(4, NULL, '$2y$10$g2HR.uhFowjcPW2Eb9ZpJufExCsBRpawMfO31mdmjlo3rFPLpc.k6', 'student', 'Carlo', NULL, 'Cruz', '09900000004'),
(5, NULL, '$2y$10$GlbZId2iQB2k/l/xkLPqgOjDhlkQNaY2loGy2mjldt5yDWHnn1XAa', 'student', 'Dina', NULL, 'Fernandez', '09900000005'),
(6, NULL, '$2y$10$zgqdywmL16011L9tRo.Azu.K/H1Xm48Xly6fVrn3AcxXdxUgLt8tG', 'student', 'Elena', NULL, 'Garcia', '09900000006'),
(7, NULL, '$2y$10$NXGqi8WZTpgyva0Ug14HWOv.p/r8UPD7Gw1.VjRCZxgpMSDd8wFaK', 'student', 'Floyd', NULL, 'Lopez', '09900000007'),
(8, NULL, '$2y$10$7x4fTDgfls4i2wJ3x2fHh.E5XTy7zR9BdgaU0Dg1DHlD8dA/RiEsm', 'student', 'Gina', NULL, 'Manalo', '09900000008'),
(9, NULL, '$2y$10$I1s3F6yBRtOn/O.3IpiqwegE30zWTCzo6ye1xqkoupaCLPxMBkHLS', 'student', 'Hector', NULL, 'Navarro', '09900000009'),
(10, NULL, '$2y$10$wHdvGDM8jEr7BZZVBjUA3.Jm2A8UrOGAes8Y7HGxk7yceS8GD/a3S', 'student', 'Irene', NULL, 'Ocampo', '09900000010'),
(11, NULL, '$2y$10$MEt4vrOP/XlYrgsZc4214.YG.BcKeOpkJQs56oEjr2E3DdboxfdaS', 'student', 'Jay', NULL, 'Perez', '09900000011'),
(12, NULL, '$2y$10$Gb8tIRFRcPdST4o/6WwH2uFwalIidxlPAs0QT9qJoiQAZnOp/63vW', 'student', 'Karen', NULL, 'Quinto', '09900000012'),
(13, NULL, '$2y$10$6SNdjQpaYs5nmfdJQWDKx.4tz//F5ACW/RlKZXshGsOrSLg32kSNG', 'student', 'Leo', NULL, 'Ramos', '09900000013'),
(14, NULL, '$2y$10$epis0Mqkfj/GBm.UodyTueb4MZdBiMAuKsHmwHlmypw7.Ggw6mriG', 'student', 'Maria', NULL, 'Silva', '09900000014'),
(15, NULL, '$2y$10$1H4T2aiIwZe7cwnQfDnphe12iUFqBTOLDj3ox/DUZqGatgyb2zvWO', 'student', 'Nico', NULL, 'Torres', '09900000015'),
(16, NULL, '$2y$10$9RxK2zD7B7kG8BQXlxp/kuj10tsMVmOW5s1AopmzTuGKdpoMs6TCm', 'student', 'Olivia', NULL, 'Uy', '09900000016'),
(17, NULL, '$2y$10$sqoGQy/ZV5hVq3e9CxOshOBDslUNCff2ffcBil/CbyP12FrTBbsZO', 'student', 'Paolo', NULL, 'Vargas', '09900000017'),
(18, NULL, '$2y$10$zT9.RMGFdn1h8K81gNvbguIDl8IRgRIV4Ohxz7OsbzeUehYpzG892', 'student', 'Quinn', NULL, 'Wong', '09900000018'),
(19, NULL, '$2y$10$GM9hXJ/ytX8GyxdARB5FHewff3NSbe9nQtGC8Zks/JPMnxTftjjMu', 'student', 'Rhea', NULL, 'Yap', '09900000019'),
(20, NULL, '$2y$10$ma25R3l4s4DFw52J9ameZuKah2rjPvzRQadWWce6M6f0OCexM3xcm', 'student', 'Sam', NULL, 'Zamora', '09900000020'),
(21, NULL, '$2y$10$3/aD9hnbvng9ptu06.5Y9eu6PdjaoK96MbCDiwyPbI9ehWx.gjNJK', 'student', 'Gail', NULL, 'Sanchez', '09900000021'),
(22, NULL, '$2y$10$RbNTEUYDSXNDuWJzyRXhg.01e00gQV/YDTwy2k5QidxVgQpdyXlfu', 'student', 'Tina', NULL, 'Aquino', '09900000022'),
(23, NULL, '$2y$10$Pnodmz.flM2Vjhn9qbCHbenv6.ykQVTrnNXfSwpUxkm3MKvtOvKlS', 'student', 'Ulysses', NULL, 'Bautista', '09900000023'),
(24, NULL, '$2y$10$bsJX/7qQPcWPSlatGtnaW.UcHUjrj3BNoYNukAOTzvmUIC7uJ41Qa', 'student', 'Vera', NULL, 'Castillo', '09900000024'),
(25, NULL, '$2y$10$WP0W8TEID2mn64aCFJ6Y1ukZ8dUCt00M5CcrNLlqVABbBckFkPqqK', 'student', 'Wendy', NULL, 'Dela Cruz', '09900000025'),
(26, NULL, '$2y$10$3AVdf05B8XNa7O6fh18nZ.riL2Pl3Po0xhGKgMsVI6WwQkqhQ0htq', 'student', 'Xavier', NULL, 'Espiritu', '09900000026'),
(27, NULL, '$2y$10$mzdX8TFHVienR0x3lIFOpeqVM3WZNNR5XEFTP7iWZFZhtlk0QqiX6', 'student', 'Yna', NULL, 'Franco', '09900000027'),
(28, NULL, '$2y$10$B8o5Ks51tgLeqxI.zYG2IeITOCd.C7CwC3exqg6eVg6KqNibS5QUe', 'student', 'Zoe', NULL, 'Gonzales', '09900000028'),
(29, NULL, '$2y$10$JQFGV8h7.6h4SQBxT92FueEs1EQaH1z6RDJbNG7fVAfMcAFmY0X9K', 'student', 'Alma', NULL, 'Hernandez', '09900000029'),
(30, NULL, '$2y$10$7SYbM6ZsJCFMfYh5oBjzw.7ZGattTnlAo2IdU5UXtqAXm0kSRB4Tu', 'student', 'Bryan', NULL, 'Ibarra', '09900000030'),
(31, NULL, '$2y$10$iyrxgZq/Xlozbje.AIMsguox6798WIpMsRGyOl8FIjgX/c9w.kClK', 'student', 'Cindy', NULL, 'Javier', '09900000031'),
(32, NULL, '$2y$10$jZhDLecm19r5uNA.qo5jreWeZLOqeSNm2bRYC7sflNItSUK8fKdcG', 'student', 'Dennis', NULL, 'Khan', '09900000032'),
(33, NULL, '$2y$10$78bkQ8pfDc.4jF6fzz7BhOmr2AsnE/C78.0w0OepcfqHNwPI//aZe', 'student', 'Erma', NULL, 'Laguna', '09900000033'),
(34, NULL, '$2y$10$2ooZC02xQvsUe8BnuL9R2esl3jHDayxGe6Z7a2tRmy7lWg7q/xbwe', 'student', 'Frank', NULL, 'Mendoza', '09900000034'),
(35, NULL, '$2y$10$OG8bQ9Xx6HJpUe3rP8f0vu7jNl1N7DV/Xvc4NoDv4IE8k35lJd97e', 'student', 'Grace', NULL, 'Nunez', '09900000035'),
(36, NULL, '$2y$10$3a8a5u299bgFgwXmYhNsc.Ga6dF3P/5hiykNNrtznuwvVwvW4YP6W', 'student', 'Homer', NULL, 'Ortega', '09900000036'),
(37, NULL, '$2y$10$x92OvAsjcWmFLb1OpfKVyOU.EtZlBNtZsaonlTfm6eCifxLsUXQTa', 'student', 'Isabel', NULL, 'Padilla', '09900000037'),
(38, NULL, '$2y$10$jvBdEHSNkk5k5r6Tk34WouyoHKofgIPcpO6JVE.4UrtZs39/Yy/MO', 'student', 'Jorge', NULL, 'Quimson', '09900000038'),
(39, NULL, '$2y$10$AUG2A/Rvm9OFS7lXR8EjHeIJhCCv0b94rHqmu4LJ4KIgiFRtswprG', 'student', 'Katrina', NULL, 'Rivera', '09900000039'),
(40, NULL, '$2y$10$X0aIj4.OKjEYFR77w6DYQOGtM1qVTGsqsmhbuBtIEyRPMr30NQ3le', 'student', 'Luis', NULL, 'Salazar', '09900000040'),
(41, NULL, '$2y$10$UftFghRxLlJPYwYjU9/Gr.AzQBPXT.Yhw.ayY422tkNVfGQguLgOW', 'student', 'Mylene', NULL, 'Tan', '09900000041'),
(42, NULL, '$2y$10$m8j4YTZNlWO/XX0YAsPy9umElgBYZbMZ7hi0VCJZ2A5xwQdjdnfzi', 'student', 'Nestor', NULL, 'Urbina', '09900000042'),
(43, NULL, '$2y$10$11L3/t8KybkfxzTNKC43E..m9EtpBp2BTWO3uzG0sgWF2D5ldEkma', 'student', 'Oscar', NULL, 'Valdez', '09900000043'),
(44, NULL, '$2y$10$cxBs.ajaO9fP3tc3nMNoD.A5Fx.ybM5CCHqB.dBmkRa1UznVzMgdy', 'student', 'Pilar', NULL, 'Villa', '09900000044'),
(45, NULL, '$2y$10$NT3wtwXrKGiJTF5.VynrqerBKUg45AYePqzy//QQysadiMHw.V0Xa', 'student', 'Rogelio', NULL, 'Waters', '09900000045'),
(46, NULL, '$2y$10$VDIWHnrSau26d2FG5me.AOFoVYv3/BrUaTCJqqiEmtr.oSLcEyE6O', 'student', 'Sonia', NULL, 'Yturralde', '09900000046'),
(47, NULL, '$2y$10$q0LT4agwb2QAO1YGhpL.VOcypkw5UNa5f4rE3t0wiW0BXogS3SsA6', 'student', 'Tristan', NULL, 'Zulueta', '09900000047'),
(48, NULL, '$2y$10$0de0dsAsrq9VkPG3JFVAneGfMjNhN12dnzTTXljwms5Grm42NSWoS', 'student', 'Vicente', NULL, 'Lim', '09900000048'),
(49, NULL, '$2y$10$XTeOvOEIKFcZhfiWeKdnqeyBlKoluZut5rIQDw9sEui0KQPjIXA7q', 'student', 'Winnie', NULL, 'Sison', '09900000049'),
(50, NULL, '$2y$10$1getnu4fnFYLAoyEc/GjAuoRxlMyHmHVPsH0hfMFoqWHl40erSf/S', 'student', 'Yolanda', NULL, 'Madrid', '09900000050');

--
-- Indexes for dumped tables
--

ALTER TABLE `books`
  ADD PRIMARY KEY (`book_id`),
  ADD KEY `category_id` (`category_id`);

ALTER TABLE `borrow_records`
  ADD PRIMARY KEY (`borrow_id`),
  ADD KEY `student_id` (`student_id`),
  ADD KEY `book_id` (`book_id`);

ALTER TABLE `categories`
  ADD PRIMARY KEY (`category_id`);

ALTER TABLE `students`
  ADD PRIMARY KEY (`student_id`),
  ADD UNIQUE KEY `user_id` (`user_id`);

ALTER TABLE `users`
  ADD PRIMARY KEY (`user_id`),
  ADD UNIQUE KEY `username` (`username`);

--
-- AUTO_INCREMENT for dumped tables
--

ALTER TABLE `books`
  MODIFY `book_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=51;

ALTER TABLE `borrow_records`
  MODIFY `borrow_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=51;

ALTER TABLE `categories`
  MODIFY `category_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=41;

ALTER TABLE `users`
  MODIFY `user_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=51;

--
-- Constraints for dumped tables
--

ALTER TABLE `books`
  ADD CONSTRAINT `books_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`category_id`) ON DELETE SET NULL;

ALTER TABLE `borrow_records`
  ADD CONSTRAINT `borrow_records_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`student_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `borrow_records_ibfk_2` FOREIGN KEY (`book_id`) REFERENCES `books` (`book_id`) ON DELETE CASCADE;

ALTER TABLE `students`
  ADD CONSTRAINT `students_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE;

--
-- Business rules enforced in the database
--

DELIMITER $$

CREATE TRIGGER `trg_pending_borrow_rules` BEFORE INSERT ON `borrow_records`
FOR EACH ROW
BEGIN
    IF NEW.status = 'Pending' THEN
        IF (SELECT status FROM books WHERE book_id = NEW.book_id) <> 'Available' THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Book is not available for borrowing.';
        END IF;
        IF (SELECT COUNT(*) FROM borrow_records WHERE student_id = NEW.student_id AND status IN ('Pending','Borrowed')) >= 3 THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'A student may have only 3 pending or borrowed books.';
        END IF;
        IF NEW.date_borrowed < CURDATE() THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Borrow date cannot be in the past.';
        END IF;
        IF NEW.due_date <= NEW.date_borrowed THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Return date must be after the borrow date.';
        END IF;
        IF DATEDIFF(NEW.due_date, NEW.date_borrowed) > 14 THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Books may be borrowed for up to 14 days.';
        END IF;
    END IF;
END$$

CREATE TRIGGER `trg_borrow_status_rules` BEFORE UPDATE ON `borrow_records`
FOR EACH ROW
BEGIN
    IF NEW.status <> OLD.status THEN
        IF NEW.status = 'Borrowed' AND OLD.status <> 'Pending' THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Only a pending request can be approved.';
        END IF;
        IF NEW.status = 'Returned' AND OLD.status <> 'Borrowed' THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Only a borrowed book can be returned.';
        END IF;
    END IF;
END$$

DELIMITER ;

--
-- View used by the reports and queries
--

CREATE VIEW `vw_borrow_summary` AS
SELECT r.borrow_id, s.student_id,
       CONCAT(u.first_name, ' ', u.last_name) AS student_name,
       s.college, s.course, b.book_id, b.title,
       c.category_name, r.status, r.date_requested,
       r.date_borrowed, r.due_date, r.date_returned
FROM borrow_records r
JOIN students s ON r.student_id = s.student_id
JOIN users u ON s.user_id = u.user_id
JOIN books b ON r.book_id = b.book_id
LEFT JOIN categories c ON b.category_id = c.category_id;

COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
