<?php
/**
 * Call requireAuth() at the top of any protected endpoint.
 * Starts the session and aborts with 401 if not logged in.
 */
function requireAuth(): void {
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }
    if (empty($_SESSION['admin_id'])) {
        http_response_code(401);
        echo json_encode(['error' => 'Unauthorized. Please log in.']);
        exit;
    }
}
