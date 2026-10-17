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

    $label = $label ?? $command;
    $reply = smtp_read($socket, $label);

    if (!in_array((int) substr($reply, 0, 3), (array) $expected, true)) {
        mail_failed("the server refused $label: " . trim($reply));
    }

    return $reply;
}

function send_mail($to, $subject, $html, $text)
{
    if (!mailer_configured()) {
        mail_failed('SMTP is not set up.');
    }

    $host = config('SMTP_HOST');
    $port = (int) config('SMTP_PORT', 587);
    $username = config('SMTP_USER', '');
    $password = config('SMTP_PASS', '');

    // Port 465 is encrypted from the first byte. Every other port starts in the clear
    // and is upgraded with STARTTLS below, so the login never crosses the wire plain.
    $socket = @stream_socket_client(($port === 465 ? 'ssl://' : 'tcp://') . "$host:$port", $number, $problem, 15);
    if (!$socket) mail_failed("could not connect to $host:$port. $problem");

    stream_set_timeout($socket, 15);
    $greeting = 'EHLO ' . mail_client_name();

    try {
        smtp_send($socket, null, 220, 'the greeting');
        smtp_send($socket, $greeting, 250);

        if ($port !== 465) {
            smtp_send($socket, 'STARTTLS', 220);
            if (!stream_socket_enable_crypto($socket, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
                mail_failed('the connection to ' . $host . ' could not be secured with TLS.');
            }
            smtp_send($socket, $greeting, 250);
        }

