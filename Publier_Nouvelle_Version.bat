@echo off
chcp 65001 >nul
title Publication d'une nouvelle version — Kitsune Académie
echo ============================================================
echo   Publication d'une nouvelle version sur GitHub Releases
echo ============================================================
echo.
set /p NOTES="Notes de version (optionnel, Entrée pour passer) : "
powershell -ExecutionPolicy Bypass -File "%~dp0installer\build-installer.ps1" -BumpPatch -PublishGitHub -ReleaseNotes "%NOTES%"
echo.
pause
