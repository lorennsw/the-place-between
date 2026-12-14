@echo off
chcp 65001 >nul
title THE PLACE BETWEEN
cd /d "%~dp0juego"
set PORT=8123
echo.
echo  THE PLACE BETWEEN - iniciando servidor local en http://localhost:%PORT%
echo  (deja esta ventana abierta mientras juegas; ciérrala para salir)
echo.
where py >nul 2>nul && (start "" http://localhost:%PORT% & py -m http.server %PORT% & goto :fin)
where python >nul 2>nul && (start "" http://localhost:%PORT% & python -m http.server %PORT% & goto :fin)
where node >nul 2>nul && (start "" http://localhost:%PORT% & npx --yes http-server -p %PORT% -c-1 & goto :fin)
echo  No se encontro Python ni Node.js. Instala uno de los dos (python.org o nodejs.org) y vuelve a ejecutar este archivo.
pause
:fin
