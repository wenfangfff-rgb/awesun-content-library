$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Source = Join-Path $Root "awesun_library"
$Target = Join-Path $Root "docs"

if (-not (Test-Path $Source)) {
  throw "未找到源目录：$Source"
}

New-Item -ItemType Directory -Force -Path $Target | Out-Null

Get-ChildItem -Path $Target -Force | Remove-Item -Recurse -Force
Copy-Item -Path (Join-Path $Source "*") -Destination $Target -Recurse -Force

New-Item -ItemType File -Force -Path (Join-Path $Target ".nojekyll") | Out-Null

Write-Host "已同步到 docs 目录：" -ForegroundColor Green
Write-Host $Target

