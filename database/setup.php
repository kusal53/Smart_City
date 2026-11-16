<?php



require_once __DIR__ . '/../api/lib/config.php';

date_default_timezone_set('UTC');

$dsn = sprintf('mysql:host=%s;port=%s;charset=utf8mb4', config('DB_HOST', '127.0.0.1'), config('DB_PORT', '3306'));
$pdo = new PDO($dsn, config('DB_USER', 'root'), config('DB_PASS', ''), [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
]);

$pdo->exec("SET time_zone = '+00:00'");
$pdo->exec(file_get_contents(__DIR__ . '/schema.sql'));
$pdo->exec('USE ' . config('DB_NAME', 'complainkendra'));

echo "Schema applied.\n";

function hours_ago($hours)
{
    return gmdate('Y-m-d H:i:s', time() - $hours * 3600);
}

function insert(PDO $pdo, $table, $row)
{
    $columns = implode(', ', array_keys($row));
    $placeholders = implode(', ', array_fill(0, count($row), '?'));
    $pdo->prepare("INSERT INTO $table ($columns) VALUES ($placeholders)")->execute(array_values($row));
    return (int) $pdo->lastInsertId();
}

/* ---------------- wards ---------------- */

$wards = [];
foreach ([
    ['Ward 10', 27.6893, 85.3406],
    ['Ward 11', 27.6975, 85.3560],
    ['Ward 12', 27.6788, 85.3494],
    ['Ward 13', 27.7008, 85.3752],
    ['Ward 32', 27.6774, 85.3470],
] as [$name, $lat, $lng]) {
    $wards[$name] = insert($pdo, 'wards', ['name' => $name, 'center_lat' => $lat, 'center_lng' => $lng]);
}

/* ---------------- users ---------------- */

$password = password_hash('citizen123', PASSWORD_DEFAULT);
$users = [];

$people = [
    ['Rahul', 'Sharma', 'rahul.sharma@email.com', '98 1234 5678', 'Ward 12', 'Koteshwor', 'Resident of Ward 12. Passionate about civic engagement.', 'resident', null],
    ['Sarah', 'Mitchell', 'sarah.mitchell@email.com', '98 2345 6789', 'Ward 12', 'Koteshwor', '', 'resident', null],
    ['David', 'Chen', 'david.chen@email.com', '98 3456 7890', 'Ward 12', 'Tinkune', '', 'resident', null],
    ['Anita', 'Gurung', 'anita.gurung@email.com', '98 4567 8901', 'Ward 12', 'Koteshwor', '', 'resident', null],
    ['Bikash', 'Thapa', 'bikash.thapa@email.com', '98 5678 9012', 'Ward 12', 'Tinkune', '', 'resident', null],
    ['Meera', 'Joshi', 'meera.joshi@email.com', '98 6789 0123', 'Ward 12', 'Gothatar', '', 'resident', null],
    ['Prakash', 'Adhikari', 'prakash.adhikari@email.com', '98 7890 1234', 'Ward 12', 'Koteshwor', '', 'resident', null],
    ['Nisha', 'Rai', 'nisha.rai@email.com', '98 8901 2345', 'Ward 12', 'Koteshwor', '', 'resident', null],
    ['Sunil', 'Karki', 'sunil.karki@email.com', '98 9012 3456', 'Ward 12', 'Tinkune', '', 'resident', null],
    ['Kiran', 'Shrestha', 'kiran.shrestha@email.com', '98 1122 3344', 'Ward 11', 'Sinamangal', '', 'resident', null],
    ['Puja', 'Lama', 'puja.lama@email.com', '98 2233 4455', 'Ward 10', 'New Baneshwor', '', 'resident', null],
    ['Rajesh', 'Kumar', 'rajesh.kumar@ward.gov.np', '98 3344 5566', 'Ward 12', 'Koteshwor', '', 'authority', 'Public Works Department'],
    ['Sita', 'Bhandari', 'sita.bhandari@ward.gov.np', '98 4455 6677', 'Ward 12', 'Koteshwor', '', 'authority', 'Water Supply Division'],
];

