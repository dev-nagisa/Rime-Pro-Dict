export type RimeGuidePlatform = 'macos' | 'windows' | 'linux';
export type LinuxFrontend = 'fcitx5' | 'ibus';

export interface RimeSetupFile {
    fileName: string;
    description: string;
    content: string;
}

export interface RimePlatformGuideOption {
    value: RimeGuidePlatform;
    label: string;
    shortLabel: string;
    releaseName: string;
    downloadLabel: string;
    downloadUrl: string;
    userDir: string;
    scriptFileName: string;
    runCommand: string;
    notes: string[];
}

// 官方下载入口统一走 Rime 官网。
const RIME_DOWNLOAD_URL = 'https://rime.im/download';

// 每次修改 custom 配置或新增词典后，都需要重新部署一次才能生效。
const REDEPLOY_REMINDER = '以后每次修改配置、增加词库或替换词典文件后，都要重新部署一次 Rime。';

// 开发时参考了本机实际使用中的简体中文方案和鼠须管样式配置。
const DEFAULT_CUSTOM_YAML = `patch:
  schema_list:
    - schema: luna_pinyin_simp

  "menu/page_size": 6

  "ascii_composer/good_old_caps_lock": true
  "ascii_composer/switch_key/Shift_L": noop
  "ascii_composer/switch_key/Shift_R": noop
`;

// 简体中文方案默认启用常用简拼与拼写纠错。
const LUNA_PINYIN_SIMP_CUSTOM_YAML = `patch:
  "engine/translators/@next": table_translator@luna_pinyin
  "speller/algebra":
    - erase/^xx$/
    - abbrev/^([a-z]).+$/$1/
    - abbrev/^([zcs]h).+$/$1/
    - derive/^([zcs])h/$1/
    - derive/^([zcs])([^h])/$1h$2/
    - derive/([aei])n$/$1ng/
    - derive/([aei])ng$/$1n/
`;

// 鼠须管样式参考了本机现有配置，优先采用横排候选与较清爽的视觉参数。
const SQUIRREL_CUSTOM_YAML = `patch:
  "style/horizontal": true
  "style/candidate_list_layout": linear
  "style/inline_preedit": true
  "style/color_scheme": google
  "style/color_scheme_dark": mojave_dark
  "style/font_point": 16
  "style/corner_radius": 10
  "style/hilited_corner_radius": 6
  "style/border_width": 6
  "style/border_height": 6
  "style/shadow_size": 5
  "style/shadow_offset_x": 2
  "style/shadow_offset_y": 2
`;

// 小狼毫官方支持在 weasel.custom.yaml 中开启横排候选与内嵌编码。
const WEASEL_CUSTOM_YAML = `patch:
  "style/horizontal": true
  "style/inline_preedit": true
  "style/display_tray_icon": true
`;

// ibus 前端不负责外观样式，这里只提示核心方案已切到简体中文。
const IBUS_RIME_CUSTOM_YAML = `patch:
  "panel/lookup_table_orientation": horizontal
`;

export const RIME_PLATFORM_GUIDES: RimePlatformGuideOption[] = [
    {
        value: 'macos',
        label: 'macOS 鼠须管',
        shortLabel: 'macOS',
        releaseName: '鼠须管',
        downloadLabel: '下载鼠须管',
        downloadUrl: RIME_DOWNLOAD_URL,
        userDir: '~/Library/Rime/',
        scriptFileName: 'setup-rime-macos.sh',
        runCommand: 'bash ./setup-rime-macos.sh',
        notes: [
            '脚本会把默认输入方案切到 luna_pinyin_simp，并启用常用简拼规则。',
            '脚本会写入 squirrel.custom.yaml，优先打开横向候选词与内嵌编码。',
            '脚本会尝试自动重新部署；如果没有成功，请在输入法菜单里手动点一次“重新部署”。',
            REDEPLOY_REMINDER,
        ],
    },
    {
        value: 'windows',
        label: 'Windows 小狼毫',
        shortLabel: 'Windows',
        releaseName: '小狼毫',
        downloadLabel: '下载小狼毫',
        downloadUrl: RIME_DOWNLOAD_URL,
        userDir: '%APPDATA%\\Rime\\',
        scriptFileName: 'setup-rime-windows.ps1',
        runCommand: 'powershell -ExecutionPolicy Bypass -File .\\setup-rime-windows.ps1',
        notes: [
            '脚本会写入 default.custom.yaml 和 weasel.custom.yaml。',
            '推荐方案为 luna_pinyin_simp，候选词改成横向展示。',
            '脚本会尝试自动重新部署；如果没有成功，请右键小狼毫托盘图标再手动点一次“重新部署”。',
            REDEPLOY_REMINDER,
        ],
    },
    {
        value: 'linux',
        label: 'Linux 中州韵',
        shortLabel: 'Linux',
        releaseName: '中州韵',
        downloadLabel: '下载中州韵',
        downloadUrl: RIME_DOWNLOAD_URL,
        userDir: '~/.local/share/fcitx5/rime/ 或 ~/.config/ibus/rime/',
        scriptFileName: 'setup-rime-linux.sh',
        runCommand: 'bash ./setup-rime-linux.sh',
        notes: [
            '脚本会把默认方案切到 luna_pinyin_simp，并启用常用简拼规则。',
            'Linux 横排候选词是否完全生效，取决于你使用的是 fcitx5 还是 ibus 前端。',
            '脚本会尝试自动重新部署；如果没有成功，请手动重新部署或重启输入法前端。',
            REDEPLOY_REMINDER,
        ],
    },
];

// 根据 UA 粗略识别操作系统，方便首次进入时自动推荐。
export const detectRimeGuidePlatform = (userAgent: string): RimeGuidePlatform => {
    const normalizedUa = userAgent.toLowerCase();
    if (normalizedUa.includes('windows')) {
        return 'windows';
    }
    if (normalizedUa.includes('mac os') || normalizedUa.includes('macintosh')) {
        return 'macos';
    }
    return 'linux';
};

// 生成当前平台对应的推荐配置文件集合。
export const getRimeSetupFiles = (
    platform: RimeGuidePlatform,
    linuxFrontend: LinuxFrontend = 'fcitx5'
): RimeSetupFile[] => {
    const baseFiles: RimeSetupFile[] = [
        {
            fileName: 'default.custom.yaml',
            description: '把默认方案切到简体中文，并保留常用输入状态选项。',
            content: DEFAULT_CUSTOM_YAML,
        },
        {
            fileName: 'luna_pinyin_simp.custom.yaml',
            description: '为简体中文方案补上常见简拼和拼写纠错规则。',
            content: LUNA_PINYIN_SIMP_CUSTOM_YAML,
        },
    ];

    if (platform === 'macos') {
        baseFiles.push({
            fileName: 'squirrel.custom.yaml',
            description: '鼠须管专用外观设置，推荐横向候选词与清晰字号。',
            content: SQUIRREL_CUSTOM_YAML,
        });
    }

    if (platform === 'windows') {
        baseFiles.push({
            fileName: 'weasel.custom.yaml',
            description: '小狼毫专用外观设置，推荐横向候选词与内嵌编码。',
            content: WEASEL_CUSTOM_YAML,
        });
    }

    if (platform === 'linux' && linuxFrontend === 'ibus') {
        baseFiles.push({
            fileName: 'ibus_rime.custom.yaml',
            description: 'IBus 前端的附加设置。不同 Linux 前端对横排候选词支持程度不同。',
            content: IBUS_RIME_CUSTOM_YAML,
        });
    }

    return baseFiles;
};

// 生成一键配置脚本。
export const getRimeSetupScript = (
    platform: RimeGuidePlatform,
    linuxFrontend: LinuxFrontend = 'fcitx5'
): string => {
    const files = getRimeSetupFiles(platform, linuxFrontend);

    if (platform === 'windows') {
        const writeBlocks = files
            .map(
                file => `
$content = @'
${file.content}
'@
Write-RimeFile "${file.fileName}" $content
`.trim()
            )
            .join('\n\n');

        return `# 推荐使用 Windows PowerShell 运行本脚本
$ErrorActionPreference = "Stop"
$RimeDir = Join-Path $env:APPDATA "Rime"
$Timestamp = Get-Date -Format "yyyyMMddHHmmss"

function Backup-RimeFile([string]$Path) {
    if (Test-Path $Path) {
        Copy-Item $Path "$Path.bak-$Timestamp" -Force
    }
}

function Write-RimeFile([string]$FileName, [string]$Content) {
    $Path = Join-Path $RimeDir $FileName
    Backup-RimeFile $Path
    [System.IO.File]::WriteAllText($Path, $Content.Trim() + [Environment]::NewLine, [System.Text.Encoding]::UTF8)
    Write-Host "已写入 $Path"
}

function Invoke-WeaselRedeploy {
    $candidatePaths = @(
        (Join-Path \${env:ProgramFiles(x86)} "Rime\\weasel-*.exe"),
        (Join-Path $env:ProgramFiles "Rime\\weasel-*.exe"),
        (Join-Path \${env:ProgramFiles(x86)} "Rime\\WeaselDeployer.exe"),
        (Join-Path $env:ProgramFiles "Rime\\WeaselDeployer.exe"),
        (Join-Path \${env:ProgramFiles(x86)} "Rime\\WeaselServer.exe"),
        (Join-Path $env:ProgramFiles "Rime\\WeaselServer.exe")
    ) | Where-Object { $_ }

    $resolvedExecutables = @()
    foreach ($candidatePath in $candidatePaths) {
        $resolvedExecutables += Get-ChildItem -Path $candidatePath -ErrorAction SilentlyContinue | Sort-Object FullName -Descending
    }

    foreach ($executable in $resolvedExecutables) {
        try {
            Start-Process -FilePath $executable.FullName -ArgumentList "/deploy" -WindowStyle Hidden -Wait -ErrorAction Stop
            Write-Host "已尝试自动重新部署：$($executable.FullName)"
            return $true
        } catch {
            try {
                Start-Process -FilePath $executable.FullName -WindowStyle Hidden -Wait -ErrorAction Stop
                Write-Host "已尝试自动重新部署：$($executable.FullName)"
                return $true
            } catch {
                continue
            }
        }
    }

    return $false
}

New-Item -ItemType Directory -Path $RimeDir -Force | Out-Null

${writeBlocks}

Write-Host ""
Write-Host "Rime 推荐配置已写入：$RimeDir"
if (Invoke-WeaselRedeploy) {
    Write-Host "已经尝试自动重新部署小狼毫。"
} else {
    Write-Host "没有找到可用的小狼毫部署程序，请右键托盘图标后手动点击“重新部署”。"
}
Write-Host "重要：以后每次修改配置、增加词库或替换词典文件后，都要重新部署一次。"
`;
    }

    const rimeDir =
        platform === 'macos'
            ? '${HOME}/Library/Rime'
            : linuxFrontend === 'ibus'
              ? '${HOME}/.config/ibus/rime'
              : '${HOME}/.local/share/fcitx5/rime';

    const writeBlocks = files
        .map(
            file => `
write_file "${file.fileName}" <<'YAML'
${file.content}
YAML
`.trim()
        )
        .join('\n\n');

    return `#!/usr/bin/env bash
set -euo pipefail

RIME_DIR="${rimeDir}"
TIMESTAMP="$(date +%Y%m%d%H%M%S)"

backup_file() {
  local path="$1"
  if [ -f "$path" ]; then
    cp "$path" "$path.bak-$TIMESTAMP"
  fi
}

write_file() {
  local file_name="$1"
  local path="$RIME_DIR/$file_name"
  backup_file "$path"
  cat > "$path"
  echo "已写入 $path"
}

redeploy_rime() {
  if [ "${platform}" = "macos" ]; then
    local deployer="/Library/Input Methods/Squirrel.app/Contents/MacOS/rime_deployer"
    if [ -x "$deployer" ]; then
      "$deployer" >/dev/null 2>&1 && echo "已尝试自动重新部署鼠须管。" && return 0
    fi
    echo "没有成功自动重新部署，请在输入法菜单里手动点击“重新部署”。"
    return 0
  fi

  if command -v rime_deployer >/dev/null 2>&1; then
    rime_deployer >/dev/null 2>&1 && echo "已尝试自动重新部署 Rime。" && return 0
  fi

  if [ "${linuxFrontend}" = "fcitx5" ] && command -v fcitx5-remote >/dev/null 2>&1; then
    fcitx5-remote -r >/dev/null 2>&1 && echo "已尝试重启 Fcitx5 前端。" && return 0
  fi

  if [ "${linuxFrontend}" = "ibus" ] && command -v ibus >/dev/null 2>&1; then
    ibus restart >/dev/null 2>&1 && echo "已尝试重启 IBus 前端。" && return 0
  fi

  echo "没有找到可用的自动重新部署命令，请手动重新部署或重启输入法前端。"
}

mkdir -p "$RIME_DIR"

${writeBlocks}

echo ""
echo "Rime 推荐配置已写入：$RIME_DIR"
redeploy_rime
echo "重要：以后每次修改配置、增加词库或替换词典文件后，都要重新部署一次。"
echo "下一步：确认能正常打字后，再开始导入词典。"
`;
};
