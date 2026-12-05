
$baseUrl = "http://localhost/DO4ISA_Website/public"

$username = "cirnet.test01"

# Prompt for the test account password
$securePassword = Read-Host "Enter test account password" -AsSecureString
$password = [System.Net.NetworkCredential]::new("", $securePassword).Password

Write-Host "`n--- 1. Logging in ---" -ForegroundColor Cyan

$loginBody = @{
    username = $username
    password = $password
} | ConvertTo-Json

try {
    $login = Invoke-RestMethod `
        -Uri "$baseUrl/login" `
        -Method POST `
        -ContentType "application/json" `
        -Body $loginBody

    $token = $login.token

    Write-Host "Login successful!" -ForegroundColor Green
}
catch {
    Write-Host "Login failed." -ForegroundColor Red
    exit
}

# Prepare authentication header
$headers = @{
    Authorization = "Bearer $token"
}

Write-Host "`n--- 2. Retrieving incidents ---" -ForegroundColor Cyan

try {
    $response = Invoke-RestMethod `
        -Uri "$baseUrl/incidents" `
        -Method GET `
        -Headers $headers

    Write-Host "Incident retrieval successful!" -ForegroundColor Green

    Write-Host "`nTotal incidents returned: $($response.totalDocs)"

    if ($response.docs.Count -gt 0) {
        foreach ($incident in $response.docs) {
            Write-Host "`n--------------------------------"
            Write-Host "Reference: $($incident.reference)"
            Write-Host "Title: $($incident.title)"
            Write-Host "Category: $($incident.category)"
            Write-Host "Severity: $($incident.severity)"
            Write-Host "Status: $($incident.status)"
            Write-Host "Visibility: $($incident.visibility)"
        }
    }
    else {
        Write-Host "`nNo incidents found."
    }
}
catch {
    Write-Host "`nIncident retrieval failed." -ForegroundColor Red

    if ($_.ErrorDetails.Message) {
        Write-Host $_.ErrorDetails.Message
    }
    else {
        Write-Host $_.Exception.Message
    }
}

# Clear local credential and token references
$password = $null
$securePassword = $null
$token = $null
