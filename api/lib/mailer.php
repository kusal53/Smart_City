<?php

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/http.php';


function mailer_configured()
{
    return config('SMTP_HOST', '') !== '' && config('SMTP_FROM', '') !== '';
}

function mail_failed($detail)
{
    error_log('Mail failed: ' . $detail);

    fail(is_production() ? 'The email could not be sent. Please try again in a moment.' : "The email could not be sent. $detail", 502);
}

function smtp_read($socket, $label)
{
    $reply = '';

    while (($line = fgets($socket, 1024)) !== false) {
        $reply .= $line;
        if (strlen($line) < 4 || $line[3] !== '-') break;
    }

    if (trim($reply) === '') mail_failed("The mail server closed the connection after $label.");

    return $reply;
}

function smtp_send($socket, $command, $expected, $label = null)
{
    if ($command !== null) fwrite($socket, $command . "\r\n");

