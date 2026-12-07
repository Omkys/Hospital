# Dev helper: full-page screenshots of every page, split into viewport-sized chunks.
# Usage: powershell -File build/shoot.ps1 [width] [baseUrl]
param([int]$Width = 1440, [string]$Base = "http://localhost:4173")
Add-Type -AssemblyName System.Drawing
$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$out = Join-Path $env:TEMP "shots"
New-Item -ItemType Directory -Force -Path $out | Out-Null
Get-ChildItem $out -Filter "*-$Width-*.png" | Remove-Item -Force
foreach ($p in "index","about","specialities","doctors","facilities","contact","appointment") {
  $file = "$out\$p-$Width-full.png"
  & $edge --headless=new --disable-gpu --hide-scrollbars --force-prefers-reduced-motion --window-size=$Width,9000 --virtual-time-budget=15000 --screenshot="$file" "$Base/$p.html" 2>&1 | Out-Null
  $img = [System.Drawing.Image]::FromFile($file)
  # find content height: last non-white-ish row is hard; just chunk the whole thing and drop blank tail
  $chunk = 1100; $i = 0
  for ($y = 0; $y -lt $img.Height; $y += $chunk) {
    $h = [Math]::Min($chunk, $img.Height - $y)
    $bmp = New-Object System.Drawing.Bitmap $img.Width, $h
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.DrawImage($img, (New-Object System.Drawing.Rectangle 0,0,$img.Width,$h), (New-Object System.Drawing.Rectangle 0,$y,$img.Width,$h), [System.Drawing.GraphicsUnit]::Pixel)
    $bmp.Save("$out\$p-$Width-$i.png"); $g.Dispose(); $bmp.Dispose(); $i++
  }
  $img.Dispose()
}
Get-ChildItem $out -Filter "*-0.png" | Select Name


