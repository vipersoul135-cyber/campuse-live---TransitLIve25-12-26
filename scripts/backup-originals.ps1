$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$backup = Join-Path $root 'originals-backup\2026-12-20'

$files = @(
  'App.js', 'index.js', 'package.json', 'app.json', 'babel.config.js', 'firebase.js',
  'README.md', '.env.example', 'database.rules.json', 'firebase.json',
  'firestore.indexes.json', 'firestore.rules'
)
$files += (Get-ChildItem -Path (Join-Path $root 'src') -Recurse -File | ForEach-Object { $_.FullName.Substring($root.Length + 1) })
$files += (Get-ChildItem -Path (Join-Path $root 'backend') -Recurse -File | Where-Object { $_.FullName -notmatch 'node_modules' } | ForEach-Object { $_.FullName.Substring($root.Length + 1) })
$files += (Get-ChildItem -Path (Join-Path $root 'scripts') -File | ForEach-Object { $_.FullName.Substring($root.Length + 1) })

foreach ($relativePath in $files) {
  $source = Join-Path $root $relativePath
  if (-not (Test-Path $source)) { continue }
  $target = Join-Path $backup $relativePath
  $parent = Split-Path -Parent $target
  if (-not (Test-Path $parent)) { New-Item -ItemType Directory -Path $parent -Force | Out-Null }
  Copy-Item -LiteralPath $source -Destination $target -Force
}
Write-Output "backed up $($files.Count) paths to originals-backup/2026-12-20"
