# Student Result Management System

A premium, modern Student Result Management System built with PHP and MySQL. This application features a high-end custom UI with glassmorphism, responsive layouts, and advanced management features for both administrators and students.

## 🚀 Setup Instructions

1.  **Install XAMPP**: Download and install it from [apachefriends.org](https://www.apachefriends.org/).
2.  **Move Project Files**: Copy the `result-management-system` folder to `C:\xampp\htdocs\`.
3.  **Start Services**: Open the XAMPP Control Panel and start **Apache** and **MySQL**.
4.  **Open Database Manager**: Go to `http://localhost/phpmyadmin` in your browser.
5.  **Create Database**: Create a new database named `student_results_db`.
6.  **Import Schema**: Click the **Import** tab, select the `database.sql` file from the project directory, and click **Import**.
7.  **Run Application**: Access the project at `http://localhost/result-management-system/`.

## 🔐 Login Credentials

> [!IMPORTANT]
> Use these credentials to access the administrative dashboard.

- **Email**: `admin@school.com`
- **Password**: `admin123`

## ✨ Features

- **Admin Dashboard**: Live metrics showing Total Students, Subjects, Pass Count, and Fail Count.
- **Premium UI/UX**: Custom-built CSS system with Inter typography, smooth animations, and glassmorphism.
- **Student Management**: Full CRUD (Create, Read, Update, Delete) with search functionality.
- **Subject Management**: Track subjects and their maximum marks.
- **Result Recording**: Record marks for students in specific subjects with automated pass/fail logic.
- **Top Performer Section**: Automatically highlights the student with the highest global aggregate percentage.
- **Public Student Portal**: Allows students to securely check their report cards using their roll number.
- **Search Functionality**: Quickly find students by name or roll number.

## 🛠️ Built With

- **Backend**: PHP (PDO for secure database interactions)
- **Frontend**: HTML5, Vanilla JavaScript, Custom Premium CSS (Style.css)
- **Database**: MySQL
