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
require_once __DIR__ . '/../vendor/autoload.php';

requireAuth();

use PhpOffice\PhpSpreadsheet\IOFactory;

if (empty($_FILES['excel'])) {
    http_response_code(400);
    echo json_encode(['error' => 'No file uploaded. Field name must be "excel".']);
    exit;
}

$file = $_FILES['excel'];
if ($file['error'] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    echo json_encode(['error' => 'Upload error code: ' . $file['error']]);
    exit;
}

$ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
if (!in_array($ext, ['xlsx', 'xls', 'csv'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Only .xlsx, .xls, .csv files are accepted.']);
    exit;
}

try {
    $spreadsheet = IOFactory::load($file['tmp_name']);
    $sheet       = $spreadsheet->getActiveSheet();
    $rows        = $sheet->toArray(null, true, true, false); // 0-indexed
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Could not read file: ' . $e->getMessage()]);
    exit;
}

// ── Column mapping (row 0 = headers, flexible case-insensitive match) ─────────
$headerRow = array_map('strtolower', array_map('trim', $rows[0] ?? []));

// Map header name → column index
$colMap = [];
$knownHeaders = [
    'usn'              => ['usn', 'student id', 'id'],
    'name'             => ['name', 'student name', 'full name'],
    'email'            => ['email', 'email id', 'e-mail'],
    'phone'            => ['phone', 'mobile', 'mobile number', 'contact'],
    'branch'           => ['branch', 'department', 'dept'],
    'year'             => ['year', 'sem year', 'study year'],
    'room_number'      => ['room number', 'room no', 'room', 'room_number'],
    'floor'            => ['floor', 'floor number'],
    'block'            => ['block', 'hostel block'],
    'permanent_address'=> ['permanent address', 'address', 'permanent_address'],
    'city'             => ['city', 'hometown', 'district'],
    'distance_from_home'=>['distance', 'distance from home', 'distance_from_home'],
    'parent_name'      => ['parent name', 'father name', 'guardian name', 'parent_name'],
    'parent_contact'   => ['parent contact', 'parent mobile', 'guardian contact', 'parent_contact'],
];

foreach ($knownHeaders as $field => $aliases) {
    foreach ($headerRow as $idx => $h) {
        if (in_array($h, $aliases, true)) {
            $colMap[$field] = $idx;
            break;
        }
    }
}

if (empty($colMap['usn'])) {
    http_response_code(422);
    echo json_encode(['error' => 'Could not find a "USN" column in the Excel sheet. Please check the header row.']);
    exit;
}

// ── Insert / Update rows ──────────────────────────────────────────────────────
$db       = getDB();
$inserted = 0;
$updated  = 0;
$errors   = [];

$sql = "INSERT INTO students
            (usn, name, email, phone, branch, year,
             room_number, floor, block,
             permanent_address, city, distance_from_home,
             parent_name, parent_contact)
        VALUES
            (:usn, :name, :email, :phone, :branch, :year,
             :room_number, :floor, :block,
             :permanent_address, :city, :distance_from_home,
             :parent_name, :parent_contact)
        ON DUPLICATE KEY UPDATE
            name               = VALUES(name),
            email              = VALUES(email),
            phone              = VALUES(phone),
            branch             = VALUES(branch),
            year               = VALUES(year),
            room_number        = VALUES(room_number),
            floor              = VALUES(floor),
            block              = VALUES(block),
            permanent_address  = VALUES(permanent_address),
            city               = VALUES(city),
            distance_from_home = VALUES(distance_from_home),
            parent_name        = VALUES(parent_name),
            parent_contact     = VALUES(parent_contact)";

$stmt = $db->prepare($sql);

function col(array $row, array $map, string $field): ?string {
    if (!isset($map[$field])) return null;
    $val = trim((string)($row[$map[$field]] ?? ''));
    return $val === '' ? null : $val;
}

foreach (array_slice($rows, 1) as $rowIdx => $row) {
    $usn = col($row, $colMap, 'usn');
    if (!$usn) continue; // skip blank rows

    try {
        $existed = $db->prepare("SELECT id FROM students WHERE usn = ? LIMIT 1");
        $existed->execute([$usn]);
        $isExisting = (bool) $existed->fetchColumn();

        $stmt->execute([
            ':usn'               => $usn,
            ':name'              => col($row, $colMap, 'name')              ?? $usn,
            ':email'             => col($row, $colMap, 'email'),
            ':phone'             => col($row, $colMap, 'phone'),
            ':branch'            => col($row, $colMap, 'branch'),
            ':year'              => col($row, $colMap, 'year'),
            ':room_number'       => col($row, $colMap, 'room_number'),
            ':floor'             => col($row, $colMap, 'floor'),
            ':block'             => col($row, $colMap, 'block'),
            ':permanent_address' => col($row, $colMap, 'permanent_address'),
            ':city'              => col($row, $colMap, 'city'),
            ':distance_from_home'=> col($row, $colMap, 'distance_from_home'),
            ':parent_name'       => col($row, $colMap, 'parent_name'),
            ':parent_contact'    => col($row, $colMap, 'parent_contact'),
        ]);

        $isExisting ? $updated++ : $inserted++;
    } catch (Exception $e) {
        $errors[] = "Row " . ($rowIdx + 2) . " (USN: $usn): " . $e->getMessage();
    }
}

echo json_encode([
    'success'  => true,
    'inserted' => $inserted,
    'updated'  => $updated,
    'errors'   => $errors,
    'message'  => "Done: $inserted new, $updated updated" . (count($errors) ? (", " . count($errors) . " errors") : ""),
]);
