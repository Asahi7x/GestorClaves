<#
.SYNOPSIS
  Instala de una vez las skills de diseño en el proyecto actual (o en otro).

.EXAMPLE
  instalar-skills.ps1                      # en la carpeta actual
  instalar-skills.ps1 -Ruta D:\cg\OtroProyecto
  instalar-skills.ps1 -Global              # una sola vez para todos los proyectos
#>
param(
  [string]$Ruta = (Get-Location).Path,
  [switch]$Global
)

# Agrega o quita repositorios aquí
$repos = @(
  'emilkowalski/skills',
  'Leonxlnx/taste-skill'
)

$ErrorActionPreference = 'Stop'

if (-not $Global) {
  if (-not (Test-Path $Ruta)) { throw "No existe la carpeta: $Ruta" }
  Set-Location $Ruta
  Write-Host "Instalando skills en el proyecto: $Ruta" -ForegroundColor Cyan
} else {
  Write-Host 'Instalando skills a nivel global (usuario)' -ForegroundColor Cyan
}

$fallos = @()
foreach ($repo in $repos) {
  Write-Host "`n==> $repo" -ForegroundColor Yellow
  $argumentos = @('-y', 'skills@latest', 'add', $repo, '--skill', '*', '--agent', 'claude-code', '-y')
  if ($Global) { $argumentos += '--global' }
  & npx @argumentos
  if ($LASTEXITCODE -ne 0) { $fallos += $repo }
}

if ($fallos.Count -gt 0) {
  Write-Host "`nFallaron: $($fallos -join ', ')" -ForegroundColor Red
  exit 1
}
Write-Host "`nListo. Skills instaladas: $($repos -join ', ')" -ForegroundColor Green
