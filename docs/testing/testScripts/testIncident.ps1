
$baseUrl = "http://localhost/DO4ISA_Website/public"

# Use the existing test account
$username = "cirnet.test01"

# Enter your test account password when prompted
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
    Write-Host "Login failed. Check your credentials." -ForegroundColor Red
    exit
}

# Authentication header
$headers = @{
    Authorization = "Bearer $token"
}

Write-Host "`n--- 2. Submitting test incident ---" -ForegroundColor Cyan

$incidentBody = @{
    title       = "Suspicious phishing email received"
    category    = "phishing"
    severity    = "medium"
    visibility  = "organisation"
    occurredAt  = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ")
    description = "An employee received a suspicious email requesting their account credentials. The email contains an unfamiliar external link."
    actionsTaken = "The email was reported to the IT department and the link was not opened."
} | ConvertTo-Json

try {
    $incident = Invoke-RestMethod `
        -Uri "$baseUrl/incidents" `
        -Method POST `
        -Headers $headers `
        -ContentType "application/json" `
        -Body $incidentBody

    Write-Host "`nIncident submitted successfully!" -ForegroundColor Green
    Write-Host "Reference: $($incident.reference)"
    Write-Host "Title: $($incident.title)"
    Write-Host "Category: $($incident.category)"
    Write-Host "Severity: $($incident.severity)"
    Write-Host "Status: $($incident.status)"
}
catch {
    Write-Host "`nIncident submission failed." -ForegroundColor Red

    if ($_.ErrorDetails.Message) {
        Write-Host $_.ErrorDetails.Message
    }
    else {
        Write-Host $_.Exception.Message
    }
}

# Remove local references to credentials and token
$password = $null
$securePassword = $null
$token = $null
