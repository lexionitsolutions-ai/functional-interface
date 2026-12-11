param([string]$VoiceName = 'Microsoft Zira Desktop')
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$voiceDirectory = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../assets/voice'))
$voiceTemporaryDirectory = Join-Path ([IO.Path]::GetTempPath()) ('zenith-voice-' + [Guid]::NewGuid())
[IO.Directory]::CreateDirectory($voiceTemporaryDirectory) | Out-Null
$phrases = Get-Content -LiteralPath (Join-Path $voiceDirectory 'phrases.json') -Raw | ConvertFrom-Json
$speaker = New-Object System.Speech.Synthesis.SpeechSynthesizer
$speaker.SelectVoice($VoiceName)
$speaker.Rate = 0
try {
  foreach ($phrase in $phrases) {
    $speaker.SetOutputToWaveFile((Join-Path $voiceTemporaryDirectory ($phrase.id + '.wav')))
    $speaker.Speak($phrase.text)
    $speaker.SetOutputToNull()
  }
} finally { $speaker.Dispose() }
python (Join-Path $PSScriptRoot 'encode-voice.py') $voiceTemporaryDirectory $voiceDirectory
if ($LASTEXITCODE -ne 0) { throw 'Voice encoding failed' }
Write-Output ('Generated voice clips in ' + $voiceDirectory)
