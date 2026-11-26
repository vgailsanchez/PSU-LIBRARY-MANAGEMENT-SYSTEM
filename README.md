# PSU-LIBRARY-MANAGEMENT-SYSTEM
ADS FINAL DRILL REQUIREMENT

## Setup

1. Install XAMPP with Apache, MySQL/MariaDB and PHP.
2. Copy this whole folder into `htdocs` (for example `C:\xampp\htdocs\PSU-LIBRARY-MANAGEMENT-SYSTEM`).
3. Start Apache and MySQL in the XAMPP control panel.
4. Open `http://localhost/phpmyadmin`, create a database named `psu_library`, then import `psu_library.sql`.
   That script creates the five tables, the foreign keys, the triggers, the view and the sample data.
5. Check the database settings at the top of `api.php`. The defaults are `root` with an empty password,
   which is the usual XAMPP login. Change them only if your MySQL login is different.

## Running

Open either page in a browser:

- `http://localhost/PSU-LIBRARY-MANAGEMENT-SYSTEM/student.html`
- `http://localhost/PSU-LIBRARY-MANAGEMENT-SYSTEM/librarian.html`

Do not double-click the HTML files from Windows Explorer. The pages call `api.php`, so they have to be opened through Apache.

Sample accounts:

- Student — Student ID `202380020`, password `202380020`. New accounts use their Student ID as the password.
- Librarian — username `librarian`, password `lib123`.

The **Reset sample data** button on the sign-in page restores the original records (50 books, 49 students,
50 users, 50 borrow records and 40 categories).

## Files

- `student.html`, `librarian.html` — the two front-end pages
- `script.js`, `style.css` — shared front-end code
- `api.php` — the PHP/MySQL API used by both pages
- `psu_library.sql` — database creation script with sample data, triggers and view
- `sample_data.sql` — sample data only; used by the Reset sample data button
- `required_queries.sql` — join, GROUP BY with HAVING, subquery, transaction, view and constraint tests
- `Figure1_ERD.png`, `Figure2_Flowchart.png`, `Figure3_Sequence_Diagram.png` — diagrams
- `IT8-FD-Requirements.pdf`, `ADS PPT LIBRARY.pptx` — requirements and presentation
