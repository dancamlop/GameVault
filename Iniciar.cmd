@echo off
cd /d "%~dp0"
echo GameVault - Deja abierta la consola. Si no carga, actualiza el navegador.
start "" http://127.0.0.1:3211
node servidor.js
pause
