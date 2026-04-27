<?php
function getSidebar($activePage = 'dashboard') {
?>
    <aside class="sidebar">
        <h2>Result MS</h2>
        <nav>
            <ul>
                <li><a href="dashboard.php" class="<?php echo $activePage === 'dashboard' ? 'active' : ''; ?>">Dashboard</a></li>
                <li><a href="manage_students.php" class="<?php echo $activePage === 'students' ? 'active' : ''; ?>">Students</a></li>
                <li><a href="manage_subjects.php" class="<?php echo $activePage === 'subjects' ? 'active' : ''; ?>">Subjects</a></li>
                <li><a href="manage_results.php" class="<?php echo $activePage === 'results' ? 'active' : ''; ?>">Results Management</a></li>
                <li style="margin-top: 2rem;"><a href="logout.php" style="color: #fca5a5;">Logout</a></li>
            </ul>
        </nav>
    </aside>
    <main class="main-content">
        <header>
            <div class="user-info">
                <span>Welcome, <strong><?php echo $_SESSION['user_name']; ?></strong></span>
            </div>
            <div class="date">
                <?php echo date('l, F j, Y'); ?>
            </div>
        </header>
<?php
}
?>
