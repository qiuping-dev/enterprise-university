@echo off
chcp 65001 >nul
setlocal EnableDelayedExpansion
echo ============================================
echo Spring Boot 应用启动脚本
echo ============================================
echo.

set PORT=59999
set PROJECT_DIR=%~dp0
set ENV_FILE=%PROJECT_DIR%.env.local

echo 正在检查端口 %PORT% 的使用情况...

REM 查找占用端口的进程
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :%PORT% ^| findstr LISTENING') do (
    echo 发现占用端口 %PORT% 的进程: %%a
    echo 正在停止进程...
    taskkill /F /PID %%a >nul 2>&1
    if errorlevel 1 (
        echo 无法停止进程 %%a
    ) else (
        echo 进程 %%a 已停止
    )
)

timeout /t 2 /nobreak >nul
echo.
echo 正在启动 Spring Boot 应用（开发环境）...
echo.

if exist "%ENV_FILE%" (
    echo 加载本地环境变量: %ENV_FILE%
    for /f "usebackq tokens=* delims=" %%L in ("%ENV_FILE%") do (
        set "line=%%L"
        if not "!line!"=="" if not "!line:~0,1!"=="#" (
            for /f "tokens=1* delims==" %%A in ("!line!") do (
                set "%%A=%%B"
            )
        )
    )
) else (
    echo 未找到 .env.local，将使用系统环境变量
)

cd /d "%PROJECT_DIR%"
call mvn spring-boot:run -Dspring-boot.run.profiles=dev

pause

