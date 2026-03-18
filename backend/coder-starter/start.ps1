# Spring Boot 应用启动脚本
# 自动检查并清理端口占用

$port = 59999
$projectDir = $PSScriptRoot
$envFile = Join-Path $projectDir ".env.local"

Write-Host "Checking port $port..." -ForegroundColor Yellow

# 查找占用端口的进程
$connections = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue

if ($connections) {
    $processIds = $connections | Select-Object -ExpandProperty OwningProcess -Unique
    Write-Host "Found process(es) using port ${port}: $($processIds -join ', ')" -ForegroundColor Red
    
    foreach ($procId in $processIds) {
        try {
            $process = Get-Process -Id $procId -ErrorAction SilentlyContinue
            if ($process) {
                Write-Host "Stopping process: $($process.ProcessName) (PID: $procId)" -ForegroundColor Yellow
                Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
                Start-Sleep -Seconds 1
                Write-Host "Process stopped" -ForegroundColor Green
            }
        } catch {
            Write-Host "Failed to stop process $procId : $_" -ForegroundColor Red
        }
    }
    
    # 等待端口释放
    Write-Host "Waiting for port release..." -ForegroundColor Yellow
    Start-Sleep -Seconds 2
} else {
    Write-Host "Port $port is free" -ForegroundColor Green
}

Write-Host "`nStarting Spring Boot app (dev profile)..." -ForegroundColor Cyan
Write-Host "Working directory: $projectDir" -ForegroundColor Gray

if (Test-Path $envFile) {
    Write-Host "Loading local env vars from: $envFile" -ForegroundColor Yellow
    Get-Content $envFile | ForEach-Object {
        $line = $_.Trim()
        if (-not $line -or $line.StartsWith("#")) {
            return
        }
        $parts = $line.Split("=", 2)
        if ($parts.Count -ne 2) {
            return
        }
        $key = $parts[0].Trim()
        $value = $parts[1].Trim().Trim('"').Trim("'")
        if ($key) {
            [System.Environment]::SetEnvironmentVariable($key, $value, "Process")
        }
    }
} else {
    Write-Host ".env.local not found, using system environment variables" -ForegroundColor DarkYellow
}

# 切换到项目目录并启动应用（默认使用 dev profile）
Set-Location $projectDir
mvn "spring-boot:run" "-Dspring-boot.run.profiles=dev"

