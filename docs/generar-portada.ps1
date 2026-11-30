# Genera la portada de itch.io (630x500) con el arte del juego (sin acentos: PowerShell 5.1). Uso: powershell -File docs/generar-portada.ps1
Add-Type -AssemblyName System.Drawing
$W = 630; $H = 500
$bmp = New-Object System.Drawing.Bitmap $W, $H
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = 'AntiAlias'
$g.TextRenderingHint = 'AntiAliasGridFit'
function C($hex, $a = 255) { $c = [System.Drawing.ColorTranslator]::FromHtml($hex); [System.Drawing.Color]::FromArgb($a, $c.R, $c.G, $c.B) }

# Fondo nocturno con degradado y estrellas
$bg = New-Object System.Drawing.Drawing2D.LinearGradientBrush (New-Object System.Drawing.Point 0, 0), (New-Object System.Drawing.Point 0, $H), (C '#0d0b2b'), (C '#3b0f4a')
$g.FillRectangle($bg, 0, 0, $W, $H)
$rnd = New-Object System.Random 7
for ($i = 0; $i -lt 90; $i++) {
  $s = $rnd.Next(1, 4)
  $g.FillEllipse((New-Object System.Drawing.SolidBrush (C '#ffffff' $rnd.Next(60, 220))), $rnd.Next(0, $W), $rnd.Next(0, 330), $s, $s)
}
# Montanas
$pts = @((New-Object System.Drawing.Point 0, 400))
for ($i = 0; $i -le 10; $i++) { $pts += New-Object System.Drawing.Point ($i * 63), $(if ($i % 2) { 300 } else { 350 }) }
$pts += New-Object System.Drawing.Point $W, 400
$g.FillPolygon((New-Object System.Drawing.SolidBrush (C '#2a1f6b')), [System.Drawing.Point[]]$pts)

# Suelo neon
$g.FillRectangle((New-Object System.Drawing.SolidBrush (C '#0a0a1e')), 0, 400, $W, 100)
$g.FillRectangle((New-Object System.Drawing.SolidBrush (C '#f472b6')), 0, 400, $W, 4)
$grid = New-Object System.Drawing.Pen (C '#f472b6' 60), 1
for ($x = 0; $x -le $W; $x += 40) { $g.DrawLine($grid, $x, 404, $x, $H) }
$g.DrawLine($grid, 0, 444, $W, 444)

# Pinchos
$spikeFill = New-Object System.Drawing.SolidBrush (C '#1a1a35')
$spikePen = New-Object System.Drawing.Pen (C '#ff4d6d'), 3
foreach ($x in @(330, 370, 520)) {
  $tri = [System.Drawing.Point[]]@((New-Object System.Drawing.Point ($x + 4), 400), (New-Object System.Drawing.Point ($x + 20), 362), (New-Object System.Drawing.Point ($x + 36), 400))
  $g.FillPolygon($spikeFill, $tri); $g.DrawPolygon($spikePen, $tri)
}

# Lumi en pleno salto (pixel art 16x16 del juego, escala 9)
$P = New-Object System.Collections.Hashtable ([System.StringComparer]::Ordinal)
foreach ($pair in @('H#f472b6', 'h#be185d', 'S#ffd7b5', 'E#1e1b4b', 'W#ffffff', 'R#fb7185', 'D#22d3ee', 'd#0e7490', 'C#7c3aed', 'B#facc15')) { $P[$pair.Substring(0, 1)] = $pair.Substring(1) }
$rows = @(
  '....HHHHHHH.....', '..HHHHHHHHHHH...', '.HHHHHHHHHHHHH..', '.HHHHSSSSSSSHH..', 'hHHHSSSSSSSSSH..',
  'hHHHSSWESSWESH..', 'hHHHSSWESSWES...', 'hhHHSRSSSSSRS...', '.hh..SSSSSSS....',
  'hhCCDDDDDDDSS...', 'hCCCDDDDDD......', '.CCDDDDDDDD.....', '...DDDDDDDDD....', '...BB.....BB....', '..BB.......BB...')
$scale = 9; $ox = 150; $oy = 225
$g.SmoothingMode = 'None'
# estela
for ($i = 0; $i -lt 6; $i++) { $g.FillEllipse((New-Object System.Drawing.SolidBrush (C '#f9a8d4' (150 - $i * 22))), ($ox - 20 - $i * 22), ($oy + 70 + $i * 6), (16 - $i * 2), (16 - $i * 2)) }
for ($y = 0; $y -lt $rows.Count; $y++) {
  for ($x = 0; $x -lt 16; $x++) {
    $ch = [string]$rows[$y][$x]
    if ($P.ContainsKey($ch)) {
      $g.FillRectangle((New-Object System.Drawing.SolidBrush (C $P[$ch])), ($ox + $x * $scale), ($oy + $y * $scale), $scale, $scale)
    }
  }
}
$g.SmoothingMode = 'AntiAlias'
# Onda de alma
$g.FillEllipse((New-Object System.Drawing.SolidBrush (C '#a5f3fc' 70)), 330, 240, 40, 110)
$g.FillEllipse((New-Object System.Drawing.SolidBrush (C '#22d3ee')), 342, 250, 22, 90)

# Titulo
$font = New-Object System.Drawing.Font 'Segoe UI Black', 64, ([System.Drawing.FontStyle]::Bold), ([System.Drawing.GraphicsUnit]::Pixel)
$path = New-Object System.Drawing.Drawing2D.GraphicsPath
$fmt = New-Object System.Drawing.StringFormat; $fmt.Alignment = 'Center'
$path.AddString('BRISAMISA', $font.FontFamily, [int]$font.Style, 72, (New-Object System.Drawing.RectangleF 0, 40, $W, 100), $fmt)
$g.DrawPath((New-Object System.Drawing.Pen (C '#f472b6'), 10), $path)
$g.FillPath((New-Object System.Drawing.SolidBrush (C '#ffffff')), $path)
$sub = New-Object System.Drawing.Font 'Segoe UI', 20, ([System.Drawing.FontStyle]::Bold), ([System.Drawing.GraphicsUnit]::Pixel)
$g.DrawString(('Corre al ritmo. Devuelve la canci' + [char]0xF3 + 'n.'), $sub, (New-Object System.Drawing.SolidBrush (C '#a5f3fc')), (New-Object System.Drawing.RectangleF 0, 135, $W, 40), $fmt)

$out = Join-Path $PSScriptRoot 'img\portada-itch.png'
$bmp.Save($out, [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()
Write-Output "Portada guardada en $out"
