<?php

require_once __DIR__ . '/config.php';

class ApiError extends Exception
{
}

function fail($message, $status = 400)
{
    throw new ApiError($message, $status);
}

function json_response($data, $status = 200)
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
}

function start_api_session()
{
    if (session_status() === PHP_SESSION_ACTIVE) return;

    ini_set('session.gc_maxlifetime', 60 * 60 * 24 * 30);
    ini_set('session.use_strict_mode', 1);
    session_name('ck_session');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'httponly' => true,
        'samesite' => 'Lax',
        'secure' => is_production(),
    ]);
    session_start();

    // Keep a remembered session alive across browser restarts.
    if (!empty($_SESSION['remember'])) {
        remember_session_cookie();
    }
}

function remember_session_cookie()
{
    setcookie(session_name(), session_id(), [
        'expires' => time() + 60 * 60 * 24 * 30,
        'path' => '/',
        'httponly' => true,
        'samesite' => 'Lax',
        'secure' => is_production(),
    ]);
}

function clear_session()
{
    $_SESSION = [];
    setcookie(session_name(), '', [
        'expires' => time() - 3600,
        'path' => '/',
        'httponly' => true,
        'samesite' => 'Lax',
        'secure' => is_production(),
    ]);
    session_destroy();
}

function request_body()
{
    static $body = null;

