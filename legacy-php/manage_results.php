<?php
session_start();
require_once 'config/db.php';
require_once 'includes/header.php';
require_once 'includes/sidebar.php';

if (!isset($_SESSION['user_id'])) {
    header('Location: index.php');
    exit;
}

$message = '';

// Handle Actions
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (isset($_POST['add_result'])) {
        $student_id = $_POST['student_id'];
        $subject_id = $_POST['subject_id'];
        $marks = $_POST['marks_obtained'];

        try {
            $check = $pdo->prepare("SELECT id FROM results WHERE student_id = ? AND subject_id = ?");
            $check->execute([$student_id, $subject_id]);
            
            if ($check->fetch()) {
                $message = "Error: Result already exists for this student and subject.";
            } else {
                $stmt = $pdo->prepare("INSERT INTO results (student_id, subject_id, marks_obtained) VALUES (?, ?, ?)");
                $stmt->execute([$student_id, $subject_id, $marks]);
                $message = "Result recorded successfully!";
            }
        } catch (PDOException $e) {
            $message = "Error: " . $e->getMessage();
        }
    }

    if (isset($_POST['edit_result'])) {
        $id = $_POST['id'];
        $marks = $_POST['marks_obtained'];

        try {
            $stmt = $pdo->prepare("UPDATE results SET marks_obtained = ? WHERE id = ?");
            $stmt->execute([$marks, $id]);
            $message = "Result updated successfully!";
        } catch (PDOException $e) {
            $message = "Error: " . $e->getMessage();
        }
    }
}

// Delete Result
if (isset($_GET['delete'])) {
    $id = $_GET['delete'];
    try {
        $stmt = $pdo->prepare("DELETE FROM results WHERE id = ?");
        $stmt->execute([$id]);
        header('Location: manage_results.php?success=deleted');
        exit;
    } catch (PDOException $e) {
        $message = "Error: Failed to delete result.";
    }
}

// Fetch Topper (Student with highest overall percentage)
$topperQuery = "SELECT s.name, s.roll_number, SUM(r.marks_obtained) as total_obtained, SUM(sub.max_marks) as total_max, 
                (SUM(r.marks_obtained)/SUM(sub.max_marks))*100 as percentage 
                FROM results r 
                JOIN students s ON r.student_id = s.id 
                JOIN subjects sub ON r.subject_id = sub.id 
                GROUP BY s.id 
                ORDER BY percentage DESC LIMIT 1";
$topper = $pdo->query($topperQuery)->fetch();

getHeader("Manage Results");
getSidebar("results");
?>

<div class="container fade-in">
    <?php if ($topper): ?>
    <div class="stat-card" style="margin-bottom: 2.5rem; background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%); color: white; border: none; overflow: hidden; position: relative;">
        <div style="position: relative; z-index: 1;">
            <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem;">
                <span style="font-size: 2.5rem;">🏆</span>
                <div>
                    <h2 style="font-size: 1.5rem; font-weight: 800; margin-bottom: 0.25rem;">Top Performer</h2>
                    <p style="color: rgba(255,255,255,0.8); font-size: 0.875rem;">Highest recorded aggregate percentage</p>
                </div>
            </div>
            <div style="display: flex; align-items: baseline; gap: 0.5rem;">
                <h3 style="font-size: 2.25rem; font-weight: 900;"><?php echo $topper['name']; ?></h3>
                <span style="color: rgba(255,255,255,0.7); font-weight: 500;">(<?php echo $topper['roll_number']; ?>)</span>
            </div>
            <div style="margin-top: 1.5rem; display: flex; gap: 2.5rem;">
                <div>
                    <div style="font-size: 0.75rem; font-weight: 700; text-transform: uppercase; color: rgba(255,255,255,0.6); margin-bottom: 0.25rem;">Aggregate Score</div>
                    <div style="font-size: 1.25rem; font-weight: 700;"><?php echo $topper['total_obtained']; ?> / <?php echo $topper['total_max']; ?></div>
                </div>
                <div>
                    <div style="font-size: 0.75rem; font-weight: 700; text-transform: uppercase; color: rgba(255,255,255,0.6); margin-bottom: 0.25rem;">Percentage</div>
                    <div style="font-size: 1.25rem; font-weight: 700;"><?php echo number_format($topper['percentage'], 1); ?>%</div>
                </div>
            </div>
        </div>
        <div style="position: absolute; top: -20px; right: -20px; font-size: 10rem; opacity: 0.1; transform: rotate(15deg);">👑</div>
    </div>
    <?php endif; ?>

    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2.5rem;">
        <div>
            <h1 style="font-size: 2.5rem; font-weight: 800; letter-spacing: -0.025em; margin-bottom: 0.5rem;">Results</h1>
            <p style="color: var(--text-secondary);">Record and manage student performance across subjects.</p>
        </div>
        <button onclick="openModal('addModal')" class="btn btn-primary" style="width: auto; padding: 0.75rem 1.5rem;">
            <span style="font-size: 1.25rem; margin-right: 0.5rem;">+</span> Record Result
        </button>
    </div>

    <?php if ($message): ?>
        <div style="background: <?php echo strpos($message, 'Error') !== false ? '#fef2f2' : '#ecfdf5'; ?>; 
                    color: <?php echo strpos($message, 'Error') !== false ? '#991b1b' : '#065f46'; ?>; 
                    padding: 1rem 1.5rem; border-radius: 0.75rem; margin-bottom: 2rem; 
                    border: 1px solid <?php echo strpos($message, 'Error') !== false ? '#fee2e2' : '#d1fae5'; ?>;
                    font-weight: 500;">
            <?php echo $message; ?>
        </div>
    <?php endif; ?>

    <div class="table-container">
        <table>
            <thead>
                <tr>
                    <th>Student</th>
                    <th>Roll Number</th>
                    <th>Subject</th>
                    <th>Marks</th>
                    <th>Performance</th>
                    <th style="text-align: right;">Actions</th>
                </tr>
            </thead>
            <tbody>
                <?php
                $stmt = $pdo->query("SELECT r.id, s.name as student_name, s.roll_number, sub.name as subject_name, r.marks_obtained, sub.max_marks 
                                   FROM results r 
                                   JOIN students s ON r.student_id = s.id 
                                   JOIN subjects sub ON r.subject_id = sub.id 
                                   ORDER BY s.name ASC, sub.name ASC");
                $results = $stmt->fetchAll();
                
                foreach ($results as $row):
                    $percent = ($row['marks_obtained'] / $row['max_marks']) * 100;
                ?>
                <tr>
                    <td><strong style="color: var(--text-main);"><?php echo $row['student_name']; ?></strong></td>
                    <td><code style="background: var(--bg-main); padding: 0.25rem 0.5rem; border-radius: 0.4rem; color: var(--primary); font-weight: 600;"><?php echo $row['roll_number']; ?></code></td>
                    <td><?php echo $row['subject_name']; ?></td>
                    <td><strong><?php echo $row['marks_obtained']; ?></strong> / <?php echo $row['max_marks']; ?></td>
                    <td>
                        <div style="display: flex; align-items: center; gap: 0.75rem;">
                            <div style="flex: 1; height: 8px; background: #e2e8f0; border-radius: 4px; overflow: hidden; min-width: 80px;">
                                <div style="width: <?php echo $percent; ?>%; height: 100%; background: <?php echo $percent >= 40 ? 'var(--success)' : 'var(--danger)'; ?>;"></div>
                            </div>
                            <span style="font-size: 0.8125rem; font-weight: 700; min-width: 2.5rem;"><?php echo number_format($percent, 0); ?>%</span>
                        </div>
                    </td>
                    <td style="text-align: right;">
                        <button onclick="editResult(<?php echo htmlspecialchars(json_encode($row)); ?>)" class="btn" style="width: auto; padding: 0.5rem 1rem; color: var(--primary); background: transparent; font-weight: 600;">Edit</button>
                        <a href="?delete=<?php echo $row['id']; ?>" onclick="return confirm('Delete this result?')" style="color: var(--danger); text-decoration: none; font-weight: 600; font-size: 0.875rem; margin-left: 1rem;">Delete</a>
                    </td>
                </tr>
                <?php endforeach; ?>
                <?php if (empty($results)): ?>
                <tr>
                    <td colspan="6" style="text-align: center; color: var(--text-muted); padding: 4rem;">
                        <div style="font-size: 3rem; margin-bottom: 1rem;">📊</div>
                        <p>No results recorded yet. Time to enter some marks!</p>
                    </td>
                </tr>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</div>

<!-- Add Modal -->
<div id="addModal" class="modal-overlay">
    <div class="auth-card" style="max-width: 500px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
            <h2>Record Result</h2>
            <button onclick="closeModal('addModal')" style="border: none; background: none; font-size: 1.5rem; cursor: pointer; color: var(--text-muted);">&times;</button>
        </div>
        <form method="POST">
            <div class="form-group">
                <label>Student</label>
                <select name="student_id" class="form-control" required>
                    <option value="">-- Select Student --</option>
                    <?php
                    $allStudents = $pdo->query("SELECT id, name, roll_number FROM students ORDER BY name ASC")->fetchAll();
                    foreach ($allStudents as $s) echo "<option value='{$s['id']}'>{$s['name']} ({$s['roll_number']})</option>";
                    ?>
                </select>
            </div>
            <div class="form-group">
                <label>Subject</label>
                <select name="subject_id" class="form-control" required>
                    <option value="">-- Select Subject --</option>
                    <?php
                    $allSubjects = $pdo->query("SELECT id, name FROM subjects ORDER BY name ASC")->fetchAll();
                    foreach ($allSubjects as $sub) echo "<option value='{$sub['id']}'>{$sub['name']}</option>";
                    ?>
                </select>
            </div>
            <div class="form-group">
                <label>Marks Obtained</label>
                <input type="number" name="marks_obtained" class="form-control" placeholder="Enter score" required>
            </div>
            <button type="submit" name="add_result" class="btn btn-primary">Submit Marks</button>
        </form>
    </div>
</div>

<!-- Edit Modal -->
<div id="editModal" class="modal-overlay">
    <div class="auth-card" style="max-width: 500px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
            <h2>Edit Result</h2>
            <button onclick="closeModal('editModal')" style="border: none; background: none; font-size: 1.5rem; cursor: pointer; color: var(--text-muted);">&times;</button>
        </div>
        <form method="POST">
            <input type="hidden" name="id" id="edit_id">
            <div class="form-group">
                <label>Student</label>
                <input type="text" id="edit_student_name" class="form-control" readonly style="background: var(--bg-main);">
            </div>
            <div class="form-group">
                <label>Subject</label>
                <input type="text" id="edit_subject_name" class="form-control" readonly style="background: var(--bg-main);">
            </div>
            <div class="form-group">
                <label>Marks Obtained (out of <span id="edit_max_marks"></span>)</label>
                <input type="number" name="marks_obtained" id="edit_marks" class="form-control" required>
            </div>
            <button type="submit" name="edit_result" class="btn btn-primary">Update Result</button>
        </form>
    </div>
</div>

<script>
function openModal(id) {
    document.getElementById(id).style.display = 'flex';
}
function closeModal(id) {
    document.getElementById(id).style.display = 'none';
}
function editResult(result) {
    document.getElementById('edit_id').value = result.id;
    document.getElementById('edit_student_name').value = result.student_name;
    document.getElementById('edit_subject_name').value = result.subject_name;
    document.getElementById('edit_marks').value = result.marks_obtained;
    document.getElementById('edit_max_marks').innerText = result.max_marks;
    openModal('editModal');
}

window.onclick = function(event) {
    if (event.target.classList.contains('modal-overlay')) {
        event.target.style.display = 'none';
    }
}
</script>

<?php echo "</main></div></body></html>"; ?>

