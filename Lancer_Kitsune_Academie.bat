@echo off
chcp 65001 >nul
title Kitsune Academie - Serveur

echo ===================================================
echo   KITSUNE ACADEMIE - Demarrage du serveur local
echo ===================================================
echo.

cd /d "%~dp0"
if errorlevel 1 (
    echo [ERREUR] Impossible d'acceder au dossier de l'application.
    pause
    exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
    echo [ERREUR] Node.js / npm n'est pas detecte dans le PATH.
    echo Verifiez que Node.js est bien installe sur cet ordinateur.
    pause
    exit /b 1
)

echo Demarrage de Kitsune Academie en cours (PC + Tablette sur reseau local)...
echo Le navigateur va s'ouvrir automatiquement.
echo.
echo (Laissez cette fenetre ouverte pendant l'utilisation.
echo  Pour arreter le serveur, fermez cette fenetre.)
echo.

call npm run dev -- --host 0.0.0.0 --port 5173 --open

echo.
echo Le serveur s'est arrete.
pause
