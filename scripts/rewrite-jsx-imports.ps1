$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$files = Get-ChildItem -Path $root -Recurse -File -Filter *.jsx |
  Where-Object { $_.FullName -notmatch '[\\/](node_modules|dist|dist-web)[\\/]' }

$mapping = @{
  './src/context/AppContext' = './src/context/AppContext.jsx';
  './src/screens/splash/SplashScreen' = './src/screens/splash/SplashScreen.jsx';
  './src/screens/auth/LoginScreen' = './src/screens/auth/LoginScreen.jsx';
  './src/screens/home/HomeScreen' = './src/screens/home/HomeScreen.jsx';
  './src/screens/busDetails/BusDetailsScreen' = './src/screens/busDetails/BusDetailsScreen.jsx';
  './src/screens/map/MapScreen' = './src/screens/map/MapScreen.jsx';
  './src/screens/driver/dashboard/DriverDashboardScreen' = './src/screens/driver/dashboard/DriverDashboardScreen.jsx';
  './src/screens/driver/tracking/DriverTrackingScreen' = './src/screens/driver/tracking/DriverTrackingScreen.jsx';
  './src/screens/admin/dashboard/AdminDashboardScreen' = './src/screens/admin/dashboard/AdminDashboardScreen.jsx';
  '../context/AppContext' = '../context/AppContext.jsx';
  '../../context/AppContext' = '../../context/AppContext.jsx';
  '../../../context/AppContext' = '../../../context/AppContext.jsx';
  './StatusBadge' = './StatusBadge.jsx';
  './EtaCard' = './EtaCard.jsx';
  '../../components/EtaCard' = '../../components/EtaCard.jsx';
  './BusCard' = './BusCard.jsx';
  '../../components/BusCard' = '../../components/BusCard.jsx';
  './RouteTimeline' = './RouteTimeline.jsx';
  '../../components/RouteTimeline' = '../../components/RouteTimeline.jsx';
  '../map/NativeBusMap' = '../map/NativeBusMap.jsx';
  './NativeBusMap' = './NativeBusMap.jsx';
}

foreach ($file in $files) {
  $text = [System.IO.File]::ReadAllText($file.FullName)
  foreach ($key in $mapping.Keys) {
    $value = $mapping[$key]
    foreach ($quote in @("'", '"')) {
      $text = $text.Replace("from $quote$key$quote", "from $quote$value$quote")
    }
  }
  [System.IO.File]::WriteAllText($file.FullName, $text, [System.Text.UTF8Encoding]::new($false))
  Write-Output "rewrote $($file.FullName.Substring($root.Length + 1))"
}
