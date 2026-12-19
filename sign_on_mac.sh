#!/bin/bash
set -euo pipefail

cd "$(dirname "$0")"

if ! command -v shortcuts >/dev/null 2>&1; then
  echo "❌ 搵唔到 macOS 嘅 shortcuts 指令。請將呢個資料夾抄去 Mac 機先至行呢個 script。"
  exit 1
fi

DEFAULT_VERSION="1.1.0"
VERSION="${1:-}"
if [[ -z "$VERSION" ]]; then
  read -rp "請輸入版本號（直接按 Enter 預設 ${DEFAULT_VERSION}）： " VERSION
fi

VERSION="${VERSION:-$DEFAULT_VERSION}"
VERSION="${VERSION#v}"
VERSION="${VERSION#V}"

sign_one() {
  local base="$1"
  local plist_file="${base}_v${VERSION}.plist"
  local unsigned_file="${base}_v${VERSION}_unsigned.shortcut"
  local output_file="${base}_v${VERSION}.shortcut"
  local tmp_dir=""
  local sign_input=""

  if [[ -f "$unsigned_file" ]]; then
    sign_input="$unsigned_file"
  elif [[ -f "$plist_file" ]]; then
    tmp_dir="$(mktemp -d)"
    sign_input="${tmp_dir}/${base}_v${VERSION}_unsigned.shortcut"
    echo "🔄 正在將「${plist_file}」轉換成 binary1 格式..."
    plutil -convert binary1 "$plist_file" -o "$sign_input"
  else
    return 1
  fi

  rm -f "$output_file"
  echo "🔐 正在簽署「${base}_v${VERSION}」（mode: anyone）..."
  shortcuts sign --mode anyone --input "$sign_input" --output "$output_file"

  if [[ -n "$tmp_dir" ]]; then
    rm -rf "$tmp_dir"
  fi

  if [[ ! -s "$output_file" ]]; then
    echo "❌ 簽署失敗：未能產生「${output_file}」"
    return 1
  fi

  echo "✅ 已產生：$PWD/${output_file}"
  return 0
}

SIGNED_COUNT=0
for BASE in "極速記帳" "AutoRun"; do
  if sign_one "$BASE"; then
    SIGNED_COUNT=$((SIGNED_COUNT + 1))
  fi
done

if [[ "$SIGNED_COUNT" -eq 0 ]]; then
  echo "❌ 搵唔到版本 v${VERSION} 嘅 .plist 檔案或簽署失敗。"
  echo "預期檔案：極速記帳_v${VERSION}.plist 或 AutoRun_v${VERSION}.plist"
  exit 1
fi

echo ""
echo "📲 下一步："
echo "   1. 喺 Mac 雙擊打開已簽署嘅 .shortcut 檔加入捷徑 App（經 iCloud 自動同步去 iPhone）；或"
echo "   2. 直接 AirDrop 傳去 iPhone 匯入。"
echo "   3. 匯入「AutoRun_v${VERSION}」後，請開啟自動化開關、確認監聽 App 為「銀包 (Wallet)」，並喺 ⓘ → 私隱 開啟「鎖定時允許執行」。"
