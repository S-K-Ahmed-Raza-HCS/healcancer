$results = @()
function Test-Url {
    param($name, $url, $headers = @{}, $expectedStatus = 200, $expectedHeader = $null)
    try {
        $req = [System.Net.HttpWebRequest]::Create($url)
        $req.Method = "GET"
        $req.AllowAutoRedirect = $false
        $req.Timeout = 10000
        foreach ($key in $headers.Keys) {
            if ($key -eq "Host") { $req.Host = $headers[$key] }
            else { $req.Headers.Add($key, $headers[$key]) }
        }
        $resp = $req.GetResponse()
        $status = [int]$resp.StatusCode
        $robots = $resp.Headers["x-robots-tag"]
        $loc = $resp.Headers["location"]
        $resp.Close()
        
        $pass = ($status -eq $expectedStatus)
        if ($expectedHeader -and $robots -notmatch $expectedHeader) { $pass = $false }
        return [PSCustomObject]@{ Test = $name; Status = $status; Expected = $expectedStatus; Location = $loc; Robots = $robots; Pass = $pass }
    } catch [System.Net.WebException] {
        $resp = $_.Response
        if ($resp) {
            $status = [int]$resp.StatusCode
            $robots = $resp.Headers["x-robots-tag"]
            $loc = $resp.Headers["location"]
            $resp.Close()
            $pass = ($status -eq $expectedStatus)
            if ($expectedHeader -and $robots -notmatch $expectedHeader) { $pass = $false }
            return [PSCustomObject]@{ Test = $name; Status = $status; Expected = $expectedStatus; Location = $loc; Robots = $robots; Pass = $pass }
        } else {
            return [PSCustomObject]@{ Test = $name; Status = "ERROR"; Expected = $expectedStatus; Location = ""; Robots = ""; Pass = $false; Error = $_.Exception.Message }
        }
    }
}

Write-Output "=========================================================="
Write-Output " 1. Testing Public Routes on apex (http://localhost:3000)"
Write-Output "=========================================================="
Test-Url "Public Home" "http://localhost:3000/"
Test-Url "Public Blogs" "http://localhost:3000/blogs"
Test-Url "Public Services" "http://localhost:3000/services"
Test-Url "Public Contact" "http://localhost:3000/contact"
Test-Url "Public Risk Check" "http://localhost:3000/risk-check"
Test-Url "Public Robots.txt" "http://localhost:3000/robots.txt"

Write-Output "=========================================================="
Write-Output " 2. Testing Portal Subdomain (Host: portal.localhost:3000)"
Write-Output "=========================================================="
Test-Url "Portal Root (should redirect to login with noindex)" "http://localhost:3000/" @{ "Host" = "portal.localhost:3000" } 307 "noindex"
Test-Url "Portal Patient Login (should be 200 with noindex)" "http://localhost:3000/patient/login" @{ "Host" = "portal.localhost:3000" } 200 "noindex"
Test-Url "Portal Regional Login (should be 200 with noindex)" "http://localhost:3000/regional/login" @{ "Host" = "portal.localhost:3000" } 200 "noindex"
Test-Url "Portal Staff / Doctor Login (should be 200 with noindex)" "http://localhost:3000/staff/login" @{ "Host" = "portal.localhost:3000" } 200 "noindex"
Test-Url "Portal Protected Triage (should redirect unauthenticated)" "http://localhost:3000/regional/dashboard" @{ "Host" = "portal.localhost:3000" } 307 "noindex"

Write-Output "=========================================================="
Write-Output " 3. Testing Go Backend API (:8080)"
Write-Output "=========================================================="
Test-Url "Go Health" "http://127.0.0.1:8080/api/health"
Test-Url "Go Public Blogs" "http://127.0.0.1:8080/api/blogs/public?page=1&limit=5"
Test-Url "Go Regional Location Breakdown" "http://127.0.0.1:8080/api/regional/location-breakdown?country=Nigeria"
