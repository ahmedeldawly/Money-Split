@echo off
set "JAVA_HOME=C:\Program Files\Microsoft\jdk-17.0.20.101-hotspot"
set "PATH=%JAVA_HOME%\bin;%PATH%"
cd /d "%~dp0android"
gradlew.bat assembleDebug --no-daemon --console=plain > "%~dp0android-build-final.log" 2>&1
if errorlevel 1 exit /b 1
copy /y "app\build\outputs\apk\debug\app-debug.apk" "%~dp0MoneySplit.apk"
