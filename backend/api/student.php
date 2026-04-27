<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: GET, PUT, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

require_once __DIR__ . '/../middleware/auth.php';
require_once __DIR__ . '/../config/db.php';

requireAuth();
$db = getDB();

// ── GET single student ────────────────────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $id = intval($_GET['id'] ?? 0);
    if (!$id) { http_response_code(400); echo json_encode(['error' => 'Student id required']); exit; }

    $stmt = $db->prepare("SELECT * FROM students WHERE id = ? LIMIT 1");
    $stmt->execute([$id]);
    $student = $stmt->fetch();

    if (!$student) { http_response_code(404); echo json_encode(['error' => 'Student not found']); exit; }
    echo json_encode($student);
    exit;
}

// ── PUT update student ────────────────────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $data = json_decode(file_get_contents('php://input'), true);
    $id   = intval($data['id'] ?? 0);

    if (!$id) { http_response_code(400); echo json_encode(['error' => 'Student id required']); exit; }

    $allowed = [
        'name', 'email', 'phone', 'branch', 'year',
        'room_number', 'floor', 'block',
        'permanent_address', 'city', 'distance_from_home',
        'parent_name', 'parent_contact',
    ];

    $setClauses = [];
    $values     = [];
    foreach ($allowed as $field) {
        if (array_key_exists($field, $data)) {
            $setClauses[] = "$field = ?";
            $values[]     = $data[$field];
        }
    }

    if (empty($setClauses)) {
        http_response_code(400);
        echo json_encode(['error' => 'No valid fields to update']);
        exit;
    }

    $values[] = $id;
    $sql      = "UPDATE students SET " . implode(', ', $setClauses) . " WHERE id = ?";
    $stmt     = $db->prepare($sql);
    $stmt->execute($values);

    // return updated student
    $stmt2 = $db->prepare("SELECT * FROM students WHERE id = ? LIMIT 1");
    $stmt2->execute([$id]);
    echo json_encode(['success' => true, 'student' => $stmt2->fetch()]);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);
