$body = @{
    name = "CIRNET Test User"
    username = "REPLACE_WITH_USER"
    email = "cirnet.test01@example.com"
    password = "REPLACE_WITH_PASSWORD"
}

$registration = Invoke-RestMethod `
    -Uri "http://localhost/DO4ISA_Website/public/register" `
    -Method POST `
    -ContentType "application/json" `
    -Body ($body | ConvertTo-Json)

$registration.user | Format-List