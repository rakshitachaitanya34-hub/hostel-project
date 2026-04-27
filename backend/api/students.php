<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

require_once __DIR__ . '/../middleware/auth.php';
require_once __DIR__ . '/../config/db.php';

requireAuth();

$db     = getDB();
$page   = max(1, intval($_GET['page']   ?? 1));
$limit  = max(1, intval($_GET['limit']  ?? 25));
$search = trim($_GET['search'] ?? '');
$offset = ($page - 1) * $limit;

$where  = '';
$params = [];

if ($search !== '') {
    $where  = "WHERE name LIKE :s1 OR usn LIKE :s2 OR branch LIKE :s3 OR room_number LIKE :s4 OR block LIKE :s5 OR city LIKE :s6";
    $term   = "%{$search}%";
    $params = [':s1'=>$term,':s2'=>$term,':s3'=>$term,':s4'=>$term,':s5'=>$term,':s6'=>$term];
}

// total count
$cStmt = $db->prepare("SELECT COUNT(*) FROM students $where");
$cStmt->execute($params);
$total = (int) $cStmt->fetchColumn();

// paginated rows (only columns needed for the table)
$qStmt = $db->prepare(
    "SELECT id, usn, name, email, phone, branch, year, photo, room_number, floor, block
     FROM students $where ORDER BY name ASC LIMIT :lim OFFSET :off"
);
foreach ($params as $k => $v) $qStmt->bindValue($k, $v);
$qStmt->bindValue(':lim',  $limit,  PDO::PARAM_INT);
$qStmt->bindValue(':off',  $offset, PDO::PARAM_INT);
$qStmt->execute();
$students = $qStmt->fetchAll();

echo json_encode([
    'students'   => $students,
    'total'      => $total,
    'page'       => $page,
    'limit'      => $limit,
    'totalPages' => (int) ceil($total / $limit),
]);
