@echo off
rem 姓名：孙芳卓  学号：24002120318
rem 时间：2026-11-20  大模型：GLM-5.3-Flash
rem 启动后端服务（端口 8318）
cd /d "%~dp0backend"
echo [sfz_backend] 正在启动后端服务...
node app.js
pause
