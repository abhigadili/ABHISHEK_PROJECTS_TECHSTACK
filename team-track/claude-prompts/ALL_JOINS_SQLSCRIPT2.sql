/* ============================================================
   COMPANY DATABASE - COMPLETE JOIN PRACTICE SCRIPT
   Database   : company_db
   SQL        : MySQL 8.x
   ============================================================ */


/* ============================================================
   1. CREATE DATABASE
   ============================================================ */

DROP DATABASE IF EXISTS company_db;

CREATE DATABASE company_db;

USE company_db;


/* ============================================================
   2. CREATE TABLES
   ============================================================ */


/* -------------------------
   Department
   ------------------------- */

CREATE TABLE Department (
    department_id INT PRIMARY KEY,
    department_name VARCHAR(100) NOT NULL,
    location VARCHAR(100)
);


/* -------------------------
   Employee
   ------------------------- */

CREATE TABLE Employee (
    employee_id INT PRIMARY KEY,
    employee_name VARCHAR(100) NOT NULL,
    manager_id INT NULL,
    department_id INT NULL,
    salary DECIMAL(10,2),
    age INT,

    CONSTRAINT fk_employee_department
        FOREIGN KEY (department_id)
        REFERENCES Department(department_id),

    CONSTRAINT fk_employee_manager
        FOREIGN KEY (manager_id)
        REFERENCES Employee(employee_id)
);


/* -------------------------
   Project
   ------------------------- */

CREATE TABLE Project (
    project_id INT PRIMARY KEY,
    project_name VARCHAR(100) NOT NULL,
    department_id INT NULL,

    CONSTRAINT fk_project_department
        FOREIGN KEY (department_id)
        REFERENCES Department(department_id)
);


/* -------------------------
   EmployeeProject
   Many-to-Many table
   ------------------------- */

CREATE TABLE EmployeeProject (
    employee_id INT,
    project_id INT,
    assigned_date DATE,

    PRIMARY KEY (employee_id, project_id),

    CONSTRAINT fk_ep_employee
        FOREIGN KEY (employee_id)
        REFERENCES Employee(employee_id),

    CONSTRAINT fk_ep_project
        FOREIGN KEY (project_id)
        REFERENCES Project(project_id)
);


/* ============================================================
   3. INSERT DEPARTMENT DATA
   ============================================================ */

INSERT INTO Department
    (department_id, department_name, location)
VALUES
    (1, 'IT', 'Hyderabad'),
    (2, 'HR', 'Bangalore'),
    (3, 'Finance', 'Chennai'),
    (4, 'Marketing', 'Mumbai'),
    (5, 'Operations', 'Pune'),
    (6, 'Legal', 'Delhi');


/* ============================================================
   4. INSERT EMPLOYEE DATA
   ============================================================ */

INSERT INTO Employee
    (employee_id, employee_name, manager_id, department_id, salary, age)
VALUES
    (101, 'John',    NULL, 1, 90000, 40),
    (102, 'Alice',   101,  1, 75000, 32),
    (103, 'Bob',     101,  1, 70000, 30),
    (104, 'David',   101,  2, 65000, 35),
    (105, 'Emma',    104,  2, 60000, 28),
    (106, 'Michael', NULL, 3, 85000, 38),
    (107, 'Sophia',  106,  3, 72000, 31),
    (108, 'Daniel',  106,  3, 68000, 29),
    (109, 'Olivia',  101,  4, 55000, 26),
    (110, 'James',   101,  1, 50000, 24),
    (111, 'Robert',  NULL, 5, 80000, 42),
    (112, 'Grace',   NULL, NULL, 45000, 25);


/* ============================================================
   5. INSERT PROJECT DATA
   ============================================================ */

INSERT INTO Project
    (project_id, project_name, department_id)
VALUES
    (201, 'E-Commerce Platform', 1),
    (202, 'Mobile Application', 1),
    (203, 'Recruitment System', 2),
    (204, 'Financial Reporting', 3),
    (205, 'Marketing Campaign', 4),
    (206, 'Internal Audit', 3),
    (207, 'Legal Compliance', 6);


/* ============================================================
   6. INSERT EMPLOYEE-PROJECT DATA
   ============================================================ */

INSERT INTO EmployeeProject
    (employee_id, project_id, assigned_date)
VALUES
    (101, 201, '2026-01-10'),
    (102, 201, '2026-01-15'),
    (103, 201, '2026-02-01'),

    (102, 202, '2026-02-10'),
    (103, 202, '2026-02-15'),
    (110, 202, '2026-03-01'),

    (104, 203, '2026-01-20'),
    (105, 203, '2026-02-05'),

    (106, 204, '2026-01-25'),
    (107, 204, '2026-02-10'),

    (109, 205, '2026-03-05'),

    (106, 206, '2026-03-10'),
    (108, 206, '2026-03-15');


/* ============================================================
   7. VERIFY TABLE DATA
   ============================================================ */

SELECT * FROM Department;

SELECT * FROM Employee;

SELECT * FROM Project;

SELECT * FROM EmployeeProject;


/* ============================================================
   8. INNER JOIN
   Employees having a matching Department
   ============================================================ */

SELECT
    e.employee_id,
    e.employee_name,
    d.department_name
FROM Employee e
INNER JOIN Department d
    ON e.department_id = d.department_id;


/* ============================================================
   9. LEFT JOIN
   All Employees + matching Department
   ============================================================ */

SELECT
    e.employee_id,
    e.employee_name,
    d.department_name
FROM Employee e
LEFT JOIN Department d
    ON e.department_id = d.department_id;


/* ============================================================
   10. RIGHT JOIN
   All Departments + matching Employees
   ============================================================ */

SELECT
    e.employee_id,
    e.employee_name,
    d.department_name
FROM Employee e
RIGHT JOIN Department d
    ON e.department_id = d.department_id;


/* ============================================================
   11. FULL OUTER JOIN
   MySQL does not support FULL OUTER JOIN directly.

   LEFT JOIN + RIGHT JOIN + UNION
   ============================================================ */

SELECT
    e.employee_id,
    e.employee_name,
    d.department_name
FROM Employee e
LEFT JOIN Department d
    ON e.department_id = d.department_id

UNION

SELECT
    e.employee_id,
    e.employee_name,
    d.department_name
FROM Employee e
RIGHT JOIN Department d
    ON e.department_id = d.department_id;


/* ============================================================
   12. CROSS JOIN
   Every Employee combined with every Department
   ============================================================ */

SELECT
    e.employee_name,
    d.department_name
FROM Employee e
CROSS JOIN Department d;


/* ============================================================
   13. SELF JOIN
   Employee -> Manager
   ============================================================ */

SELECT
    e.employee_id,
    e.employee_name AS employee,
    m.employee_name AS manager
FROM Employee e
LEFT JOIN Employee m
    ON e.manager_id = m.employee_id;


/* ============================================================
   14. EMPLOYEE + DEPARTMENT + PROJECT
   ============================================================ */

SELECT
    e.employee_name,
    d.department_name,
    p.project_name
FROM Employee e
INNER JOIN Department d
    ON e.department_id = d.department_id
INNER JOIN EmployeeProject ep
    ON e.employee_id = ep.employee_id
INNER JOIN Project p
    ON ep.project_id = p.project_id;


/* ============================================================
   15. EMPLOYEES WITHOUT DEPARTMENT
   LEFT JOIN + IS NULL
   ============================================================ */

SELECT
    e.employee_id,
    e.employee_name
FROM Employee e
LEFT JOIN Department d
    ON e.department_id = d.department_id
WHERE d.department_id IS NULL;


/* ============================================================
   16. DEPARTMENTS WITHOUT EMPLOYEES
   ============================================================ */

SELECT
    d.department_id,
    d.department_name
FROM Department d
LEFT JOIN Employee e
    ON d.department_id = e.department_id
WHERE e.employee_id IS NULL;


/* ============================================================
   17. EMPLOYEES WITHOUT PROJECTS
   ============================================================ */

SELECT
    e.employee_id,
    e.employee_name
FROM Employee e
LEFT JOIN EmployeeProject ep
    ON e.employee_id = ep.employee_id
WHERE ep.project_id IS NULL;


/* ============================================================
   18. PROJECTS WITHOUT EMPLOYEES
   ============================================================ */

SELECT
    p.project_id,
    p.project_name
FROM Project p
LEFT JOIN EmployeeProject ep
    ON p.project_id = ep.project_id
WHERE ep.employee_id IS NULL;


/* ============================================================
   19. JOIN + WHERE
   IT employees earning more than 70,000
   ============================================================ */

SELECT
    e.employee_id,
    e.employee_name,
    e.salary,
    d.department_name
FROM Employee e
INNER JOIN Department d
    ON e.department_id = d.department_id
WHERE d.department_name = 'IT'
  AND e.salary > 70000;


/* ============================================================
   20. JOIN + GROUP BY
   Employee count per Department
   ============================================================ */

SELECT
    d.department_id,
    d.department_name,
    COUNT(e.employee_id) AS employee_count
FROM Department d
LEFT JOIN Employee e
    ON d.department_id = e.department_id
GROUP BY
    d.department_id,
    d.department_name;


/* ============================================================
   21. JOIN + SUM
   Total salary per Department
   ============================================================ */

SELECT
    d.department_id,
    d.department_name,
    COALESCE(SUM(e.salary), 0) AS total_salary
FROM Department d
LEFT JOIN Employee e
    ON d.department_id = e.department_id
GROUP BY
    d.department_id,
    d.department_name;


/* ============================================================
   22. JOIN + MAX
   Highest salary per Department
   ============================================================ */

SELECT
    d.department_id,
    d.department_name,
    MAX(e.salary) AS highest_salary
FROM Department d
LEFT JOIN Employee e
    ON d.department_id = e.department_id
GROUP BY
    d.department_id,
    d.department_name;


/* ============================================================
   23. JOIN + HAVING
   Employees working on more than one project
   ============================================================ */

SELECT
    e.employee_id,
    e.employee_name,
    COUNT(ep.project_id) AS project_count
FROM Employee e
INNER JOIN EmployeeProject ep
    ON e.employee_id = ep.employee_id
GROUP BY
    e.employee_id,
    e.employee_name
HAVING COUNT(ep.project_id) > 1;


/* ============================================================
   24. EMPLOYEE + MANAGER + DEPARTMENT
   Multiple joins with SELF JOIN
   ============================================================ */

SELECT
    e.employee_name AS employee,
    d.department_name AS employee_department,
    m.employee_name AS manager,
    md.department_name AS manager_department
FROM Employee e

LEFT JOIN Employee m
    ON e.manager_id = m.employee_id

LEFT JOIN Department d
    ON e.department_id = d.department_id

LEFT JOIN Department md
    ON m.department_id = md.department_id;


/* ============================================================
   25. EMPLOYEE + PROJECT + ASSIGNED DATE
   ============================================================ */

SELECT
    e.employee_name,
    p.project_name,
    ep.assigned_date
FROM Employee e
INNER JOIN EmployeeProject ep
    ON e.employee_id = ep.employee_id
INNER JOIN Project p
    ON ep.project_id = p.project_id
ORDER BY
    e.employee_name;


/* ============================================================
   26. PROJECT + DEPARTMENT + EMPLOYEE COUNT
   ============================================================ */

SELECT
    p.project_id,
    p.project_name,
    d.department_name,
    COUNT(ep.employee_id) AS employee_count
FROM Project p

LEFT JOIN Department d
    ON p.department_id = d.department_id

LEFT JOIN EmployeeProject ep
    ON p.project_id = ep.project_id

GROUP BY
    p.project_id,
    p.project_name,
    d.department_name;


/* ============================================================
   27. DEPARTMENT WITH HIGHEST TOTAL SALARY
   ============================================================ */

SELECT
    d.department_name,
    SUM(e.salary) AS total_salary
FROM Department d
INNER JOIN Employee e
    ON d.department_id = e.department_id
GROUP BY
    d.department_id,
    d.department_name
ORDER BY
    total_salary DESC
LIMIT 1;


/* ============================================================
   28. EMPLOYEES AND THEIR PROJECTS
   INCLUDING EMPLOYEES WITH NO PROJECT
   ============================================================ */

SELECT
    e.employee_id,
    e.employee_name,
    p.project_name
FROM Employee e
LEFT JOIN EmployeeProject ep
    ON e.employee_id = ep.employee_id
LEFT JOIN Project p
    ON ep.project_id = p.project_id
ORDER BY
    e.employee_id;


/* ============================================================
   29. DEPARTMENTS AND THEIR PROJECTS
   INCLUDING DEPARTMENTS WITHOUT PROJECTS
   ============================================================ */

SELECT
    d.department_name,
    p.project_name
FROM Department d
LEFT JOIN Project p
    ON d.department_id = p.department_id
ORDER BY
    d.department_id;


/* ============================================================
   30. COMPLETE EMPLOYEE INFORMATION
   Employee + Department + Manager + Project
   ============================================================ */

SELECT
    e.employee_id,
    e.employee_name,
    e.age,
    e.salary,

    d.department_name,

    m.employee_name AS manager_name,

    p.project_name,
    ep.assigned_date

FROM Employee e

LEFT JOIN Department d
    ON e.department_id = d.department_id

LEFT JOIN Employee m
    ON e.manager_id = m.employee_id

LEFT JOIN EmployeeProject ep
    ON e.employee_id = ep.employee_id

LEFT JOIN Project p
    ON ep.project_id = p.project_id

ORDER BY
    e.employee_id;
