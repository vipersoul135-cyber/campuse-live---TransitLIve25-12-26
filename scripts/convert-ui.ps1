$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$files = @(
  'App.js',
  'index.js',
  'src/context/AppContext.js',
  'src/components/BusCard.js',
  'src/components/EtaCard.js',
  'src/components/RouteTimeline.js',
  'src/components/StatusBadge.js',
  'src/screens/splash/SplashScreen.js',
  'src/screens/auth/LoginScreen.js',
  'src/screens/home/HomeScreen.js',
  'src/screens/busDetails/BusDetailsScreen.js',
  'src/screens/map/MapScreen.js',
  'src/screens/map/NativeBusMap.native.js',
  'src/screens/map/NativeBusMap.web.js',
  'src/screens/driver/dashboard/DriverDashboardScreen.js',
  'src/screens/driver/tracking/DriverTrackingScreen.js',
  'src/screens/admin/dashboard/AdminDashboardScreen.js',
  'src/screens/live/LiveScreen.js',
  'src/screens/myBus/MyBusScreen.js',
  'src/screens/profile/ProfileScreen.js',
  'src/screens/search/SearchScreen.js',
  'src/screens/timetable/TimetableScreen.js'
)
$names = @(
  'AppContext', 'BusCard', 'EtaCard', 'RouteTimeline', 'StatusBadge',
  'SplashScreen', 'LoginScreen', 'HomeScreen', 'BusDetailsScreen', 'MapScreen',
  'NativeBusMap', 'DriverDashboardScreen', 'DriverTrackingScreen',
  'AdminDashboardScreen', 'LiveScreen', 'MyBusScreen', 'ProfileScreen',
  'SearchScreen', 'TimetableScreen'
)
$namePattern = ($names -join '|')

foreach ($relativePath in $files) {
  $source = Join-Path $root $relativePath
  $text = [System.IO.File]::ReadAllText($source)

  $fromPattern = "(from\s+['""])((?:\.{1,2}/)*(?:$namePattern))(['""])"
  $text = [regex]::Replace($text, $fromPattern, [System.Text.RegularExpressions.MatchEvaluator]{
    param($match)
    return $match.Groups[1].Value + $match.Groups[2].Value + '.jsx' + $match.Groups[3].Value
  })

  $text = $text -replace "from '\./App';", "from './App.jsx';"

  $target = Join-Path $root ($relativePath -replace '\.js$', '.jsx')
  $parent = Split-Path -Parent $target
  if (-not (Test-Path $parent)) { New-Item -ItemType Directory -Path $parent -Force | Out-Null }
  [System.IO.File]::WriteAllText($target, $text, [System.Text.UTF8Encoding]::new($false))
  Write-Output "wrote $($relativePath -replace '\.js$', '.jsx')"
}
