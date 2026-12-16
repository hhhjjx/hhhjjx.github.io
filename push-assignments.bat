@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ============================================
echo  推送作业整理到 GitHub Pages
echo  仓库: hhhjjx/hhhjjx.github.io
echo  命令: git push origin organize-assignments:main
echo ============================================
echo.
echo 请先确认电脑能正常打开 github.com (必要时开着代理/VPN)
echo 准备好后按任意键开始推送...
pause
echo.
echo 正在推送，结果会同时写入 push-log.txt ...
echo.
git push origin organize-assignments:main > push-log.txt 2>&1
type push-log.txt
echo.
if %errorlevel%==0 (
  echo [成功] 已推送，1-2 分钟后访问 https://hhhjjx.github.io/
) else (
  echo [失败] 详见上方日志，把文字发给助手
)
echo.
pause
