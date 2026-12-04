<?php

header('Content-Type: text/plain');

echo "PHP getenv(): ";
var_dump(getenv('DB_HOST'));

echo "\n\nPHP SERVER variable: ";
var_dump($_SERVER['DB_HOST'] ?? null);

echo "\n\nApache environment: ";
var_dump(
    function_exists('apache_getenv')
        ? apache_getenv('DB_HOST')
        : 'apache_getenv unavailable'
);

echo "\n\nPHP SAPI: " . PHP_SAPI;
echo "\n\nPHP version: " . PHP_VERSION;
echo "\n\nServer software: " . $_SERVER['SERVER_SOFTWARE'];

echo "\n\nApache getenv: ";
var_dump(getenv('DB_HOST'));

echo "\n\nApache environment: ";
var_dump(apache_getenv('DB_HOST'));

echo "\n\nPHP environment variables: ";
var_dump($_ENV);