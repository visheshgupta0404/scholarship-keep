Add-Type -AssemblyName System.Speech
$demoRoot = Join-Path (Get-Location) 'demo-assets'
New-Item -ItemType Directory -Force -Path $demoRoot | Out-Null
$segments = Get-Content -LiteralPath 'scripts/demo-narration.json' -Raw | ConvertFrom-Json
$speaker = New-Object System.Speech.Synthesis.SpeechSynthesizer
$speaker.SelectVoice('Microsoft David Desktop')
$speaker.Rate = 1
try {
  for ($segmentIndex = 0; $segmentIndex -lt $segments.Count; $segmentIndex++) {
    $speaker.SetOutputToWaveFile((Join-Path $demoRoot "$segmentIndex.wav"))
    $speaker.Speak($segments[$segmentIndex])
    $speaker.SetOutputToNull()
  }
} finally { $speaker.Dispose() }
Write-Output 'Generated eight stock synthetic-voice narration segments.'
