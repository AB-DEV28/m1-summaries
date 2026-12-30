'use strict';
/* every program below was run on PostgreSQL */
const CODE = {
  schema: `CREATE TABLE STUDENT (
  StudentID  INT PRIMARY KEY,
  FullName   VARCHAR(60) NOT NULL,
  Department VARCHAR(40) NOT NULL,
  BirthYear  INT );
CREATE TABLE COURSE (
  CourseID   VARCHAR(10) PRIMARY KEY,
  CourseName VARCHAR(60) NOT NULL,
  Credits    INT NOT NULL CHECK (Credits > 0) );
CREATE TABLE ENROLLMENT (
  StudentID    INT REFERENCES STUDENT,
  CourseID     VARCHAR(10) REFERENCES COURSE,
  AcademicYear VARCHAR(9) NOT NULL,
  Semester     INT NOT NULL CHECK (Semester IN (1, 2)),
  Grade        NUMERIC(4,2) CHECK (Grade BETWEEN 0 AND 20),
  PRIMARY KEY (StudentID, CourseID, AcademicYear) );`,
  average: `CREATE OR REPLACE FUNCTION student_average(p_student_id INT)
RETURNS NUMERIC
LANGUAGE plpgsql
AS $$
DECLARE
    v_average NUMERIC;
BEGIN
    SELECT ROUND(AVG(Grade), 2) INTO v_average
    FROM ENROLLMENT
    WHERE StudentID = p_student_id;
    RETURN v_average;
END;
$$;`,
  status: `CREATE OR REPLACE FUNCTION grade_status(p_grade NUMERIC)
RETURNS TEXT
LANGUAGE plpgsql
AS $$
BEGIN
    IF p_grade IS NULL OR p_grade < 0 OR p_grade > 20 THEN
        RETURN 'Invalid grade';
    ELSIF p_grade >= 16 THEN
        RETURN 'Excellent';
    ELSIF p_grade >= 10 THEN
        RETURN 'Pass';
    ELSE
        RETURN 'Fail';
    END IF;
END;
$$;`,
  credits: `CREATE OR REPLACE FUNCTION credits_earned(p_student_id INT)
RETURNS INT
LANGUAGE plpgsql
AS $$
DECLARE
    r       RECORD;
    v_total INT := 0;
BEGIN
    FOR r IN
        SELECT e.Grade, c.Credits
        FROM ENROLLMENT e
        JOIN COURSE c ON c.CourseID = e.CourseID
        WHERE e.StudentID = p_student_id
        ORDER BY e.CourseID
    LOOP
        IF r.Grade >= 10 THEN
            v_total := v_total + r.Credits;
        END IF;
    END LOOP;
    RETURN v_total;
END;
$$;`,
  update: `CREATE OR REPLACE PROCEDURE update_grade(
    p_student_id INT, p_course_id VARCHAR, p_grade NUMERIC)
LANGUAGE plpgsql
AS $$
BEGIN
    IF p_grade IS NULL OR p_grade < 0 OR p_grade > 20 THEN
        RAISE EXCEPTION 'Grade % is outside [0, 20]', p_grade;
    END IF;
    UPDATE ENROLLMENT
    SET Grade = p_grade
    WHERE StudentID = p_student_id AND CourseID = p_course_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Student % is not enrolled in %',
                        p_student_id, p_course_id;
    END IF;
END;
$$;`,
  register: `CREATE OR REPLACE PROCEDURE register_student(
    p_student_id INT, p_course_id VARCHAR,
    p_year VARCHAR, p_semester INT)
LANGUAGE plpgsql
AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM STUDENT WHERE StudentID = p_student_id) THEN
        RAISE EXCEPTION 'Student % does not exist', p_student_id;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM COURSE WHERE CourseID = p_course_id) THEN
        RAISE EXCEPTION 'Course % does not exist', p_course_id;
    END IF;
    INSERT INTO ENROLLMENT (StudentID, CourseID, AcademicYear, Semester, Grade)
    VALUES (p_student_id, p_course_id, p_year, p_semester, NULL);
    RAISE NOTICE 'Student % registered in %', p_student_id, p_course_id;
EXCEPTION
    WHEN unique_violation THEN
        RAISE EXCEPTION 'Student % is already enrolled in % for %',
                        p_student_id, p_course_id, p_year;
END;
$$;`,
  transfer: `CREATE OR REPLACE PROCEDURE transfer_student(
    p_student_id INT, p_department VARCHAR,
    INOUT p_updated INT DEFAULT NULL)
LANGUAGE plpgsql
AS $$
DECLARE
    v_current STUDENT.Department%TYPE;
BEGIN
    SELECT Department INTO v_current
    FROM STUDENT WHERE StudentID = p_student_id
    FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Student % does not exist', p_student_id;
    END IF;
    IF v_current = p_department THEN
        RAISE EXCEPTION 'Student % is already in %',
                        p_student_id, p_department;
    END IF;
    UPDATE STUDENT SET Department = p_department
    WHERE StudentID = p_student_id;
    GET DIAGNOSTICS p_updated = ROW_COUNT;
END;
$$;`,
  trigger: `CREATE TABLE GradeAudit (
  AuditID   INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  StudentID INT, CourseID VARCHAR(10),
  OldGrade  NUMERIC(4,2), NewGrade NUMERIC(4,2),
  ChangedAt TIMESTAMP, ChangedBy TEXT DEFAULT CURRENT_USER );

CREATE OR REPLACE FUNCTION audit_grade_change()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    IF OLD.Grade IS DISTINCT FROM NEW.Grade THEN
        INSERT INTO GradeAudit (StudentID, CourseID, OldGrade, NewGrade, ChangedAt)
        VALUES (NEW.StudentID, NEW.CourseID, OLD.Grade, NEW.Grade, CURRENT_TIMESTAMP);
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_audit_grade
AFTER UPDATE OF Grade ON ENROLLMENT
FOR EACH ROW EXECUTE FUNCTION audit_grade_change();`,
  lib1: `CREATE TABLE author (
  author_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  full_name VARCHAR(80) NOT NULL UNIQUE );
CREATE TABLE book (
  book_id  INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  isbn     VARCHAR(13) NOT NULL UNIQUE,
  title    VARCHAR(200) NOT NULL,
  category VARCHAR(40) NOT NULL,
  pub_year INT CHECK (pub_year BETWEEN 1450 AND 2100) );
CREATE TABLE book_author (
  book_id   INT REFERENCES book ON DELETE CASCADE,
  author_id INT REFERENCES author,
  PRIMARY KEY (book_id, author_id) );
CREATE TABLE member (
  member_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  full_name VARCHAR(80) NOT NULL,
  email     VARCHAR(120) NOT NULL UNIQUE );
CREATE TABLE copy (
  copy_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  book_id INT NOT NULL REFERENCES book );
CREATE TABLE loan (
  loan_id     INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  copy_id     INT NOT NULL REFERENCES copy,
  member_id   INT NOT NULL REFERENCES member,
  loaned_on   DATE NOT NULL DEFAULT CURRENT_DATE,
  due_on      DATE NOT NULL,
  returned_on DATE,
  CHECK (due_on > loaned_on),
  CHECK (returned_on >= loaned_on) );

-- a copy has at most ONE open loan
CREATE UNIQUE INDEX one_open_loan ON loan (copy_id) WHERE returned_on IS NULL;
CREATE INDEX loan_member ON loan (member_id);
CREATE INDEX copy_book   ON copy (book_id);`,
  lib2: `CREATE OR REPLACE FUNCTION is_available(p_copy_id INT)
RETURNS BOOLEAN LANGUAGE sql STABLE AS $$
    SELECT EXISTS (SELECT 1 FROM copy WHERE copy_id = p_copy_id)
       AND NOT EXISTS (SELECT 1 FROM loan
                       WHERE copy_id = p_copy_id AND returned_on IS NULL);
$$;

CREATE OR REPLACE PROCEDURE record_loan(
    p_copy_id INT, p_member_id INT, p_days INT DEFAULT 14,
    INOUT p_loan_id INT DEFAULT NULL)
LANGUAGE plpgsql AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM copy WHERE copy_id = p_copy_id) THEN
        RAISE EXCEPTION 'Copy % does not exist', p_copy_id;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM member WHERE member_id = p_member_id) THEN
        RAISE EXCEPTION 'Member % does not exist', p_member_id;
    END IF;
    INSERT INTO loan (copy_id, member_id, due_on)
    VALUES (p_copy_id, p_member_id, CURRENT_DATE + p_days)
    RETURNING loan_id INTO p_loan_id;
EXCEPTION
    WHEN unique_violation THEN
        RAISE EXCEPTION 'Copy % is already on loan', p_copy_id;
END;
$$;

CREATE OR REPLACE PROCEDURE record_return(p_copy_id INT)
LANGUAGE plpgsql AS $$
BEGIN
    UPDATE loan SET returned_on = CURRENT_DATE
    WHERE copy_id = p_copy_id AND returned_on IS NULL;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Copy % is not on loan', p_copy_id;
    END IF;
END;
$$;`,
  lib3: `CREATE OR REPLACE PROCEDURE register_book(
    p_isbn VARCHAR, p_title VARCHAR, p_category VARCHAR, p_year INT,
    p_authors TEXT[], INOUT p_book_id INT DEFAULT NULL)
LANGUAGE plpgsql AS $$
DECLARE
    v_name TEXT;
BEGIN
    INSERT INTO book (isbn, title, category, pub_year)
    VALUES (p_isbn, p_title, p_category, p_year)
    RETURNING book_id INTO p_book_id;
    FOREACH v_name IN ARRAY p_authors LOOP
        INSERT INTO author (full_name) VALUES (v_name)
        ON CONFLICT (full_name) DO NOTHING;
        INSERT INTO book_author (book_id, author_id)
        SELECT p_book_id, a.author_id FROM author a WHERE a.full_name = v_name;
    END LOOP;
EXCEPTION
    WHEN unique_violation THEN
        RAISE EXCEPTION 'ISBN % is already registered (or an author is repeated)', p_isbn;
END;
$$;

CREATE OR REPLACE PROCEDURE register_member(
    p_name VARCHAR, p_email VARCHAR, INOUT p_member_id INT DEFAULT NULL)
LANGUAGE plpgsql AS $$
BEGIN
    INSERT INTO member (full_name, email) VALUES (p_name, p_email)
    RETURNING member_id INTO p_member_id;
EXCEPTION
    WHEN unique_violation THEN
        RAISE EXCEPTION 'E-mail % is already used', p_email;
END;
$$;

CREATE OR REPLACE PROCEDURE add_copies(p_book_id INT, p_count INT)
LANGUAGE plpgsql AS $$
BEGIN
    IF p_count IS NULL OR p_count <= 0 THEN
        RAISE EXCEPTION 'Number of copies must be positive (got %)', p_count;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM book WHERE book_id = p_book_id) THEN
        RAISE EXCEPTION 'Book % does not exist', p_book_id;
    END IF;
    INSERT INTO copy (book_id)
    SELECT p_book_id FROM generate_series(1, p_count);
END;
$$;`,
  lib4: `CREATE OR REPLACE PROCEDURE update_book(
    p_book_id INT, p_title VARCHAR DEFAULT NULL,
    p_category VARCHAR DEFAULT NULL, p_year INT DEFAULT NULL)
LANGUAGE plpgsql AS $$
BEGIN
    UPDATE book
    SET title    = COALESCE(p_title, title),
        category = COALESCE(p_category, category),
        pub_year = COALESCE(p_year, pub_year)
    WHERE book_id = p_book_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Book % does not exist', p_book_id;
    END IF;
END;
$$;

CREATE OR REPLACE PROCEDURE update_member(
    p_member_id INT, p_name VARCHAR DEFAULT NULL, p_email VARCHAR DEFAULT NULL)
LANGUAGE plpgsql AS $$
BEGIN
    UPDATE member
    SET full_name = COALESCE(p_name, full_name),
        email     = COALESCE(p_email, email)
    WHERE member_id = p_member_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Member % does not exist', p_member_id;
    END IF;
EXCEPTION
    WHEN unique_violation THEN
        RAISE EXCEPTION 'E-mail % is already used', p_email;
END;
$$;

CREATE OR REPLACE PROCEDURE extend_loan(
    p_loan_id INT, p_days INT DEFAULT 7, INOUT p_new_due DATE DEFAULT NULL)
LANGUAGE plpgsql AS $$
DECLARE
    v_loan loan%ROWTYPE;
BEGIN
    IF p_days IS NULL OR p_days <= 0 THEN
        RAISE EXCEPTION 'Extension must be positive (got %)', p_days;
    END IF;
    SELECT * INTO v_loan FROM loan WHERE loan_id = p_loan_id FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Loan % does not exist', p_loan_id;
    ELSIF v_loan.returned_on IS NOT NULL THEN
        RAISE EXCEPTION 'Loan % is already returned', p_loan_id;
    ELSIF v_loan.due_on < CURRENT_DATE THEN
        RAISE EXCEPTION 'Loan % is overdue since %', p_loan_id, v_loan.due_on;
    END IF;
    UPDATE loan SET due_on = due_on + p_days
    WHERE loan_id = p_loan_id
    RETURNING due_on INTO p_new_due;
END;
$$;`,
  lib5: `CREATE OR REPLACE FUNCTION member_loans(p_member_id INT, p_open_only BOOLEAN DEFAULT FALSE)
RETURNS TABLE (loan_id INT, title VARCHAR, loaned_on DATE, due_on DATE,
               returned_on DATE, status TEXT)
LANGUAGE sql STABLE AS $$
    SELECT l.loan_id, b.title, l.loaned_on, l.due_on, l.returned_on,
           CASE WHEN l.returned_on IS NOT NULL THEN 'returned'
                WHEN l.due_on < CURRENT_DATE   THEN 'overdue'
                ELSE 'open' END
    FROM loan l
    JOIN copy c ON c.copy_id = l.copy_id
    JOIN book b ON b.book_id = c.book_id
    WHERE l.member_id = p_member_id
      AND (NOT p_open_only OR l.returned_on IS NULL)
    ORDER BY l.loaned_on DESC, l.loan_id DESC;
$$;

CREATE OR REPLACE FUNCTION overdue_loans(p_day DATE DEFAULT CURRENT_DATE)
RETURNS TABLE (member VARCHAR, title VARCHAR, due_on DATE, days_late INT)
LANGUAGE sql STABLE AS $$
    SELECT m.full_name, b.title, l.due_on, p_day - l.due_on
    FROM loan l
    JOIN member m ON m.member_id = l.member_id
    JOIN copy c   ON c.copy_id = l.copy_id
    JOIN book b   ON b.book_id = c.book_id
    WHERE l.returned_on IS NULL AND l.due_on < p_day
    ORDER BY l.due_on;
$$;

CREATE OR REPLACE FUNCTION list_books(
    p_author VARCHAR DEFAULT NULL, p_category VARCHAR DEFAULT NULL, p_year INT DEFAULT NULL)
RETURNS TABLE (book_id INT, title VARCHAR, authors TEXT, category VARCHAR,
               pub_year INT, available BIGINT)
LANGUAGE sql STABLE AS $$
    SELECT b.book_id, b.title,
           (SELECT STRING_AGG(a.full_name, ', ' ORDER BY a.full_name)
            FROM book_author ba JOIN author a ON a.author_id = ba.author_id
            WHERE ba.book_id = b.book_id),
           b.category, b.pub_year,
           (SELECT COUNT(*) FROM copy c
            WHERE c.book_id = b.book_id AND is_available(c.copy_id))
    FROM book b
    WHERE (p_category IS NULL OR b.category = p_category)
      AND (p_year IS NULL OR b.pub_year = p_year)
      AND (p_author IS NULL OR EXISTS (
            SELECT 1 FROM book_author ba JOIN author a ON a.author_id = ba.author_id
            WHERE ba.book_id = b.book_id AND a.full_name ILIKE '%' || p_author || '%'))
    ORDER BY b.title;
$$;

CREATE OR REPLACE FUNCTION most_borrowed(p_limit INT DEFAULT 5)
RETURNS TABLE (title VARCHAR, loans BIGINT)
LANGUAGE sql STABLE AS $$
    SELECT b.title, COUNT(l.loan_id)
    FROM book b
    JOIN copy c ON c.book_id = b.book_id
    JOIN loan l ON l.copy_id = c.copy_id
    GROUP BY b.book_id, b.title
    ORDER BY COUNT(l.loan_id) DESC, b.title
    LIMIT p_limit;
$$;

CREATE OR REPLACE FUNCTION monthly_loans()
RETURNS TABLE (month TEXT, loans BIGINT)
LANGUAGE sql STABLE AS $$
    SELECT TO_CHAR(DATE_TRUNC('month', l.loaned_on), 'YYYY-MM'), COUNT(*)
    FROM loan l
    GROUP BY DATE_TRUNC('month', l.loaned_on)
    ORDER BY DATE_TRUNC('month', l.loaned_on);
$$;`,
  lib6: `-- 1. register books, members and copies
CALL register_book('9780131873254', 'Database Systems', 'Databases', 2008,
                   ARRAY['Hector Garcia-Molina', 'Jeffrey Ullman', 'Jennifer Widom']);
CALL register_book('9781449373320', 'Designing Data-Intensive Applications',
                   'Databases', 2017, ARRAY['Martin Kleppmann']);
CALL register_book('9780262033848', 'Introduction to Algorithms', 'Algorithms', 2009,
                   ARRAY['Thomas Cormen', 'Charles Leiserson']);
CALL register_member('Sara Haddad', 'sara@example.com');
CALL register_member('Amine Belkacem', 'amine@example.com');
CALL add_copies(1, 2);   -- copies 1, 2
CALL add_copies(2, 1);   -- copy 3
CALL add_copies(3, 1);   -- copy 4

-- 2. old loans, so that the reports have something to show
INSERT INTO loan (copy_id, member_id, loaned_on, due_on, returned_on) VALUES
  (1, 1, CURRENT_DATE - 70, CURRENT_DATE - 56, CURRENT_DATE - 60),
  (1, 2, CURRENT_DATE - 40, CURRENT_DATE - 26, CURRENT_DATE - 30),
  (4, 2, CURRENT_DATE - 20, CURRENT_DATE - 6, NULL);           -- overdue

-- 3. a normal loan, then the errors the teacher will ask for
CALL record_loan(3, 1);               -- loan 4
CALL record_loan(3, 2);               -- ERROR: Copy 3 is already on loan
SELECT is_available(3), is_available(2);          -- false, true
CALL extend_loan(4, 7);               -- due date + 7
CALL extend_loan(3);                  -- ERROR: Loan 3 is overdue
CALL record_return(3);
CALL record_return(3);                -- ERROR: Copy 3 is not on loan
CALL update_book(1, p_year => 2009);  -- only the year changes
CALL register_member('Other', 'sara@example.com');  -- ERROR: already used

-- 4. searches and reports
SELECT * FROM member_loans(1);        -- history of member 1
SELECT * FROM member_loans(2, TRUE);  -- open loans of member 2
SELECT * FROM overdue_loans();
SELECT * FROM list_books(p_category => 'Databases');
SELECT * FROM list_books(p_author => 'ullman');
SELECT * FROM most_borrowed(3);
SELECT * FROM monthly_loans();`,
  tp3a: `CREATE OR REPLACE FUNCTION GetStudent(p_student_id INT)
RETURNS TABLE (student_id INT, first_name VARCHAR, last_name VARCHAR,
               courses_enrolled BIGINT, average_grade NUMERIC, courses_passed BIGINT)
LANGUAGE plpgsql STABLE AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM Student s WHERE s.StudentID = p_student_id) THEN
        RAISE EXCEPTION 'Student % does not exist', p_student_id;
    END IF;
    RETURN QUERY
    SELECT s.StudentID, s.FirstName, s.LastName,
           COUNT(DISTINCT e.CourseID),
           ROUND(AVG(e.Grade), 2),
           COUNT(DISTINCT e.CourseID) FILTER (WHERE e.Grade >= 10)
    FROM Student s
    LEFT JOIN Enrollment e ON e.StudentID = s.StudentID
    WHERE s.StudentID = p_student_id
    GROUP BY s.StudentID, s.FirstName, s.LastName;
END;
$$;

SELECT * FROM GetStudent(101);   -- 101 | Amine | Benali  | 3 | 14.50 | 3
SELECT * FROM GetStudent(104);   -- 104 | Lina  | Boudiaf | 0 | NULL  | 0
SELECT * FROM GetStudent(999);   -- ERROR: Student 999 does not exist`,
  tp3b: `CREATE OR REPLACE PROCEDURE UpdateEnrollmentGrade(
    p_student_id INT, p_course_id VARCHAR, p_grade NUMERIC,
    p_year VARCHAR DEFAULT '2025/2026', p_semester VARCHAR DEFAULT 'S1')
LANGUAGE plpgsql AS $$
BEGIN
    IF p_grade IS NULL OR p_grade < 0 OR p_grade > 20 THEN
        RAISE EXCEPTION 'Grade % is outside [0, 20]', p_grade;
    END IF;
    UPDATE Enrollment SET Grade = p_grade
    WHERE StudentID = p_student_id AND CourseID = p_course_id
      AND AcademicYear = p_year AND Semester = p_semester;   -- the whole key
    IF NOT FOUND THEN
        RAISE EXCEPTION 'No enrollment of student % in % for % %',
                        p_student_id, p_course_id, p_year, p_semester;
    END IF;
END;
$$;

CALL UpdateEnrollmentGrade(101, 'DB01', 17);   -- one row: 2025/2026 only
CALL UpdateEnrollmentGrade(101, 'DB01', 25);   -- ERROR: Grade 25 is outside [0, 20]
CALL UpdateEnrollmentGrade(104, 'DB01', 12);   -- ERROR: No enrollment of student 104 ...`,
  tp3c: `CREATE OR REPLACE FUNCTION GetDepartment(p_department_id VARCHAR)
RETURNS TABLE (student_id INT, first_name VARCHAR, last_name VARCHAR,
               graded_courses BIGINT, average_grade NUMERIC,
               highest_grade NUMERIC, failed_courses BIGINT)
LANGUAGE sql STABLE AS $$
    SELECT s.StudentID, s.FirstName, s.LastName,
           COUNT(e.Grade),
           ROUND(AVG(e.Grade), 2),
           MAX(e.Grade),
           COUNT(*) FILTER (WHERE e.Grade < 10)
    FROM Student s
    LEFT JOIN Enrollment e ON e.StudentID = s.StudentID
    WHERE s.DepartmentID = p_department_id
    GROUP BY s.StudentID, s.FirstName, s.LastName
    ORDER BY s.StudentID;
$$;

SELECT * FROM GetDepartment('D02');
-- 103 | Yacine | Haddad  | 3 | 14.00 | 16.0 | 0
-- 104 | Lina   | Boudiaf | 0 | NULL  | NULL | 0
-- 109 | Walid  | Cherif  | 0 | NULL  | NULL | 0`,
  tp3d: `CREATE OR REPLACE PROCEDURE RegisterStudent(
    p_student_id INT, p_course_id VARCHAR,
    p_year VARCHAR DEFAULT '2025/2026', p_semester VARCHAR DEFAULT 'S1')
LANGUAGE plpgsql AS $$
DECLARE
    v_student_dep Student.DepartmentID%TYPE;
    v_course_dep  Course.DepartmentID%TYPE;
BEGIN
    SELECT DepartmentID INTO v_student_dep FROM Student WHERE StudentID = p_student_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Student % does not exist', p_student_id;
    END IF;
    SELECT DepartmentID INTO v_course_dep FROM Course WHERE CourseID = p_course_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Course % does not exist', p_course_id;
    END IF;
    IF v_student_dep IS DISTINCT FROM v_course_dep THEN
        RAISE EXCEPTION 'Student % and course % belong to different departments',
                        p_student_id, p_course_id;
    END IF;
    INSERT INTO Enrollment (StudentID, CourseID, AcademicYear, Semester, Grade)
    VALUES (p_student_id, p_course_id, p_year, p_semester, NULL);
EXCEPTION
    WHEN unique_violation THEN     -- safe even with two calls at the same time
        RAISE EXCEPTION 'Student % is already enrolled in % for % %',
                        p_student_id, p_course_id, p_year, p_semester;
END;
$$;

CALL RegisterStudent(102, 'DB02');   -- accepted, Grade is NULL
CALL RegisterStudent(101, 'DB01');   -- ERROR: Student 101 is already enrolled in DB01 ...
CALL RegisterStudent(101, 'MA01');   -- ERROR: ... belong to different departments`,
  tp3e: `CREATE OR REPLACE PROCEDURE TransferStudent(
    p_student_id INT, p_department_id VARCHAR,
    INOUT p_updated INT DEFAULT 0)
LANGUAGE plpgsql AS $$
DECLARE
    v_current Student.DepartmentID%TYPE;
BEGIN
    SELECT DepartmentID INTO v_current
    FROM Student WHERE StudentID = p_student_id
    FOR UPDATE;                                  -- lock the row
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Student % does not exist', p_student_id;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM Department WHERE DepartmentID = p_department_id) THEN
        RAISE EXCEPTION 'Department % does not exist', p_department_id;
    END IF;
    IF v_current IS NOT DISTINCT FROM p_department_id THEN
        RAISE EXCEPTION 'Student % already belongs to %', p_student_id, p_department_id;
    END IF;
    UPDATE Student SET DepartmentID = p_department_id
    WHERE StudentID = p_student_id;
    GET DIAGNOSTICS p_updated = ROW_COUNT;
    RAISE NOTICE 'Transfer done: % row(s) updated', p_updated;
END;
$$;

CALL TransferStudent(101, 'D02');   -- p_updated = 1
CALL TransferStudent(101, 'D02');   -- ERROR: Student 101 already belongs to D02
CALL TransferStudent(101, 'D99');   -- ERROR: Department D99 does not exist`
};
CODE.library = ['lib1', 'lib2', 'lib3', 'lib4', 'lib5'].map(k => CODE[k]).join('\n\n');
if (typeof module !== 'undefined') module.exports = CODE;
