
# CIRNET authentication test

$baseUrl = "http://localhost/DO4ISA_Website/public"

# Test credentials
$body = @{
    username = "REPLACE_WITH_USER"
    password = "REPLACE_WITH_PASSWORD"
}

Write-Host "`n--- 1. Testing login ---" -ForegroundColor Cyan

try {
    $login = Invoke-RestMethod `
        -Uri "$baseUrl/login" `
        -Method POST `
        -ContentType "application/json" `
        -Body ($body | ConvertTo-Json)

    Write-Host "Login successful!" -ForegroundColor Green
    Write-Host "Username: $($login.user.username)"
    Write-Host "Role: $($login.user.role)"

    # Store the session token
    $token = $login.token

    Write-Host "`n--- 2. Testing protected endpoint ---" -ForegroundColor Cyan

    $headers = @{
        Authorization = "Bearer $token"
    }

    $me = Invoke-RestMethod `
        -Uri "$baseUrl/me" `
        -Method GET `
        -Headers $headers

    Write-Host "Authentication successful!" -ForegroundColor Green
    $me | Format-List

} catch {
    Write-Host "`nTest failed:" -ForegroundColor Red
    Write-Host $_.Exception.Message
}
