<?php
session_start();
require_once 'config/db.php';
require_once 'includes/header.php';
require_once 'includes/sidebar.php';

if (!isset($_SESSION['user_id'])) {
    header('Location: index.php');
    exit;
}

// Fetch stats
$studentCount = $pdo->query("SELECT COUNT(*) FROM students")->fetchColumn();
$subjectCount = $pdo->query("SELECT COUNT(*) FROM subjects")->fetchColumn();
$resultCount = $pdo->query("SELECT COUNT(*) FROM results")->fetchColumn();

// Pass Count (Overall result card based on percentage)
$passCount = $pdo->query("SELECT COUNT(*) FROM results r 
                         JOIN subjects s ON r.subject_id = s.id 
                         WHERE (r.marks_obtained/s.max_marks)*100 >= 40")->fetchColumn();

// Fail Count (Overall result card based on percentage)
$failCount = $pdo->query("SELECT COUNT(*) FROM results r 
                         JOIN subjects s ON r.subject_id = s.id 
                         WHERE (r.marks_obtained/s.max_marks)*100 < 40")->fetchColumn();

getHeader("Dashboard");
getSidebar("dashboard");
?>

<div class="container fade-in">
    <div style="margin-bottom: 2.5rem;">
        <h1 style="font-size: 2.5rem; font-weight: 800; letter-spacing: -0.025em; margin-bottom: 0.5rem;">Overview</h1>
        <p style="color: var(--text-secondary);">Welcome back! Here's what's happening in your system today.</p>
    </div>
    
    <div class="stats-grid">
        <div class="stat-card">
            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                <h3>Total Students</h3>
                <span style="background: #eef2ff; color: var(--primary); padding: 0.5rem; border-radius: 0.5rem; font-size: 1.25rem;">👨‍🎓</span>
            </div>
            <div class="value"><?php echo number_format($studentCount); ?></div>
        </div>
        <div class="stat-card">
            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                <h3>Subjects</h3>
                <span style="background: #ecfdf5; color: var(--secondary); padding: 0.5rem; border-radius: 0.5rem; font-size: 1.25rem;">📚</span>
            </div>
            <div class="value"><?php echo number_format($subjectCount); ?></div>
        </div>
        <div class="stat-card">
            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                <h3>Pass Count</h3>
                <span style="background: #f0fdf4; color: var(--success); padding: 0.5rem; border-radius: 0.5rem; font-size: 1.25rem;">✅</span>
            </div>
            <div class="value" style="color: var(--success);"><?php echo number_format($passCount); ?></div>
        </div>
        <div class="stat-card">
            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                <h3>Fail Count</h3>
                <span style="background: #fef2f2; color: var(--danger); padding: 0.5rem; border-radius: 0.5rem; font-size: 1.25rem;">❌</span>
            </div>
            <div class="value" style="color: var(--danger);"><?php echo number_format($failCount); ?></div>
        </div>
    </div>

    <div class="table-container">
        <div style="padding: 1.5rem 2rem; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center;">
            <h2 style="font-size: 1.125rem; font-weight: 700;">Recent Performance</h2>
            <a href="manage_results.php" style="color: var(--primary); text-decoration: none; font-size: 0.875rem; font-weight: 600;">View all results &rarr;</a>
        </div>
        <table>
            <thead>
                <tr>
                    <th>Student Name</th>
                    <th>Roll Number</th>
                    <th>Subject</th>
                    <th>Marks</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
                <?php
                $stmt = $pdo->query("SELECT s.name, s.roll_number, sub.name as subject_name, r.marks_obtained, sub.max_marks 
                                   FROM results r 
                                   JOIN students s ON r.student_id = s.id 
                                   JOIN subjects sub ON r.subject_id = sub.id 
                                   ORDER BY r.id DESC LIMIT 5");
                $recentResults = $stmt->fetchAll();
                
                if (count($recentResults) > 0):
                    foreach ($recentResults as $row):
                        $percent = ($row['marks_obtained'] / $row['max_marks']) * 100;
                        $pass = $percent >= 40;
                ?>
                <tr>
                    <td><strong style="color: var(--text-main);"><?php echo $row['name']; ?></strong></td>
                    <td><code style="background: var(--bg-main); padding: 0.2rem 0.5rem; border-radius: 0.4rem; color: var(--primary); font-weight: 600; font-size: 0.8125rem;"><?php echo $row['roll_number']; ?></code></td>
                    <td><?php echo $row['subject_name']; ?></td>
                    <td><span style="font-weight: 600;"><?php echo $row['marks_obtained']; ?></span> / <?php echo $row['max_marks']; ?></td>
                    <td>
                        <span style="display: inline-flex; align-items: center; gap: 0.375rem; padding: 0.25rem 0.75rem; border-radius: 2rem; font-size: 0.75rem; font-weight: 700; background: <?php echo $pass ? '#ecfdf5' : '#fef2f2'; ?>; color: <?php echo $pass ? '#065f46' : '#991b1b'; ?>;">
                            <span style="width: 6px; height: 6px; border-radius: 50%; background: currentColor;"></span>
                            <?php echo $pass ? 'PASS' : 'FAIL'; ?>
                        </span>
                    </td>
                </tr>
                <?php endforeach; else: ?>
                <tr>
                    <td colspan="5" style="text-align: center; color: var(--text-muted); padding: 4rem;">
                        No recent results found.
                    </td>
                </tr>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</div>

<?php echo "</main></div></body></html>"; ?>

