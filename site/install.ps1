# Install the Fahh terminal agent on Windows.
#   irm https://arnav1771.github.io/fahh-agent/install.ps1 | iex
# It runs the Fahh Editor installer (the agent ships inside it); the installer adds `fahh` to your PATH,
# and `fahh-agent` runs the terminal agent. Set $env:FAHH_SILENT = "1" for a silent install.
$ErrorActionPreference = "Stop"
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
$repo = "Arnav1771/fahh-ide"
$api = if ($env:FAHH_VERSION) { "https://api.github.com/repos/$repo/releases/tags/$($env:FAHH_VERSION)" } else { "https://api.github.com/repos/$repo/releases/latest" }
$release = Invoke-RestMethod -Uri $api -Headers @{ "User-Agent" = "fahh-install" }
$asset = $release.assets | Where-Object { $_.name -like "*_x64-setup.exe" } | Select-Object -First 1
if (-not $asset) { throw "fahh install: no Windows installer in that release" }
$file = Join-Path $env:TEMP $asset.name
Write-Host "Downloading $($asset.name) ..."
Invoke-WebRequest -Uri $asset.browser_download_url -OutFile $file -UseBasicParsing
if ($env:FAHH_SILENT -eq "1") { Start-Process -FilePath $file -ArgumentList "/S" -Wait } else { Start-Process -FilePath $file -Wait }
Remove-Item $file -ErrorAction SilentlyContinue
Write-Host ""
Write-Host "Done. Open a NEW terminal and run:  fahh-agent"
Write-Host "Add a provider key first (for example GROQ_API_KEY) - see https://arnav1771.github.io/fahh-agent/"
