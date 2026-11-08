<?php

function settings_show()
{
    $userId = require_auth();
    json_response(['settings' => settings_record($userId)]);
}

function settings_update()
{
    $userId = require_auth();
    $body = request_body();
    $columns = [];
    $values = [];

