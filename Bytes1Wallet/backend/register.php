<?php
include 'db.php'; // your connection file

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $name = $_POST['name'];
    $email = $_POST['email'];
    $password = $_POST['password'];

    // Secure the password
    $hashed_password = password_hash($password, PASSWORD_DEFAULT);

    try {
        // Insert the new user into the 'users' table
        $stmt = $conn->prepare("INSERT INTO users (name, email, password) VALUES (:name, :email, :password)");
        $stmt->bindParam(':name', $name);
        $stmt->bindParam(':email', $email);
        $stmt->bindParam(':password', $hashed_password);
        $stmt->execute();

        echo "<script>alert('Sign up successful! You can now log in.'); window.location.href='login.html';</script>";
    } catch(PDOException $e) {
        if ($e->getCode() == 23000) {
            echo "<script>alert('Email already exists! Try logging in.'); window.history.back();</script>";
        } else {
            echo "<script>alert('Error: " . $e->getMessage() . "'); window.history.back();</script>";
        }
    }
}
?>
