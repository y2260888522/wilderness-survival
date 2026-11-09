@echo off
chcp 65001 >nul
title 荒野求生科普站 - 后端服务 (8325)
echo ================================================
echo   荒野求生科普站 启动脚本
echo   姓名：杨长鉷  学号：24001010228
echo   服务地址：http://localhost:8325
echo ================================================
echo.

if not exist "%~dp0backend\node_modules" (
  echo [提示] 未检测到 backend\node_modules，正在安装依赖...
  pushd "%~dp0backend"
  call cnpm i
  if errorlevel 1 call npm i
  popd
)

cd /d "%~dp0backend"
echo [启动] node app.js
node app.js

echo.
echo [已退出] 服务已停止，按任意键关闭窗口。
pause >nul
