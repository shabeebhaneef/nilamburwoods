# Prepares listing photos for the website.
# For every .jpg/.jpeg/.png in -InDir: resizes to at most 1200px on the longest side,
# removes all metadata (camera, GPS location), adds a centred "nilamburwoods.com"
# watermark, and saves it as -OutDir\<name>.jpg.
#
# Usage (PowerShell):
#   powershell -ExecutionPolicy Bypass -File tools\listing-photos.ps1 -InDir C:\dev\misc\new -OutDir images\listings
# Rename the output files to short descriptive names (e.g. sofa-3-seater-cane-sides.jpg),
# then add an entry for each to data/showroom-listings.json and run: node generate.js
# Only use photos you took yourself: no customers' homes, no people, no other shops' posts.
param(
  [Parameter(Mandatory = $true)][string]$InDir,
  [Parameter(Mandatory = $true)][string]$OutDir,
  [int]$MaxSide = 1200
)
Add-Type -AssemblyName System.Drawing
New-Item -ItemType Directory -Force $OutDir | Out-Null
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$ep = New-Object System.Drawing.Imaging.EncoderParameters 1
$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 82L

Get-ChildItem $InDir -File | Where-Object { $_.Extension -match '^\.(jpe?g|png)$' } | ForEach-Object {
  $img = [System.Drawing.Image]::FromFile($_.FullName)
  $scale = [Math]::Min([double]1.0, [double]$MaxSide / [Math]::Max($img.Width, $img.Height))
  $w = [int]($img.Width * $scale); $h = [int]($img.Height * $scale)
  # Drawing onto a new bitmap drops all metadata
  $bmp = New-Object System.Drawing.Bitmap $w, $h
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.DrawImage($img, 0, 0, $w, $h)

  # Watermark: centred, white at about 40% with a faint shadow
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $px = [Math]::Max(18, [int]($w * 0.055))
  $font = New-Object System.Drawing.Font 'Segoe UI Semibold', $px, ([System.Drawing.FontStyle]::Regular), ([System.Drawing.GraphicsUnit]::Pixel)
  $text = 'nilamburwoods.com'
  $size = $g.MeasureString($text, $font)
  $x = ($w - $size.Width) / 2; $y = ($h - $size.Height) / 2
  $shadow = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(45, 0, 0, 0))
  $white = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(105, 255, 255, 255))
  $g.DrawString($text, $font, $shadow, $x + 1, $y + 1)
  $g.DrawString($text, $font, $white, $x, $y)

  $name = ($_.BaseName.ToLower() -replace '[^a-z0-9]+', '-').Trim('-')
  $out = Join-Path $OutDir "$name.jpg"
  $bmp.Save($out, $codec, $ep)
  $font.Dispose(); $shadow.Dispose(); $white.Dispose(); $g.Dispose(); $bmp.Dispose(); $img.Dispose()
  "{0}  {1}x{2}" -f $out, $w, $h
}
