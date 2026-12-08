# Open a deck in PowerPoint (COM), report per slide: transition (Morph?), text boxes whose text is taller or wider than the
# box (overflow), morph-named shapes; export each slide as PNG for a pixel check. Usage: powershell -File check_pptx.ps1 deck.pptx outdir
param([string]$deck, [string]$outdir)
$ErrorActionPreference = "Stop"
New-Item -ItemType Directory -Force -Path $outdir | Out-Null
$app = New-Object -ComObject PowerPoint.Application
$pres = $app.Presentations.Open($deck, $true, $false, $false)   # read-only, no window
try {
  "slides: " + $pres.Slides.Count + "  size: " + $pres.PageSetup.SlideWidth + " x " + $pres.PageSetup.SlideHeight
  foreach ($s in $pres.Slides) {
    $eff = $s.SlideShowTransition.EntryEffect
    $named = @(); $over = @()
    foreach ($sh in $s.Shapes) {
      if ($sh.Name -like "!!*") { $named += $sh.Name }
      if ($sh.HasTextFrame -and $sh.TextFrame.HasText) {
        $tr = $sh.TextFrame.TextRange
        $bh = $tr.BoundHeight; $bw = $tr.BoundWidth
        if ($sh.Name -ne "!!num" -and (($bh -gt $sh.Height + 6) -or ($bw -gt $sh.Width + 6))) {
          $t = $tr.Text; if ($t.Length -gt 30) { $t = $t.Substring(0, 30) }
          $over += ("'" + $t + "' text " + [math]::Round($bw) + "x" + [math]::Round($bh) + " box " + [math]::Round($sh.Width) + "x" + [math]::Round($sh.Height))
        }
        if ($sh.Top + $bh -gt $pres.PageSetup.SlideHeight - 11 -and $sh.Name -ne "!!num") { $over += ("'" + $tr.Text.Substring(0, [math]::Min(20, $tr.Text.Length)) + "' within 4 mm of the bottom") }
      }
    }
    $line = "{0:D2} effect {1} | named: {2}" -f $s.SlideIndex, $eff, ($named -join " ")
    if ($over.Count) { $line += " | OVERFLOW: " + ($over -join "; ") }
    $line
    $s.Export((Join-Path $outdir ("s{0:D2}.png" -f $s.SlideIndex)), "PNG", 1280, 720)
  }
} finally { $pres.Close(); $app.Quit() }
