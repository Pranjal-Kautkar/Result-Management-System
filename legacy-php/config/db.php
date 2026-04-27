<?php
/**
 * Database connection using PDO
 * 
 * This file handles the connection to the MySQL database.
 * It uses PDO (PHP Data Objects) for secure and efficient database operations.
 */

// Database connection parameters
$host = 'localhost';
$db_name = 'student_results_db';
$username = 'root';
$password = '';
$charset = 'utf8mb4';

// Data Source Name (DSN)
$dsn = "mysql:host=$host;dbname=$db_name;charset=$charset";

// PDO configuration options
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    // Create a new PDO instance
    $pdo = new PDO($dsn, $username, $password, $options);
} catch (PDOException $e) {
    // Handle connection error
    // In a production environment, you might want to log this error instead of echoing it
    error_log("Database Connection Error: " . $e->getMessage());
    die("A database error occurred. Please try again later.");
}

// Return the PDO instance for use in other files
return $pdo;
