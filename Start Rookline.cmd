@echo off
setlocal
pushd "%~dp0" || exit /b 1
if not exist "runtime\node.exe" (
  echo Download Rookline-Windows-x64.zip under Releases and extract the whole folder.
  echo GitHub's source archive does not contain the Windows app runtime.
  pause
  popd
  exit /b 1
)
set "NODE_OPTIONS="
set "NODE_PATH="
"runtime\node.exe" "app\server.mjs" %1
if errorlevel 1 pause
popd
