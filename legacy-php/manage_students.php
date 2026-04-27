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
    if (isset($_POST['add_student'])) {
        $name = $_POST['name'];
        $roll = $_POST['roll_number'];
        $class = $_POST['class'];

        try {
            $stmt = $pdo->prepare("INSERT INTO students (name, roll_number, class) VALUES (?, ?, ?)");
            $stmt->execute([$name, $roll, $class]);
            $message = "Student added successfully!";
        } catch (PDOException $e) {
            $message = "Error: " . $e->getMessage();
        }
    }

    if (isset($_POST['edit_student'])) {
        $id = $_POST['id'];
        $name = $_POST['name'];
        $roll = $_POST['roll_number'];
        $class = $_POST['class'];

        try {
            $stmt = $pdo->prepare("UPDATE students SET name = ?, roll_number = ?, class = ? WHERE id = ?");
            $stmt->execute([$name, $roll, $class, $id]);
            $message = "Student updated successfully!";
        } catch (PDOException $e) {
            $message = "Error: " . $e->getMessage();
        }
    }
}

// Delete Student
if (isset($_GET['delete'])) {
    $id = $_GET['delete'];
    try {
        $stmt = $pdo->prepare("DELETE FROM students WHERE id = ?");
        $stmt->execute([$id]);
        header('Location: manage_students.php?success=deleted');
        exit;
    } catch (PDOException $e) {
        $message = "Error: Cannot delete student. They might have results recorded.";
    }
}

if (isset($_GET['success']) && $_GET['success'] === 'deleted') {
    $message = "Student deleted successfully!";
}

// Search Logic
$search = isset($_GET['search']) ? $_GET['search'] : '';
$query = "SELECT * FROM students";
$params = [];

if ($search) {
    $query .= " WHERE name LIKE ? OR roll_number LIKE ?";
    $params = ["%$search%", "%$search%"];
}
$query .= " ORDER BY id DESC";

getHeader("Manage Students");
getSidebar("students");
?>

<div class="container fade-in">
    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2.5rem; gap: 2rem; flex-wrap: wrap;">
        <div style="flex: 1; min-width: 300px;">
            <h1 style="font-size: 2.5rem; font-weight: 800; letter-spacing: -0.025em; margin-bottom: 0.5rem;">Students</h1>
            <p style="color: var(--text-secondary);">Manage student profile information and enrollment.</p>
        </div>
        
        <div style="display: flex; gap: 1rem; align-items: center; flex-wrap: wrap;">
            <form method="GET" style="display: flex; gap: 0.5rem; background: white; padding: 0.5rem; border-radius: 0.75rem; border: 1px solid var(--border); box-shadow: 0 1px 2px rgba(0,0,0,0.05);">
                <input type="text" name="search" value="<?php echo htmlspecialchars($search); ?>" placeholder="Search name or roll..." style="border: none; padding: 0.5rem; width: 200px; outline: none; font-size: 0.875rem;">
                <button type="submit" class="btn btn-primary" style="width: auto; padding: 0.5rem 1rem; font-size: 0.875rem;">Search</button>
                <?php if ($search): ?>
                    <a href="manage_students.php" style="padding: 0.5rem; color: var(--text-muted); text-decoration: none; font-size: 0.875rem;">Clear</a>
                <?php endif; ?>
            </form>
            <button onclick="openModal('addModal')" class="btn btn-primary" style="width: auto; padding: 0.75rem 1.5rem;">
                <span style="font-size: 1.25rem; margin-right: 0.5rem;">+</span> Add Student
            </button>
        </div>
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
                    <th>Student Details</th>
                    <th>Roll Number</th>
                    <th>Class</th>
                    <th style="text-align: right;">Actions</th>
                </tr>
            </thead>
            <tbody>
                <?php
                $stmt = $pdo->prepare($query);
                $stmt->execute($params);
                $students = $stmt->fetchAll();
                foreach ($students as $student):
                ?>
                <tr>
                    <td>
                        <div style="display: flex; flex-direction: column;">
                            <span style="font-weight: 700; color: var(--text-main);"><?php echo $student['name']; ?></span>
                            <span style="font-size: 0.75rem; color: var(--text-muted);">ID: #<?php echo $student['id']; ?></span>
                        </div>
                    </td>
                    <td><code style="background: var(--bg-main); padding: 0.25rem 0.5rem; border-radius: 0.4rem; color: var(--primary); font-weight: 600;"><?php echo $student['roll_number']; ?></code></td>
                    <td><?php echo $student['class']; ?></td>
                    <td style="text-align: right;">
                        <button onclick="editStudent(<?php echo htmlspecialchars(json_encode($student)); ?>)" class="btn" style="width: auto; padding: 0.5rem 1rem; color: var(--primary); background: transparent; font-weight: 600;">Edit</button>
                        <a href="?delete=<?php echo $student['id']; ?>" onclick="return confirm('Are you sure you want to delete this student?')" style="color: var(--danger); text-decoration: none; font-weight: 600; font-size: 0.875rem; margin-left: 1rem;">Delete</a>
                    </td>
                </tr>
                <?php endforeach; ?>
                <?php if (empty($students)): ?>
                <tr>
                    <td colspan="4" style="text-align: center; color: var(--text-muted); padding: 4rem;">
                        <div style="font-size: 3rem; margin-bottom: 1rem;">👨‍🎓</div>
                        <p>No students found. Start by adding your first student!</p>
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
            <h2>Add New Student</h2>
            <button onclick="closeModal('addModal')" style="border: none; background: none; font-size: 1.5rem; cursor: pointer; color: var(--text-muted);">&times;</button>
        </div>
        <form method="POST">
            <div class="form-group">
                <label>Full Name</label>
                <input type="text" name="name" class="form-control" placeholder="e.g. John Doe" required>
            </div>
            <div class="form-group">
                <label>Roll Number</label>
                <input type="text" name="roll_number" class="form-control" placeholder="Unique identifier" required>
            </div>
            <div class="form-group">
                <label>Class / Section</label>
                <input type="text" name="class" class="form-control" placeholder="e.g. 10th A" required>
            </div>
            <button type="submit" name="add_student" class="btn btn-primary">Create Student Profile</button>
        </form>
    </div>
</div>

<!-- Edit Modal -->
<div id="editModal" class="modal-overlay">
    <div class="auth-card" style="max-width: 500px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
            <h2>Edit Student</h2>
            <button onclick="closeModal('editModal')" style="border: none; background: none; font-size: 1.5rem; cursor: pointer; color: var(--text-muted);">&times;</button>
        </div>
        <form method="POST">
            <input type="hidden" name="id" id="edit_id">
            <div class="form-group">
                <label>Full Name</label>
                <input type="text" name="name" id="edit_name" class="form-control" required>
            </div>
            <div class="form-group">
                <label>Roll Number</label>
                <input type="text" name="roll_number" id="edit_roll" class="form-control" required>
            </div>
            <div class="form-group">
                <label>Class / Section</label>
                <input type="text" name="class" id="edit_class" class="form-control" required>
            </div>
            <button type="submit" name="edit_student" class="btn btn-primary">Update Profile</button>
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
function editStudent(student) {
    document.getElementById('edit_id').value = student.id;
    document.getElementById('edit_name').value = student.name;
    document.getElementById('edit_roll').value = student.roll_number;
    document.getElementById('edit_class').value = student.class;
    openModal('editModal');
}

// Close modal on click outside
window.onclick = function(event) {
    if (event.target.classList.contains('modal-overlay')) {
        event.target.style.display = 'none';
    }
}
</script>

<?php echo "</main></div></body></html>"; ?>

