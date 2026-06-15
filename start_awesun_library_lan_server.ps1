$ErrorActionPreference = "Stop"

$Port = 8765
$RuleName = "Awesun Library 8765"

function Test-Admin {
  $current = [Security.Principal.WindowsIdentity]::GetCurrent()
  $principal = New-Object Security.Principal.WindowsPrincipal($current)
  return $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}

function Get-IPv4List {
  Get-NetIPAddress -AddressFamily IPv4 |
    Where-Object {
      $_.IPAddress -notlike '127.*' -and
      $_.IPAddress -notlike '169.254.*' -and
      $_.PrefixOrigin -ne 'WellKnown'
    } |
    Sort-Object InterfaceMetric |
    Select-Object -ExpandProperty IPAddress -Unique
}

if (-not (Test-Admin)) {
  Write-Host "需要管理员权限以放行 Windows 防火墙端口 $Port。" -ForegroundColor Yellow
  Write-Host "正在请求提权..." -ForegroundColor Yellow
  Start-Process powershell -Verb RunAs -ArgumentList "-ExecutionPolicy Bypass -File `"$PSCommandPath`""
  exit
}

if (-not (Get-NetFirewallRule -DisplayName $RuleName -ErrorAction SilentlyContinue)) {
  New-NetFirewallRule -DisplayName $RuleName -Direction Inbound -Action Allow -Protocol TCP -LocalPort $Port -Profile Domain,Private,Public | Out-Null
}

Write-Host ""
Write-Host "Awesun 内容库局域网服务启动中..." -ForegroundColor Cyan
Write-Host "端口: $Port"
Write-Host "已放行 Windows 防火墙入站规则: $RuleName" -ForegroundColor Green
Write-Host ""

$Ips = Get-IPv4List
if ($Ips) {
  Write-Host "把下面任一链接发给同事（优先发 VPN IP）:" -ForegroundColor Cyan
  foreach ($Ip in $Ips) {
    Write-Host "  http://$Ip`:$Port/awesun_library/"
  }
  Write-Host ""
}

Write-Host "运行中... 按 Ctrl+C 停止" -ForegroundColor Yellow
Write-Host ""

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ScriptDir
python -m http.server $Port --bind 0.0.0.0
