<?php
require_once 'config/db.php';

$student = null;
$results = [];
$error = '';

if (isset($_GET['roll_number'])) {
    $roll = $_GET['roll_number'];
    
    // Fetch student
    $stmt = $pdo->prepare("SELECT * FROM students WHERE roll_number = ?");
    $stmt->execute([$roll]);
    $student = $stmt->fetch();
    
    if ($student) {
        // Fetch results
        $stmt = $pdo->prepare("SELECT sub.name, r.marks_obtained, sub.max_marks 
                               FROM results r 
                               JOIN subjects sub ON r.subject_id = sub.id 
                               WHERE r.student_id = ?");
        $stmt->execute([$student['id']]);
        $results = $stmt->fetchAll();
    } else {
        $error = "No student found with this roll number.";
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Student Portal | Result MS</title>
    <link rel="stylesheet" href="css/style.css">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
</head>
<body class="auth-wrapper" style="align-items: flex-start; padding-top: 5rem;">
    <div class="container fade-in">
        <?php if (!$student): ?>
            <div class="auth-card" style="margin: 0 auto;">
                <h1>Check Result</h1>
                <p>Enter your roll number to view your performance</p>
                
                <?php if ($error): ?>
                    <div style="background: #fef2f2; color: #991b1b; padding: 0.75rem; border-radius: 0.5rem; margin-bottom: 1.5rem; border: 1px solid #fee2e2; font-size: 0.875rem;">
                        <?php echo $error; ?>
                    </div>
                <?php endif; ?>

                <form method="GET">
                    <div class="form-group">
                        <label>Roll Number</label>
                        <input type="text" name="roll_number" class="form-control" placeholder="e.g. 101" required autofocus>
                    </div>
                    <button type="submit" class="btn btn-primary">View Result Card</button>
                    <a href="index.php" style="display: block; text-align: center; margin-top: 1.5rem; color: var(--text-secondary); text-decoration: none; font-size: 0.875rem;">Back to Login</a>
                </form>
            </div>
        <?php else: ?>
            <div class="result-card">
                <div class="result-header">
                    <h1 style="margin-bottom: 0.5rem;"><?php echo $student['name']; ?></h1>
                    <p style="font-weight: 500; color: var(--primary);">Roll No: <?php echo $student['roll_number']; ?> | Class: <?php echo $student['class']; ?></p>
                </div>

                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Subject</th>
                                <th>Marks Obtained</th>
                                <th>Max Marks</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php 
                            $total_obtained = 0;
                            $total_max = 0;
                            foreach ($results as $row): 
                                $total_obtained += $row['marks_obtained'];
                                $total_max += $row['max_marks'];
                                $pass = ($row['marks_obtained'] / $row['max_marks']) >= 0.4;
                            ?>
                            <tr>
                                <td><strong><?php echo $row['name']; ?></strong></td>
                                <td><?php echo $row['marks_obtained']; ?></td>
                                <td><?php echo $row['max_marks']; ?></td>
                                <td>
                                    <span style="color: <?php echo $pass ? 'var(--success)' : 'var(--danger)'; ?>; font-weight: 700;">
                                        <?php echo $pass ? 'PASS' : 'FAIL'; ?>
                                    </span>
                                </td>
                            </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>

                <?php if (!empty($results)): 
                    $overall_percent = ($total_obtained / $total_max) * 100;
                ?>
                    <div style="margin-top: 3rem; display: grid; grid-template-columns: 1fr 1fr; gap: 2rem;">
                        <div class="stat-card" style="background: var(--bg-main); border: none;">
                            <h3>Aggregate Marks</h3>
                            <div class="value"><?php echo $total_obtained; ?> / <?php echo $total_max; ?></div>
                        </div>
                        <div class="stat-card" style="background: var(--primary); border: none;">
                            <h3 style="color: rgba(255,255,255,0.8);">Overall Percentage</h3>
                            <div class="value" style="color: white;"><?php echo number_format($overall_percent, 1); ?>%</div>
                        </div>
                    </div>
                <?php else: ?>
                    <p style="text-align: center; color: var(--text-secondary); padding: 2rem;">No results recorded for this student yet.</p>
                <?php endif; ?>

                <div style="text-align: center; margin-top: 3rem;">
                    <button onclick="window.print()" class="btn btn-primary" style="width: auto; margin-right: 1rem;">Print Report Card</button>
                    <a href="student_portal.php" class="btn" style="width: auto; background: var(--border); color: var(--text-main);">Search Another</a>
                </div>
            </div>
        <?php endif; ?>
    </div>
</body>
</html>
