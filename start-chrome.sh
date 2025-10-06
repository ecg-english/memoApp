#!/bin/bash
# CORS制限を無効化してChromeを起動するスクリプト

# macOS用
if [[ "$OSTYPE" == "darwin"* ]]; then
    open -n -a /Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome --args --user-data-dir="/tmp/chrome_dev_test" --disable-web-security --disable-features=VizDisplayCompositor
fi

# Linux用
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    google-chrome --user-data-dir="/tmp/chrome_dev_test" --disable-web-security --disable-features=VizDisplayCompositor
fi

# Windows用（PowerShell）
if [[ "$OSTYPE" == "msys" ]]; then
    start chrome --user-data-dir="c:\temp\chrome_dev_test" --disable-web-security --disable-features=VizDisplayCompositor
fi
