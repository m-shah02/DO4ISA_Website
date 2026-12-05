
# CIRNET logout and session invalidation test

$baseUrl = "http://localhost/DO4ISA_Website/public"

$body = @{
    username = "REPLACE_WITH_USER"
    password = "REPLACE_WITH_PASSWORD"
}

# 1. Login
Write-Host "`n--- 1. Login ---" -ForegroundColor Cyan

$login = Invoke-RestMethod `
    -Uri "$baseUrl/login" `
    -Method POST `
    -ContentType "application/json" `
    -Body ($body | ConvertTo-Json)

$token = $login.token

Write-Host "Login successful!" -ForegroundColor Green

$headers = @{
    Authorization = "Bearer $token"
}

# 2. Verify access before logout
Write-Host "`n--- 2. Access before logout ---" -ForegroundColor Cyan

$me = Invoke-RestMethod `
    -Uri "$baseUrl/me" `
    -Method GET `
    -Headers $headers

Write-Host "Protected access successful!" -ForegroundColor Green
Write-Host "Authenticated user: $($me.username)"

# 3. Logout
Write-Host "`n--- 3. Logout ---" -ForegroundColor Cyan

$logout = Invoke-RestMethod `
    -Uri "$baseUrl/logout" `
    -Method POST `
    -Headers $headers

Write-Host "Logout response: $($logout.success)"

# 4. Attempt access using the same token
Write-Host "`n--- 4. Access after logout ---" -ForegroundColor Cyan

try {
    $afterLogout = Invoke-RestMethod `
        -Uri "$baseUrl/me" `
        -Method GET `
        -Headers $headers

    Write-Host "WARNING: Token still works!" -ForegroundColor Red

} catch {
    $statusCode = [int]$_.Exception.Response.StatusCode

    if ($statusCode -eq 401) {
        Write-Host "PASS: Session invalidated successfully!" -ForegroundColor Green
        Write-Host "HTTP status: 401 Unauthorized"
    } else {
        Write-Host "Unexpected HTTP status: $statusCode" -ForegroundColor Yellow
    }
}
