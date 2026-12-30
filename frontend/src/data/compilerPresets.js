export const SQL_SEED_SCRIPT = `
CREATE TABLE departments (
  dept_id INTEGER PRIMARY KEY,
  code TEXT UNIQUE,
  name TEXT,
  hod TEXT
);

CREATE TABLE students (
  roll_no TEXT PRIMARY KEY,
  full_name TEXT,
  dept_code TEXT,
  semester INTEGER,
  cgpa REAL,
  attendance_pct REAL
);

CREATE TABLE courses (
  course_code TEXT PRIMARY KEY,
  title TEXT,
  dept_code TEXT,
  credits INTEGER,
  semester_fee INTEGER
);

CREATE TABLE fees (
  student_roll TEXT,
  total_inr INTEGER,
  paid_inr INTEGER,
  status TEXT
);

INSERT INTO departments VALUES
  (1, 'CSE', 'Computer Science Engineering', 'Dr. Ananya Rao'),
  (2, 'AIML', 'Artificial Intelligence & ML', 'Dr. Kavitha Menon'),
  (3, 'IT', 'Information Technology', 'Dr. Vikram Shah'),
  (4, 'ECE', 'Electronics & Communication', 'Dr. Meera Nair');

INSERT INTO students VALUES
  ('CSE25001', 'Aarav Sharma', 'CSE', 3, 8.95, 92.5),
  ('CSE25002', 'Diya Reddy', 'CSE', 3, 9.20, 88.0),
  ('AIML25003', 'Rohan Verma', 'AIML', 3, 8.75, 71.5),
  ('IT25004', 'Ishita Nair', 'IT', 3, 8.40, 84.0),
  ('ECE25005', 'Kabir Patel', 'ECE', 3, 7.90, 69.0),
  ('CSE25006', 'Ananya Iyer', 'CSE', 5, 9.45, 95.0);

INSERT INTO courses VALUES
  ('CS301', 'Data Structures & Algorithms', 'CSE', 4, 62000),
  ('AI301', 'Machine Learning', 'AIML', 4, 68000),
  ('IT301', 'Web Technologies', 'IT', 4, 58000),
  ('EC301', 'Digital Signal Processing', 'ECE', 4, 56000);

INSERT INTO fees VALUES
  ('CSE25001', 72500, 72500, 'Paid'),
  ('CSE25002', 72500, 25000, 'Partial'),
  ('AIML25003', 78500, 0, 'Pending'),
  ('IT25004', 68500, 68500, 'Paid'),
  ('ECE25005', 66500, 20000, 'Partial'),
  ('CSE25006', 72500, 72500, 'Paid');
`;

export const SQL_TABLES_INFO = [
  { name: 'departments', cols: 'dept_id, code, name, hod' },
  { name: 'students', cols: 'roll_no, full_name, dept_code, semester, cgpa, attendance_pct' },
  { name: 'courses', cols: 'course_code, title, dept_code, credits, semester_fee' },
  { name: 'fees', cols: 'student_roll, total_inr, paid_inr, status' },
];

export const LANGUAGES = [
  { id: 'c', label: 'C Language', ext: 'c', compilerLabel: 'GCC 14 (C17)', badge: 'C' },
  { id: 'java', label: 'Java', ext: 'java', compilerLabel: 'OpenJDK 21', badge: 'Java' },
  { id: 'python', label: 'Python', ext: 'py', compilerLabel: 'Python 3', badge: 'Py' },
  { id: 'sql', label: 'SQL', ext: 'sql', compilerLabel: 'SQLite 3 WASM', badge: 'SQL' },
];

export const CODE_PRESETS = {
  c: [
    {
      title: 'Welcome & Grade Calculator',
      stdin: '88 92 79',
      code: `#include <stdio.h>

int main() {
    int m1 = 88, m2 = 92, m3 = 79;
    // Try editing Input (stdin) or reading via scanf:
    if (scanf("%d %d %d", &m1, &m2, &m3) != 3) {
        m1 = 88; m2 = 92; m3 = 79;
    }
    double avg = (m1 + m2 + m3) / 3.0;
    printf("Nexora ERP - C Lab\\n");
    printf("Marks: %d, %d, %d\\n", m1, m2, m3);
    printf("Average: %.2f%%\\n", avg);
    if (avg >= 90) printf("Grade: O\\n");
    else if (avg >= 80) printf("Grade: A+\\n");
    else if (avg >= 70) printf("Grade: A\\n");
    else printf("Grade: B\\n");
    return 0;
}
`,
    },
    {
      title: 'Binary Search & Array Sort',
      stdin: '42',
      code: `#include <stdio.h>

int binarySearch(int arr[], int n, int target) {
    int lo = 0, hi = n - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}

int main() {
    int nums[] = {7, 15, 23, 42, 56, 71, 89};
    int n = sizeof(nums) / sizeof(nums[0]);
    int target = 42;
    scanf("%d", &target);
    int idx = binarySearch(nums, n, target);
    if (idx != -1) printf("Found %d at index %d\\n", target, idx);
    else printf("%d not found in array\\n", target);
    return 0;
}
`,
    },
    {
      title: 'Fibonacci Recursion',
      stdin: '10',
      code: `#include <stdio.h>

int fib(int n) {
    if (n <= 1) return n;
    return fib(n - 1) + fib(n - 2);
}

int main() {
    int n = 10;
    scanf("%d", &n);
    if (n > 25) n = 25;
    printf("Fibonacci sequence (%d terms):\\n", n);
    for (int i = 0; i < n; i++) {
        printf("%d ", fib(i));
    }
    printf("\\n");
    return 0;
}
`,
    },
  ],
  java: [
    {
      title: 'Student GPA Calculator (OOP)',
      stdin: '',
      code: `import java.util.*;

public class Main {
    static class Subject {
        String code;
        int credits;
        int marks;
        Subject(String code, int credits, int marks) {
            this.code = code;
            this.credits = credits;
            this.marks = marks;
        }
        int gradePoint() {
            if (marks >= 90) return 10;
            if (marks >= 80) return 9;
            if (marks >= 70) return 8;
            if (marks >= 60) return 7;
            if (marks >= 50) return 6;
            return marks >= 40 ? 5 : 0;
        }
    }

    public static void main(String[] args) {
        List<Subject> list = Arrays.asList(
            new Subject("CS301", 4, 91),
            new Subject("CS302", 4, 84),
            new Subject("CS303", 3, 78)
        );
        int totalCredits = 0, weighted = 0;
        for (Subject s : list) {
            totalCredits += s.credits;
            weighted += s.credits * s.gradePoint();
            System.out.printf("%s | Marks: %d | GP: %d%n", s.code, s.marks, s.gradePoint());
        }
        System.out.printf("Calculated SGPA: %.2f%n", (double) weighted / totalCredits);
    }
}
`,
    },
    {
      title: 'Scanner Input & Prime Check',
      stdin: '29',
      code: `import java.util.Scanner;

public class Main {
    static boolean isPrime(int n) {
        if (n < 2) return false;
        for (int i = 2; i * i <= n; i++) {
            if (n % i == 0) return false;
        }
        return true;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int num = sc.hasNextInt() ? sc.nextInt() : 29;
        System.out.println(num + (isPrime(num) ? " is a Prime number." : " is NOT prime."));
    }
}
`,
    },
  ],
  python: [
    {
      title: 'Attendance Shortage Analyzer',
      stdin: '',
      code: `students = [
    ("CSE25001", "Aarav Sharma", 38, 40),
    ("AIML25003", "Rohan Verma", 27, 40),
    ("ECE25005", "Kabir Patel", 28, 40),
    ("CSE25006", "Ananya Iyer", 39, 40),
]

print(f"{'Roll No':<10} {'Name':<15} {'Att %':<8} Status")
print("-" * 46)
for roll, name, present, total in students:
    pct = (present / total) * 100
    status = "SHORTAGE (<75%)" if pct < 75 else "Eligible"
    print(f"{roll:<10} {name:<15} {pct:>5.1f}%  {status}")
`,
    },
    {
      title: 'Stdin Input & Matrix Transpose',
      stdin: 'Nexora Campus',
      code: `import sys

line = sys.stdin.readline().strip() or "Nexora Campus"
print("Hello from Python! Input:", line)

matrix = [
    [1, 2, 3],
    [4, 5, 6],
]
transpose = [[row[i] for row in matrix] for i in range(len(matrix[0]))]
print("Original:", matrix)
print("Transpose:", transpose)
`,
    },
  ],
  sql: [
    {
      title: 'JOIN Students, Departments & Fees',
      stdin: '',
      code: `-- Pre-loaded offline SQLite College ERP database!
-- Available tables: departments, students, courses, fees
SELECT
  s.roll_no,
  s.full_name,
  d.name AS department,
  s.cgpa,
  s.attendance_pct,
  f.status AS fee_status,
  (f.total_inr - f.paid_inr) AS pending_inr
FROM students s
JOIN departments d ON s.dept_code = d.code
JOIN fees f ON s.roll_no = f.student_roll
ORDER BY s.cgpa DESC;
`,
    },
    {
      title: 'Attendance Shortage (< 75%)',
      stdin: '',
      code: `SELECT
  roll_no,
  full_name,
  dept_code,
  attendance_pct,
  CASE
    WHEN attendance_pct < 75 THEN 'Shortage Alert'
    ELSE 'Good Standing'
  END AS eligibility
FROM students
WHERE attendance_pct < 75
ORDER BY attendance_pct ASC;
`,
    },
    {
      title: 'Department Fee Summary (GROUP BY)',
      stdin: '',
      code: `SELECT
  s.dept_code,
  COUNT(*) AS total_students,
  ROUND(AVG(s.cgpa), 2) AS avg_cgpa,
  SUM(f.paid_inr) AS collected_inr,
  SUM(f.total_inr - f.paid_inr) AS pending_inr
FROM students s
JOIN fees f ON s.roll_no = f.student_roll
GROUP BY s.dept_code
ORDER BY collected_inr DESC;
`,
    },
    {
      title: 'Create Table & Insert Practice',
      stdin: '',
      code: `CREATE TABLE placements (
  id INTEGER PRIMARY KEY,
  roll_no TEXT,
  company TEXT,
  package_lpa REAL
);

INSERT INTO placements VALUES
  (1, 'CSE25001', 'Microsoft', 24.5),
  (2, 'CSE25006', 'Google', 38.0),
  (3, 'IT25004', 'Amazon', 21.0);

SELECT p.roll_no, s.full_name, p.company, p.package_lpa
FROM placements p
JOIN students s ON p.roll_no = s.roll_no
ORDER BY p.package_lpa DESC;
`,
    },
  ],
};
