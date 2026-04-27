<?php
session_start();
require_once 'config/db.php';

if (isset($_SESSION['user_id'])) {
    header('Location: dashboard.php');
    exit;
}

$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = $_POST['email'];
    $password = $_POST['password'];

    $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if ($user && $password === $user['password']) { // In production, use password_verify()
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['user_name'] = $user['name'];
        $_SESSION['role'] = $user['role'];
        header('Location: dashboard.php');
        exit;
    } else {
        $error = "Invalid email or password.";
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login | Result MS</title>
    <link rel="stylesheet" href="css/style.css">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
</head>
<body class="auth-wrapper">
    <div class="auth-card">
        <h1>Welcome Back</h1>
        <p>Login to manage student results</p>
        
        <?php if ($error): ?>
            <div style="background: #fef2f2; color: #991b1b; padding: 0.75rem; border-radius: 0.5rem; margin-bottom: 1.5rem; border: 1px solid #fee2e2; font-size: 0.875rem;">
                <?php echo $error; ?>
            </div>
        <?php endif; ?>

        <form method="POST">
            <div class="form-group">
                <label for="email">Email Address</label>
                <input type="email" name="email" id="email" class="form-control" required placeholder="admin@school.com">
            </div>
            <div class="form-group">
                <label for="password">Password</label>
                <input type="password" name="password" id="password" class="form-control" required placeholder="••••••••">
            </div>
            <button type="submit" class="btn btn-primary">Sign In</button>
        </form>

        <div style="margin-top: 1.5rem; background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 0.75rem; padding: 1rem;">
            <div style="display: flex; gap: 0.75rem; align-items: flex-start;">
                <span style="font-size: 1.25rem;">💡</span>
                <div>
                    <p style="color: #0369a1; font-weight: 700; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.25rem;">Demo Credentials</p>
                    <p style="color: #0c4a6e; font-size: 0.875rem; margin-bottom: 0.125rem;">Email: <strong>admin@school.com</strong></p>
                    <p style="color: #0c4a6e; font-size: 0.875rem;">Password: <strong>admin123</strong></p>
                </div>
            </div>
        </div>
        
        <div style="margin-top: 2rem; padding-top: 2rem; border-top: 1px solid var(--border); text-align: center;">
            <p style="margin-bottom: 1rem; font-size: 0.875rem;">Are you a student?</p>
            <a href="student_portal.php" class="btn" style="background: var(--bg-main); color: var(--primary); border: 1px solid var(--primary);">Check Your Result</a>
        </div>
    </div>
</body>
</html>
