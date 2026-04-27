<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST')    { http_response_code(405); echo json_encode(['error' => 'Method not allowed']); exit; }

require_once __DIR__ . '/../middleware/auth.php';
require_once __DIR__ . '/../config/db.php';

requireAuth();

$studentId = intval($_POST['student_id'] ?? 0);
if (!$studentId) {
    http_response_code(400);
    echo json_encode(['error' => 'student_id is required.']);
    exit;
}

if (empty($_FILES['photo'])) {
    http_response_code(400);
    echo json_encode(['error' => 'No photo file uploaded. Field name must be "photo".']);
    exit;
}

$file = $_FILES['photo'];
if ($file['error'] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    echo json_encode(['error' => 'Upload error: ' . $file['error']]);
    exit;
}

$allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
$mime = mime_content_type($file['tmp_name']);
if (!in_array($mime, $allowedMimes)) {
    http_response_code(400);
    echo json_encode(['error' => 'Only JPEG, PNG, GIF, WebP images are accepted.']);
    exit;
}

$uploadDir = __DIR__ . '/../uploads/photos/';
if (!is_dir($uploadDir)) mkdir($uploadDir, 0755, true);

$ext      = pathinfo($file['name'], PATHINFO_EXTENSION);
$filename = $studentId . '_' . time() . '.' . strtolower($ext);
$destPath = $uploadDir . $filename;

if (!move_uploaded_file($file['tmp_name'], $destPath)) {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to save the photo.']);
    exit;
}

// relative URL path
$photoUrl = 'uploads/photos/' . $filename;

$db   = getDB();
$stmt = $db->prepare("UPDATE students SET photo = ? WHERE id = ?");
$stmt->execute([$photoUrl, $studentId]);

echo json_encode(['success' => true, 'photo' => $photoUrl]);
