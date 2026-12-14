@echo off
cd /d "%~dp0"
if exist "%USERPROFILE%\AppData\Local\Python\pythoncore-3.15-64\python.exe" (
  "%USERPROFILE%\AppData\Local\Python\pythoncore-3.15-64\python.exe" studio.py
) else (
  py -3 studio.py
)
if errorlevel 1 pause
