@echo off
setlocal EnableExtensions EnableDelayedExpansion
cd /d "%~dp0"

set "TARGET=%~1"
if "%TARGET%"=="" set "TARGET=all"

if /i "%TARGET%"=="exe" goto :only_exe
if /i "%TARGET%"=="installer" goto :only_exe
if /i "%TARGET%"=="portable" goto :only_portable
if /i "%TARGET%"=="apk" goto :only_apk
if /i "%TARGET%"=="all" goto :build_all
if /i "%TARGET%"=="help" goto :usage
if /i "%TARGET%"=="--help" goto :usage
if /i "%TARGET%"=="/?" goto :usage

echo Unknown target: %TARGET%
goto :usage

:usage
echo.
echo Ultra Formatter build script
echo.
echo   build.bat            Build the Windows installer and, if the Android
echo                        toolchain is installed, the APK.
echo   build.bat exe        Build the Windows installer only.
echo   build.bat installer  Same as build.bat exe.
echo   build.bat portable   Build an unpacked portable copy (no installer).
echo   build.bat apk        Build the Android APK only.
echo   build.bat help       Show this message.
echo.
echo The installer needs Inno Setup 6 (https://jrsoftware.org/isdl.php).
echo Output goes to dist\.
echo.
exit /b 0

:build_all
call :build_exe
if errorlevel 1 exit /b 1
call :build_apk
if errorlevel 1 exit /b 1
goto :done

:only_exe
call :build_exe
if errorlevel 1 exit /b 1
goto :done

:only_portable
call :build_portable
if errorlevel 1 exit /b 1
goto :done

:only_apk
call :build_apk
if errorlevel 1 exit /b 1
if /i "%APK_STATUS%"=="skipped" (
    echo.
    echo APK was not built because the Android toolchain is incomplete.
    exit /b 1
)
goto :done

:done
echo.
echo Build finished. Files are in:
echo   %CD%\dist
echo.
exit /b 0

rem ------------------------------------------------------------------ helpers

:publish_app
rem %~1 is the output folder for the self-contained single-file app.
if exist "%~1" rmdir /s /q "%~1"
dotnet publish "UltraFormatter.csproj" ^
    -c Release ^
    -r win-x64 ^
    --self-contained true ^
    -p:PublishSingleFile=true ^
    -p:IncludeNativeLibrariesForSelfExtract=true ^
    -p:EnableCompressionInSingleFile=true ^
    -p:DebugType=None ^
    -o "%~1"
if errorlevel 1 (
    echo [EXE] dotnet publish failed.
    exit /b 1
)

if not exist "%~1\UltraFormatter.exe" (
    echo [EXE] Publish finished but UltraFormatter.exe was not produced.
    exit /b 1
)
if not exist "%~1\Assets\index.html" (
    echo [EXE] Publish finished but the Assets folder is missing.
    exit /b 1
)
exit /b 0

:find_iscc
set "ISCC="
if defined INNO_SETUP if exist "%INNO_SETUP%\ISCC.exe" set "ISCC=%INNO_SETUP%\ISCC.exe"
if not defined ISCC for /f "delims=" %%I in ('where iscc 2^>nul') do if not defined ISCC set "ISCC=%%I"
if not defined ISCC if exist "%LOCALAPPDATA%\Programs\Inno Setup 6\ISCC.exe" set "ISCC=%LOCALAPPDATA%\Programs\Inno Setup 6\ISCC.exe"
if not defined ISCC if exist "%ProgramFiles(x86)%\Inno Setup 6\ISCC.exe" set "ISCC=%ProgramFiles(x86)%\Inno Setup 6\ISCC.exe"
if not defined ISCC if exist "%ProgramFiles%\Inno Setup 6\ISCC.exe" set "ISCC=%ProgramFiles%\Inno Setup 6\ISCC.exe"
exit /b 0

rem ------------------------------------------------------------------ installer

:build_exe
echo.
echo === Building Windows installer ===
where dotnet >nul 2>&1
if errorlevel 1 (
    echo [EXE] The .NET SDK was not found on PATH.
    echo       Install .NET 10 SDK from https://dotnet.microsoft.com/download
    exit /b 1
)

call :find_iscc
if not defined ISCC (
    echo [EXE] Inno Setup 6 was not found.
    echo       Install it with:
    echo         winget install --id JRSoftware.InnoSetup -e
    echo       or download it from https://jrsoftware.org/isdl.php
    echo       Then run this script again.
    exit /b 1
)

if not exist "dist" mkdir "dist"
call :publish_app "build\payload"
if errorlevel 1 exit /b 1

echo [EXE] Compiling installer with Inno Setup...
"%ISCC%" "/DPayloadDir=%CD%\build\payload" "installer\UltraFormatter.iss"
if errorlevel 1 (
    echo [EXE] Inno Setup failed.
    exit /b 1
)

if not exist "dist\UltraFormatter-Setup.exe" (
    echo [EXE] Setup finished but dist\UltraFormatter-Setup.exe was not produced.
    exit /b 1
)
echo [EXE] dist\UltraFormatter-Setup.exe
exit /b 0

rem ------------------------------------------------------------------ portable

:build_portable
echo.
echo === Building portable copy ===
where dotnet >nul 2>&1
if errorlevel 1 (
    echo [EXE] The .NET SDK was not found on PATH.
    echo       Install .NET 10 SDK from https://dotnet.microsoft.com/download
    exit /b 1
)

if not exist "dist" mkdir "dist"
call :publish_app "dist\portable"
if errorlevel 1 exit /b 1

copy /y "README.md" "dist\portable\README.md" >nul
echo [EXE] dist\portable\UltraFormatter.exe
echo       Keep the Assets folder next to the executable.
exit /b 0

rem ------------------------------------------------------------------ APK

:build_apk
echo.
echo === Building Android APK ===
set "APK_STATUS=skipped"
if not exist "dist" mkdir "dist"

if not exist "mobile\android\app\build.gradle" (
    echo [APK] The mobile project is missing: mobile\android
    exit /b 1
)

set "SDK=%ANDROID_HOME%"
if "%SDK%"=="" set "SDK=%ANDROID_SDK_ROOT%"
if "%SDK%"=="" if exist "%LOCALAPPDATA%\Android\Sdk" set "SDK=%LOCALAPPDATA%\Android\Sdk"
if "%SDK%"=="" (
    echo [APK] Android SDK not found.
    echo       Set ANDROID_HOME or ANDROID_SDK_ROOT, then run this script again.
    echo       Android Studio installs the SDK by default in:
    echo       %%LOCALAPPDATA%%\Android\Sdk
    exit /b 0
)
if not exist "%SDK%" (
    echo [APK] ANDROID_HOME points to a folder that does not exist:
    echo       %SDK%
    exit /b 0
)

set "GRADLE="
for /f "delims=" %%G in ('where gradle 2^>nul') do if not defined GRADLE set "GRADLE=%%G"
if not defined GRADLE if exist "mobile\android\gradlew.bat" set "GRADLE=%CD%\mobile\android\gradlew.bat"
if not defined GRADLE (
    rem Android Studio keeps downloaded distributions here even when Gradle is
    rem not on PATH. Prefer a Gradle 8 distribution for AGP 8.7.
    for /d %%D in ("%USERPROFILE%\.gradle\wrapper\dists\gradle-8.*") do (
        for /f "delims=" %%G in ('dir /b /s "%%~fD\gradle.bat" 2^>nul') do if not defined GRADLE set "GRADLE=%%G"
    )
    if not defined GRADLE (
        for /d %%D in ("%USERPROFILE%\.gradle\wrapper\dists\gradle-*") do (
            for /f "delims=" %%G in ('dir /b /s "%%~fD\gradle.bat" 2^>nul') do if not defined GRADLE set "GRADLE=%%G"
        )
    )
)
if not defined GRADLE (
    echo [APK] Gradle was not found.
    echo       Install Gradle 8.9+ or open mobile\android in Android Studio once
    echo       to generate the Gradle wrapper.
    exit /b 0
)

where java >nul 2>&1
if errorlevel 1 (
    echo [APK] Java was not found on PATH. A JDK 17 or newer is required.
    exit /b 0
)

echo [APK] Copying the web app into the Android assets folder...
if exist "mobile\android\app\src\main\assets\www" rmdir /s /q "mobile\android\app\src\main\assets\www"
mkdir "mobile\android\app\src\main\assets\www" 2>nul
robocopy "Assets" "mobile\android\app\src\main\assets\www" /E /NFL /NDL /NJH /NJS /NP >nul
if errorlevel 8 (
    echo [APK] Could not copy Assets into the Android project.
    exit /b 1
)

set "ANDROID_HOME=%SDK%"
set "ANDROID_SDK_ROOT=%SDK%"

echo [APK] Running Gradle assembleDebug...
call "%GRADLE%" -p "mobile\android" assembleDebug --no-daemon
if errorlevel 1 (
    echo [APK] Gradle failed. Check the Android SDK platform/build-tools versions.
    exit /b 1
)

set "APK=mobile\android\app\build\outputs\apk\debug\app-debug.apk"
if not exist "%APK%" (
    echo [APK] Gradle finished but app-debug.apk was not found.
    exit /b 1
)

copy /y "%APK%" "dist\UltraFormatter.apk" >nul
if errorlevel 1 (
    echo [APK] Could not copy the APK into dist\.
    exit /b 1
)

set "APK_STATUS=built"
echo [APK] dist\UltraFormatter.apk
exit /b 0
