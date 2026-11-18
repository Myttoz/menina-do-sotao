@echo off
setlocal EnableDelayedExpansion

REM =============================================================
REM  Script de atualizacao do projeto "A Menina do Sotao"
REM  (versao para Windows 11)
REM
REM  Como usar:
REM   1. Salve este arquivo em:  %USERPROFILE%\Documents\Pessoal\menina-do-sotao\tools\
REM   2. Ajuste as duas pastas abaixo se for o caso.
REM   3. Clique duas vezes no arquivo (ou rode no PowerShell/CMD).
REM =============================================================

set "PROJETO=%USERPROFILE%\Documents\Pessoal\menina-do-sotao"
set "PUBLICO=%USERPROFILE%\Documents\Pessoal\menina-do-sotao-site"

echo.
echo === 1/3: salvando no projeto privado ===
cd /d "%PROJETO%" || (echo ERRO: pasta do projeto nao encontrada & pause & exit /b 1)
git add -A
git commit -m "Atualizacao %DATE%" 2>nul
git push origin main
if errorlevel 1 (
    echo.
    echo ERRO ao enviar. Verifique sua conexao e suas credenciais do GitHub.
    pause
    exit /b 1
)

echo.
echo === 2/3: regerando o site publico (jogos 1 e 2) ===
python tools\gerar-site-publico.py --jogos 1,2 --saida "%PUBLICO%"
if errorlevel 1 (
    echo.
    echo ERRO ao gerar o site publico.
    pause
    exit /b 1
)

echo.
echo === 3/3: enviando o site publico ===
cd /d "%PUBLICO%" || (echo ERRO: pasta do site publico nao encontrada & pause & exit /b 1)
git add .
git commit -m "Atualiza o site publico" 2>nul
git push origin main
if errorlevel 1 (
    echo.
    echo AVISO: o site publico nao foi enviado (talvez nao houvesse nada novo).
)

echo.
echo === Concluido ===
echo   Backup privado:  sincronizado
echo   Site publico:    https://myttoz.github.io/menina-do-sotao-site/
echo.
pause
