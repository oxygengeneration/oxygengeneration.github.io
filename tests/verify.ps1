param(
    [string]$Browser = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
    [switch]$Screenshots
)

$ErrorActionPreference = 'Stop'
if (-not (Test-Path -LiteralPath $Browser -PathType Leaf)) {
    throw 'Browser Chromium tidak ditemukan. Tentukan jalur Edge atau Chrome melalui parameter -Browser.'
}

$testDirectory = (Resolve-Path -LiteralPath $PSScriptRoot).Path
$profile = Join-Path $testDirectory ('.browser-' + [guid]::NewGuid().ToString('N'))
$server = Start-Job -ArgumentList (Split-Path -Parent $testDirectory) -ScriptBlock {
    param($root)
    $ErrorActionPreference = 'Stop'
    $listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
    $listener.Start()
    Write-Output $listener.LocalEndpoint.Port
    $types = @{
        '.html' = 'text/html; charset=utf-8'; '.css' = 'text/css; charset=utf-8'
        '.js' = 'text/javascript; charset=utf-8'; '.json' = 'application/json'
        '.txt' = 'text/plain; charset=utf-8'; '.png' = 'image/png'
        '.jpg' = 'image/jpeg'; '.webp' = 'image/webp'; '.xml' = 'application/xml'
        '.woff2' = 'font/woff2'
        '.svg' = 'image/svg+xml'
    }
    try {
        while ($true) {
            if (-not $listener.Pending()) {
                Start-Sleep -Milliseconds 20
                continue
            }
            $client = $listener.AcceptTcpClient()
            try {
                $client.ReceiveTimeout = 2000
                $stream = $client.GetStream()
                $reader = [IO.StreamReader]::new($stream)
                $request = $reader.ReadLine()
                while ($header = $reader.ReadLine()) {}
                if ($request -notmatch '^GET /([^? ]*)') { continue }
                $relative = [uri]::UnescapeDataString($Matches[1])
                if (-not $relative) { $relative = 'index.html' }
                $path = [IO.Path]::GetFullPath((Join-Path $root $relative))
                $extension = [IO.Path]::GetExtension($path)
                if ($path.StartsWith($root + '\', [StringComparison]::OrdinalIgnoreCase) -and
                    $types.ContainsKey($extension) -and [IO.File]::Exists($path)) {
                    $body = [IO.File]::ReadAllBytes($path)
                    $response = "HTTP/1.1 200 OK`r`nContent-Type: $($types[$extension])"
                } else {
                    $body = [byte[]]@()
                    $response = 'HTTP/1.1 404 Not Found'
                }
                $headers = [Text.Encoding]::ASCII.GetBytes("$response`r`nContent-Length: $($body.Length)`r`nConnection: close`r`n`r`n")
                $stream.Write($headers, 0, $headers.Length)
                $stream.Write($body, 0, $body.Length)
            } catch [IO.IOException] {
                # Browser may abandon an unused preconnection.
            } finally {
                $client.Dispose()
            }
        }
    } finally {
        $listener.Stop()
    }
}
try {
    $port = $null
    for ($attempt = 0; $attempt -lt 100 -and -not $port; $attempt++) {
        $port = Receive-Job -Job $server
        if (-not $port) { Start-Sleep -Milliseconds 50 }
    }
    if (-not $port) { throw 'Server HTTP lokal tidak dapat dijalankan.' }
    $fixture = "http://127.0.0.1:$port/tests/verify.html"
    foreach ($mode in @('normal', 'reduced-motion')) {
        $arguments = @(
            '--headless', '--disable-gpu', '--no-first-run', '--disable-extensions',
            '--disable-background-networking', '--no-proxy-server',
            '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', '--virtual-time-budget=45000',
            "--user-data-dir=$profile", '--dump-dom'
        )
        if ($mode -eq 'reduced-motion') { $arguments += '--force-prefers-reduced-motion' }
        $dom = (& $Browser @arguments "$fixture`?mode=$mode" | Out-String)
        $result = [regex]::Match($dom, '(?s)<pre id="results" data-status="([^"]+)">(.*?)</pre>')
        if (-not $result.Success) { throw 'Browser tidak mengembalikan hasil pengujian.' }
        Write-Output "Mode $mode"
        Write-Output ([System.Net.WebUtility]::HtmlDecode($result.Groups[2].Value))
        if ($result.Groups[1].Value -ne 'passed') { throw "Mode $mode belum lulus." }
    }
    if ($Screenshots) {
        Add-Type -AssemblyName System.Drawing
        $screens = Join-Path (Split-Path -Parent $testDirectory) 'docs'
        if (-not (Test-Path -LiteralPath $screens)) { New-Item -ItemType Directory -Path $screens | Out-Null }
        $capture = $arguments | Where-Object { $_ -ne '--dump-dom' }
        $screenshotsToTake = @(
            @{Name='desktop-before'; Size='1440,1000'; Path='/tests/preview-header.html'; Mobile=$false},
            @{Name='desktop-after'; Size='1440,1000'; Path='/tests/preview-header.html?scrolled'; Mobile=$false},
            @{Name='mobile-before'; Size='600,900'; Path='/tests/preview-header.html?mobile'; Mobile=$true},
            @{Name='mobile-after'; Size='600,900'; Path='/tests/preview-header.html?mobile&scrolled'; Mobile=$true}
        )
        foreach ($shot in $screenshotsToTake) {
            $name = $shot.Name
            $target = Join-Path $screens "header-$name.png"
            & $Browser @capture "--window-size=$($shot.Size)" "--screenshot=$target" "http://127.0.0.1:$port$($shot.Path)" | Out-Null
            if (-not (Test-Path -LiteralPath $target)) { throw "Screenshot $name tidak tersedia." }
            if ($shot.Mobile) {
                $image = [Drawing.Bitmap]::new($target)
                try {
                    $area = [Drawing.Rectangle]::new(0, 0, 390, 850)
                    $cropped = $image.Clone($area, $image.PixelFormat)
                } finally {
                    $image.Dispose()
                }
                try { $cropped.Save($target, [Drawing.Imaging.ImageFormat]::Png) }
                finally { $cropped.Dispose() }
            }
        }
    }
} finally {
    Remove-Job -Job $server -Force
    if (Test-Path -LiteralPath $profile -PathType Container) {
        $resolvedProfile = (Resolve-Path -LiteralPath $profile).Path
        if ((Split-Path -Parent $resolvedProfile) -eq $testDirectory -and
            (Split-Path -Leaf $resolvedProfile) -match '^\.browser-[a-f0-9]{32}$') {
            Remove-Item -LiteralPath $resolvedProfile -Recurse -Force
        }
    }
}
