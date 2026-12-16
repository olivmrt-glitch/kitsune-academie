param(
    [string]$Version = "",
    [switch]$BumpPatch,
    [switch]$BumpMinor,
    [string]$GitHubRepo = "",
    [switch]$PublishGitHub,
    [string]$ReleaseNotes = ""
)

$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$installerDir = $PSScriptRoot
$releaseDir = Join-Path $projectRoot "release"
$stagingDir = Join-Path $installerDir "_staging"
$payloadZip = Join-Path $installerDir "KitsunePayload.zip"
$pkgJsonPath = Join-Path $projectRoot "package.json"
$csc = "C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"

# 0. Lecture et mise a jour du numero de version et du depot GitHub dans package.json
$pkgRaw = Get-Content -Raw -Encoding UTF8 $pkgJsonPath
$pkgObj = $pkgRaw | ConvertFrom-Json

$currentVer = [string]$pkgObj.version
if ([string]::IsNullOrWhiteSpace($currentVer)) { $currentVer = "1.1.0" }

if (-not [string]::IsNullOrWhiteSpace($Version)) {
    $appVersion = $Version.Trim().TrimStart('v', 'V')
} elseif ($BumpMinor) {
    $parts = $currentVer.Split('.')
    $maj = [int]$parts[0]
    $min = [int]$parts[1] + 1
    $appVersion = "$maj.$min.0"
} elseif ($BumpPatch) {
    $parts = $currentVer.Split('.')
    $maj = [int]$parts[0]
    $min = [int]$parts[1]
    $pat = if ($parts.Length -ge 3) { [int]$parts[2] + 1 } else { 1 }
    $appVersion = "$maj.$min.$pat"
} else {
    $appVersion = $currentVer
}

$resolvedRepo = $GitHubRepo
if ([string]::IsNullOrWhiteSpace($resolvedRepo) -and $pkgObj.PSObject.Properties.Name -contains "githubRepo") {
    $resolvedRepo = [string]$pkgObj.githubRepo
}
if ($null -eq $resolvedRepo) { $resolvedRepo = "" }

# Synchroniser package.json si modifie
$pkgObj.version = $appVersion
if (-not [string]::IsNullOrWhiteSpace($resolvedRepo)) {
    if ($pkgObj.PSObject.Properties.Name -contains "githubRepo") {
        $pkgObj.githubRepo = $resolvedRepo
    } else {
        $pkgObj | Add-Member -NotePropertyName "githubRepo" -NotePropertyValue $resolvedRepo
    }
}
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($pkgJsonPath, ($pkgObj | ConvertTo-Json -Depth 10) + "`n", $utf8NoBom)

# Synchroniser src/version.ts
$versionTsPath = Join-Path $projectRoot "src\version.ts"
$versionTsContent = "// Fichier synchronisé automatiquement par installer/build-installer.ps1`nexport const APP_VERSION = '$appVersion';`n"
[System.IO.File]::WriteAllText($versionTsPath, $versionTsContent, $utf8NoBom)

# Synchroniser installer/VersionInfo.cs
$verParts = $appVersion.Split('.')
$asmVer = "$($verParts[0]).$($verParts[1]).$(if ($verParts.Length -ge 3) { $verParts[2] } else { '0' }).0"
$versionInfoCsPath = Join-Path $installerDir "VersionInfo.cs"
$versionInfoCsContent = @"
using System.Reflection;

[assembly: AssemblyVersion("$asmVer")]
[assembly: AssemblyFileVersion("$asmVer")]

internal static class KitsuneBuildInfo
{
    public const string Version = "$appVersion";
    public const string GitHubRepo = "$resolvedRepo";
}
"@
[System.IO.File]::WriteAllText($versionInfoCsPath, $versionInfoCsContent, $utf8NoBom)

Write-Host "=== Configuration : Kitsune Academie v$appVersion (GitHubRepo: '$resolvedRepo') ===" -ForegroundColor Magenta

Write-Host "=== 1. Build de production Kitsune Academie (Vite) ===" -ForegroundColor Cyan
Push-Location $projectRoot
try {
    & npm.cmd run build
    if ($LASTEXITCODE -ne 0) { throw "Echec du build Vite" }
} finally {
    Pop-Location
}

Write-Host "=== 2. Generation de l'icone kitsune.ico ===" -ForegroundColor Cyan
$iconExe = Join-Path $installerDir "GenerateIcon.exe"
$iconFile = Join-Path $installerDir "kitsune.ico"
& $csc /nologo /r:System.Drawing.dll /out:$iconExe (Join-Path $installerDir "GenerateIcon.cs")
& $iconExe $iconFile
Remove-Item $iconExe -Force

Write-Host "=== 3. Compilation du serveur-lanceur KitsuneAcademie.exe (v$appVersion) et du desinstalleur ===" -ForegroundColor Cyan
if (Test-Path $stagingDir) { Remove-Item $stagingDir -Recurse -Force }
New-Item -ItemType Directory -Path (Join-Path $stagingDir "www") -Force | Out-Null

$launcherExe = Join-Path $stagingDir "KitsuneAcademie.exe"
$uninstallExe = Join-Path $stagingDir "Uninstall_Kitsune_Academie.exe"

& $csc /nologo /target:winexe /win32icon:$iconFile /r:System.dll,System.Drawing.dll,System.Windows.Forms.dll /out:$launcherExe (Join-Path $installerDir "KitsuneLauncher.cs") $versionInfoCsPath
if ($LASTEXITCODE -ne 0) { throw "Echec compilation KitsuneLauncher" }

& $csc /nologo /target:winexe /win32icon:$iconFile /r:System.dll,System.Windows.Forms.dll /out:$uninstallExe (Join-Path $installerDir "KitsuneUninstaller.cs")
if ($LASTEXITCODE -ne 0) { throw "Echec compilation KitsuneUninstaller" }

Copy-Item $iconFile (Join-Path $stagingDir "kitsune.ico") -Force
Copy-Item (Join-Path $projectRoot "dist\*") (Join-Path $stagingDir "www") -Recurse -Force

Write-Host "=== 4. Creation de l'archive embarquee KitsunePayload.zip ===" -ForegroundColor Cyan
if (Test-Path $payloadZip) { Remove-Item $payloadZip -Force }
Add-Type -AssemblyName System.IO.Compression.FileSystem
[System.IO.Compression.ZipFile]::CreateFromDirectory($stagingDir, $payloadZip)

Write-Host "=== 5. Compilation de l'installateur versionne Setup_Kitsune_Academie_v$appVersion.exe ===" -ForegroundColor Cyan
New-Item -ItemType Directory -Path $releaseDir -Force | Out-Null
$versionedSetupOut = Join-Path $releaseDir "Setup_Kitsune_Academie_v$appVersion.exe"
$genericSetupOut = Join-Path $releaseDir "Setup_Kitsune_Academie.exe"

& $csc /nologo /target:winexe /win32icon:$iconFile /r:System.dll,System.Drawing.dll,System.Windows.Forms.dll,System.IO.Compression.dll /resource:"$payloadZip,KitsunePayload.zip" /out:$versionedSetupOut (Join-Path $installerDir "KitsuneSetup.cs") $versionInfoCsPath
if ($LASTEXITCODE -ne 0) { throw "Echec compilation Setup_Kitsune_Academie_v$appVersion.exe" }

Copy-Item $versionedSetupOut $genericSetupOut -Force

# Ecrire release/version.json
$notesText = if ([string]::IsNullOrWhiteSpace($ReleaseNotes)) { "Mise à jour Kitsune Académie v$appVersion" } else { $ReleaseNotes }
$versionManifest = [ordered]@{
    version    = $appVersion
    fileName   = "Setup_Kitsune_Academie_v$appVersion.exe"
    githubRepo = $resolvedRepo
    releasedAt = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ssK")
    notes      = $notesText
}
[System.IO.File]::WriteAllText((Join-Path $releaseDir "version.json"), ($versionManifest | ConvertTo-Json) + "`n", $utf8NoBom)

# Nettoyage des fichiers temporaires de staging
Remove-Item $stagingDir -Recurse -Force
Remove-Item $payloadZip -Force
if (Test-Path (Join-Path $installerDir "KitsuneAcademie.exe")) {
    Remove-Item (Join-Path $installerDir "KitsuneAcademie.exe") -Force
}

$sizeKB = [Math]::Round((Get-Item $versionedSetupOut).Length / 1KB, 1)
Write-Host ""
Write-Host "SUCCES ! Installateur genere : $versionedSetupOut ($sizeKB Ko)" -ForegroundColor Green

if ($PublishGitHub) {
    if ([string]::IsNullOrWhiteSpace($resolvedRepo)) {
        throw "Impossible de publier sur GitHub : aucun githubRepo ('owner/repo') n'est configure."
    }
    $gitCmd = "git"
    if (Test-Path "C:\Program Files\Git\cmd\git.exe") {
        $gitCmd = "C:\Program Files\Git\cmd\git.exe"
    }
    if (Test-Path (Join-Path $projectRoot ".git")) {
        Push-Location $projectRoot
        try {
            & $gitCmd add -A
            & $gitCmd diff --cached --quiet
            if ($LASTEXITCODE -ne 0) {
                & $gitCmd commit -m "Release v$appVersion"
            }
            & $gitCmd push origin HEAD
        } finally {
            Pop-Location
        }
    }

    $ghCmd = "gh"
    if (Test-Path "C:\Program Files\GitHub CLI\gh.exe") {
        $ghCmd = "C:\Program Files\GitHub CLI\gh.exe"
    }
    Write-Host "=== 6. Publication de la Release v$appVersion sur GitHub ($resolvedRepo) ===" -ForegroundColor Cyan
    & $ghCmd release create "v$appVersion" $versionedSetupOut --repo $resolvedRepo --title "Kitsune Académie v$appVersion" --notes $notesText --latest
    if ($LASTEXITCODE -ne 0) { throw "Echec publication GitHub Release v$appVersion" }
    Write-Host "RELEASE PUBLIEE SUR GITHUB : https://github.com/$resolvedRepo/releases/tag/v$appVersion" -ForegroundColor Green
}
