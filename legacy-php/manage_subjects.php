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
    if (isset($_POST['add_subject'])) {
        $name = $_POST['name'];
        $max_marks = $_POST['max_marks'];

        try {
            $stmt = $pdo->prepare("INSERT INTO subjects (name, max_marks) VALUES (?, ?)");
            $stmt->execute([$name, $max_marks]);
            $message = "Subject added successfully!";
        } catch (PDOException $e) {
            $message = "Error: " . $e->getMessage();
        }
    }

    if (isset($_POST['edit_subject'])) {
        $id = $_POST['id'];
        $name = $_POST['name'];
        $max_marks = $_POST['max_marks'];

        try {
            $stmt = $pdo->prepare("UPDATE subjects SET name = ?, max_marks = ? WHERE id = ?");
            $stmt->execute([$name, $max_marks, $id]);
            $message = "Subject updated successfully!";
        } catch (PDOException $e) {
            $message = "Error: " . $e->getMessage();
        }
    }
}

// Delete Subject
if (isset($_GET['delete'])) {
    $id = $_GET['delete'];
    try {
        $stmt = $pdo->prepare("DELETE FROM subjects WHERE id = ?");
        $stmt->execute([$id]);
        header('Location: manage_subjects.php?success=deleted');
        exit;
    } catch (PDOException $e) {
        $message = "Error: Cannot delete subject. It might have results linked to it.";
    }
}

if (isset($_GET['success']) && $_GET['success'] === 'deleted') {
    $message = "Subject deleted successfully!";
}

getHeader("Manage Subjects");
getSidebar("subjects");
?>

<div class="container fade-in">
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2.5rem;">
        <div>
            <h1 style="font-size: 2.5rem; font-weight: 800; letter-spacing: -0.025em; margin-bottom: 0.5rem;">Subjects</h1>
            <p style="color: var(--text-secondary);">Configure subjects and their maximum marks.</p>
        </div>
        <button onclick="openModal('addModal')" class="btn btn-primary" style="width: auto; padding: 0.75rem 1.5rem;">
            <span style="font-size: 1.25rem; margin-right: 0.5rem;">+</span> Add Subject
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
                    <th>Subject ID</th>
                    <th>Subject Name</th>
                    <th>Max Marks</th>
                    <th style="text-align: right;">Actions</th>
                </tr>
            </thead>
            <tbody>
                <?php
                $subjects = $pdo->query("SELECT * FROM subjects ORDER BY id DESC")->fetchAll();
                foreach ($subjects as $subject):
                ?>
                <tr>
                    <td><span style="font-size: 0.75rem; color: var(--text-muted); font-weight: 600;">#<?php echo $subject['id']; ?></span></td>
                    <td><strong style="color: var(--text-main);"><?php echo $subject['name']; ?></strong></td>
                    <td>
                        <span style="background: var(--bg-main); padding: 0.25rem 0.75rem; border-radius: 2rem; font-weight: 700; font-size: 0.875rem; color: var(--primary);">
                            <?php echo $subject['max_marks']; ?>
                        </span>
                    </td>
                    <td style="text-align: right;">
                        <button onclick="editSubject(<?php echo htmlspecialchars(json_encode($subject)); ?>)" class="btn" style="width: auto; padding: 0.5rem 1rem; color: var(--primary); background: transparent; font-weight: 600;">Edit</button>
                        <a href="?delete=<?php echo $subject['id']; ?>" onclick="return confirm('Are you sure? This will fail if results are linked.')" style="color: var(--danger); text-decoration: none; font-weight: 600; font-size: 0.875rem; margin-left: 1rem;">Delete</a>
                    </td>
                </tr>
                <?php endforeach; ?>
                <?php if (empty($subjects)): ?>
                <tr>
                    <td colspan="4" style="text-align: center; color: var(--text-muted); padding: 4rem;">
                        <div style="font-size: 3rem; margin-bottom: 1rem;">📚</div>
                        <p>No subjects found. Add some to start recording results.</p>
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
            <h2>Add Subject</h2>
            <button onclick="closeModal('addModal')" style="border: none; background: none; font-size: 1.5rem; cursor: pointer; color: var(--text-muted);">&times;</button>
        </div>
        <form method="POST">
            <div class="form-group">
                <label>Subject Name</label>
                <input type="text" name="name" class="form-control" placeholder="e.g. Computer Science" required>
            </div>
            <div class="form-group">
                <label>Maximum Marks</label>
                <input type="number" name="max_marks" class="form-control" value="100" required>
            </div>
            <button type="submit" name="add_subject" class="btn btn-primary">Save Subject</button>
        </form>
    </div>
</div>

<!-- Edit Modal -->
<div id="editModal" class="modal-overlay">
    <div class="auth-card" style="max-width: 500px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
            <h2>Edit Subject</h2>
            <button onclick="closeModal('editModal')" style="border: none; background: none; font-size: 1.5rem; cursor: pointer; color: var(--text-muted);">&times;</button>
        </div>
        <form method="POST">
            <input type="hidden" name="id" id="edit_id">
            <div class="form-group">
                <label>Subject Name</label>
                <input type="text" name="name" id="edit_name" class="form-control" required>
            </div>
            <div class="form-group">
                <label>Maximum Marks</label>
                <input type="number" name="max_marks" id="edit_max" class="form-control" required>
            </div>
            <button type="submit" name="edit_subject" class="btn btn-primary">Update Subject</button>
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
function editSubject(subject) {
    document.getElementById('edit_id').value = subject.id;
    document.getElementById('edit_name').value = subject.name;
    document.getElementById('edit_max').value = subject.max_marks;
    openModal('editModal');
}

window.onclick = function(event) {
    if (event.target.classList.contains('modal-overlay')) {
        event.target.style.display = 'none';
    }
}
</script>

<?php echo "</main></div></body></html>"; ?>

