---
name: security-check
description: Perform daily security checks on the system including login history, network connections, running processes, file permissions, and .env file security. Use this when the user requests a security check, daily system audit, or asks "おはようございます" in the morning. Automatically checks for unauthorized access, suspicious processes, .env file permissions (should be 600), and Git-tracked sensitive files.
allowed-tools: Bash, Read, Grep, Glob, Write
---

# Daily Security Check Skill

## 目的 / Purpose

毎日のセキュリティチェックを自動化し、以下を確認：
Automate daily security checks including:

- 不正なログイン試行 / Unauthorized login attempts
- 怪しいプロセス・ネットワーク接続 / Suspicious processes and network connections
- .envファイルのパーミッション問題 / .env file permission issues
- Git管理された機密ファイル / Git-tracked sensitive files
- システムリソースの異常 / System resource anomalies

## 実行タイミング / When to Use

- ユーザーが「おはようございます」「本日のセキュリティチェック」と言った時
- When user says "Good morning" or "Please run security check"
- ユーザーが明示的にセキュリティチェックを依頼した時
- When user explicitly requests a security check
- 定期的なシステム監査が必要な時
- When periodic system audit is needed

## チェック項目 / Check Items

### 1. ログイン履歴 / Login History
```bash
last -n 30
w
```
- 異常なログインがないか / Check for abnormal logins
- 現在のログインユーザー / Current logged-in users
- 不明なユーザーの検出 / Detect unknown users

### 2. 認証ログ / Authentication Logs
```bash
grep -i "failed\|error\|refused\|denied\|invalid" /var/log/auth.log | tail -30
```
- brute force攻撃の痕跡 / Evidence of brute force attacks
- 認証エラーの急増 / Spike in authentication errors

### 3. ネットワーク接続 / Network Connections
```bash
ss -tunap | grep ESTAB
ss -tulnp | grep LISTEN
```
- 不正な外部接続 / Unauthorized external connections
- 異常なリスニングポート / Abnormal listening ports
- 確立された接続の確認 / Verify established connections

### 4. 実行中プロセス / Running Processes
```bash
ps aux | grep -E '(ssh|nc|netcat|ncat|reverse|shell)' | grep -v grep
ps aux | grep -E '(python|node)' | grep -v grep
```
- バックドアプロセス / Backdoor processes
- 不正なスクリプト / Malicious scripts
- 異常なネットワークプロセス / Abnormal network processes

### 5. .envファイルのパーミッション（最重要） / .env File Permissions (Critical)
```bash
find $HOME -name ".env" -type f -exec ls -l {} \;
```
- **期待値 / Expected**: `-rw------- (600)`
- **NG例 / Bad**: `-rw-r--r-- (644)`, `-rwxr-xr-x (755)`
- 他のユーザーから読み取り可能な.envファイルを検出
- Detect .env files readable by other users

### 6. Git管理された機密ファイル / Git-tracked Sensitive Files
```bash
# Run in project directories
git ls-files | grep -E "\.env$|\.env\..*$"
```
- `.env.production`, `.env.local`等がGit管理されていないか
- Check if .env files are tracked by Git
- 機密情報の漏洩リスク検出
- Detect risk of sensitive information leakage

### 7. システムリソース / System Resources
```bash
df -h | grep -E "Use%|/$"
uptime
```
- ディスク使用率（80%以上で警告） / Disk usage (warn if >80%)
- システム負荷 / System load

### 8. 怪しいファイル / Suspicious Files
```bash
find /tmp -type f -mtime -1 -name "*.sh" -o -name "*.py" -o -name "*.pl"
```
- /tmpディレクトリの怪しいスクリプト
- Suspicious scripts in /tmp directory

## 自動修正アクション / Auto-fix Actions

### .envファイルのパーミッション修正（自動実行）
### .env File Permission Fix (Auto-execute)

パーミッションが600でない.envファイルを検出した場合、**自動的に**以下を実行：
When .env files with incorrect permissions are detected, **automatically** execute:

```bash
chmod 600 /path/to/.env
```

- 実行後、修正したファイルのリストを報告
- Report list of fixed files after execution
- セキュリティログに記録
- Record in security logs

### Git管理された機密ファイルの除外（提案）
### Remove Sensitive Files from Git (Suggestion)

`.env.production`等がGit管理されている場合、以下を**提案**（自動実行はしない）：
If sensitive files are tracked by Git, **suggest** (but don't auto-execute):

```bash
git rm --cached .env.production
echo ".env.production" >> .gitignore
git commit -m "security: Remove sensitive env file from git"
```

## レポート形式 / Report Format

### 正常な場合 / When Normal
```markdown
## 🔒 セキュリティチェック結果 / Security Check Result - YYYY-MM-DD

**実施日時 / Timestamp**: YYYY-MM-DD HH:MM
**セキュリティレベル / Security Level**: ✅ 良好 / Good

### 正常な項目 / Normal Items
- ログイン履歴 / Login history: 異常なし / No issues
- ネットワーク接続 / Network: 正常 / Normal
- .envパーミッション / .env permissions: すべて適切 / All correct
- Git管理 / Git tracking: 機密ファイルなし / No sensitive files
```

### 問題検出時 / When Issues Found
```markdown
## 🔒 セキュリティチェック結果 / Security Check Result - YYYY-MM-DD

**セキュリティレベル / Security Level**: ⚠️ 注意必要 / Attention Required

### 検出された問題 / Detected Issues

#### .envファイルのパーミッション問題 / .env Permission Issues（3件 / 3 files）
- `/path/to/project/.env` (644) → 600に自動修正済み / Auto-fixed to 600
- `/path/to/app/.env` (644) → 600に自動修正済み / Auto-fixed to 600

#### Git管理された機密ファイル / Git-tracked Sensitive Files（1件 / 1 file）
- `project/.env.production`
- 推奨対応 / Recommended action: Git管理から除外してローカル運用に変更 / Remove from Git and use locally
```

## エスカレーション基準 / Escalation Criteria

以下を検出した場合、**緊急対応**を推奨：
When the following are detected, **urgent response** is recommended:

- 不明なユーザーのログイン / Unknown user login
- 異常なポートでのリスニング（22, 80, 443以外） / Listening on abnormal ports
- バックドアプロセスの実行 / Backdoor process execution
- 認証失敗の大量発生（10件以上/時間） / Mass authentication failures (>10/hour)
- ディスク使用率90%以上 / Disk usage >90%
- データベース接続情報の公開 / Database credentials exposed

## 使用例 / Usage Examples

**ユーザー / User**: おはようございます / Good morning
**Claude**: （このスキルを自動実行 / Auto-execute this skill）本日のセキュリティチェックを実施します... / Running today's security check...

**ユーザー / User**: セキュリティチェックお願いします / Please run security check
**Claude**: （このスキルを自動実行 / Auto-execute this skill）セキュリティチェックを開始します... / Starting security check...

## 注意事項 / Notes

- このスキルは読み取り専用の操作が中心
- This skill primarily performs read-only operations
- .envのパーミッション修正のみ自動実行
- Only .env permission fixes are auto-executed
- Git操作は提案のみで自動実行しない
- Git operations are only suggested, not auto-executed
- 重大な問題検出時はユーザーに即座に報告
- Immediately report critical issues to user
