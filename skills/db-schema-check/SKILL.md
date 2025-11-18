---
name: db-schema-check
description: Verify database schema consistency and integrity for the Supabase PostgreSQL database. Use when user modifies database schema, adds new tables/columns, runs migrations, or requests schema verification. Checks table definitions, foreign keys, indexes, naming conventions, and compares against DATABASE_DESIGN.md and DATABASE_SCHEMA.md documentation.
allowed-tools: Read, Bash, Write
---

# Database Schema Check Skill

## 目的

Supabaseデータベースの構成を確認し、設計ドキュメントとの整合性をチェックします。

## 実行タイミング

- マイグレーション実行後
- 新しいテーブル・カラムを追加した時
- 設計図ドキュメントを更新した時
- ユーザーが「DB設計図を確認してください」「スキーマをチェック」と依頼した時

## チェック項目

### 1. ドキュメントとの整合性チェック

**対象ドキュメント:**
- `docs/DATABASE_DESIGN.md` (完全版設計図)
- `docs/DATABASE_SCHEMA.md` (実装時クイックリファレンス)

**チェック内容:**
- ドキュメントに記載されているテーブルが実際に存在するか
- ドキュメントのカラム定義と実際のカラムが一致しているか
- 最終更新日が古すぎないか（30日以上前なら警告）

### 2. テーブル構造の基本チェック

**データ取得:**
```bash
cd your-project
source .env
node -e "
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

(async () => {
  const { data: tables } = await supabase
    .from('information_schema.tables')
    .select('table_name')
    .eq('table_schema', 'public');

  console.log(JSON.stringify(tables, null, 2));
})();
"
```

**チェック項目:**
- 主キー (PRIMARY KEY) の存在
- 外部キー (FOREIGN KEY) の整合性
- NOT NULL制約の適切性
- UNIQUE制約の確認

### 3. 命名規則の統一性チェック

**命名規則（プロジェクト基準）:**

| 項目 | 規則 | 例 | NG例 |
|------|------|-----|------|
| テーブル名（新規） | snake_case（小文字+アンダースコア） | `test_attempts` | `TestAttempts`, `testAttempts` |
| テーブル名（既存） | camelCase（互換性維持） | `learningRecords` | - |
| カラム名（新規） | snake_case | `researcher_id` | `researcherId` |
| カラム名（既存） | camelCase（互換性維持） | `researcherId` | - |
| インデックス名 | `idx_{table}_{column}` | `idx_researchers_user_id` | `index_1` |
| 外部キー制約名 | `fk_{table}_{ref_table}` | `fk_quiz_attempts_researcher` | `constraint_1` |

**重要な注意:**
- 既存テーブルは **camelCase** で統一されている（`researchers`, `learningRecords` 等）
- 新規テーブルは **snake_case** を推奨（`test_attempts`, `login_bonuses` 等）
- 一貫性を保つため、既存テーブルのカラム名は変更しない

### 4. インデックスの適切性チェック

**必須インデックス:**
- 外部キーカラムにはインデックスが必要
- `WHERE` 句で頻繁に使用されるカラム
- `ORDER BY` で使用される日付カラム

**チェック例:**
```sql
-- 外部キーカラムのインデックス確認
SELECT
  t.table_name,
  c.column_name,
  i.indexname
FROM information_schema.table_constraints AS t
JOIN information_schema.constraint_column_usage AS c
  ON t.constraint_name = c.constraint_name
LEFT JOIN pg_indexes AS i
  ON t.table_name = i.tablename
  AND c.column_name = ANY(string_to_array(i.indexdef, ' '))
WHERE t.constraint_type = 'FOREIGN KEY';
```

**推奨される複合インデックス:**
- `(researcherId, attemptDate)` - 日付範囲検索の最適化
- `(researcherId, status)` - ステータスフィルタリング
- `(researcherId, nextReviewDate)` - SRS機能の最適化

### 5. データ型の適切性チェック

**よくある間違い:**

| カラム | ❌ 間違い | ✅ 正しい |
|--------|----------|----------|
| experiencePoints | `DECIMAL` | `INTEGER` |
| email | `VARCHAR(100)` | `VARCHAR(320)` (RFC 5321準拠) |
| password_hash | `VARCHAR(100)` | `VARCHAR(255)` (bcrypt対応) |
| タイムスタンプ | `TIMESTAMP` | `TIMESTAMP WITH TIME ZONE` |
| JSONデータ | `TEXT` | `JSONB` |

### 6. RLS (Row Level Security) チェック

**確認項目:**
- RLSが有効化されているか（`ALTER TABLE ... ENABLE ROW LEVEL SECURITY`）
- 適切なポリシーが設定されているか
- Service roleのバイパスポリシーが設定されているか

**チェックコマンド:**
```bash
psql "$DATABASE_URL" -c "
SELECT
  schemaname,
  tablename,
  rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;
"
```

**RLS有効のべきテーブル（ほぼすべて）:**
- ✅ `users`, `researchers`, `learningRecords`, `quizAttempts` 等
- ❌ `feedback`（意図的に無効化、tRPCで制御）

### 7. 外部キー制約のチェック

**ON DELETE 動作の確認:**

| テーブル | 外部キー | ON DELETE | 理由 |
|---------|---------|-----------|------|
| `users_profiles` | `userId` | `CASCADE` | ユーザー削除時にプロフィールも削除 |
| `quiz_attempts` | `userId` | `CASCADE` | ユーザー削除時に履歴も削除 |
| `quiz_attempts` | `questionId` | `CASCADE` | 問題削除時に履歴も削除 |
| `test_attempts` | `user_id` | `CASCADE` | ユーザー削除時にテスト履歴も削除 |
| `activity_records` | `createdBy` | `SET NULL` | スタッフ削除時もレコードは保持 |

**チェックコマンド:**
```bash
psql "$DATABASE_URL" -c "
SELECT
  tc.table_name,
  kcu.column_name,
  ccu.table_name AS foreign_table_name,
  ccu.column_name AS foreign_column_name,
  rc.delete_rule
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
JOIN information_schema.referential_constraints AS rc
  ON tc.constraint_name = rc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
ORDER BY tc.table_name, kcu.column_name;
"
```

### 8. マイグレーション履歴の確認

**確認項目:**
- `migration_history` テーブルの最新レコード
- 未実行のマイグレーションファイル
- マイグレーションの実行順序

**チェックコマンド:**
```bash
cd your-project

# 実行済みマイグレーション一覧
ls -la migrations/completed/*.sql | wc -l

# 未実行マイグレーション一覧
ls -la migrations/pending/*.sql | wc -l

# migration_history テーブルの最新5件
psql "$DATABASE_URL" -c "
SELECT name, executed_at
FROM migration_history
ORDER BY executed_at DESC
LIMIT 5;
"
```

## 出力形式

### チェック結果レポート

```markdown
# データベーススキーマチェック結果

**実施日時**: YYYY-MM-DD HH:MM
**チェック対象**: Your Project (Supabase PostgreSQL)

---

## 総合評価

**判定**: ✅ 良好 / ⚠️ 警告あり / ❌ 問題あり
**総合スコア**: XX/100点

---

## チェック結果詳細

### 1. ドキュメント整合性チェック（20/20点）
✅ DATABASE_DESIGN.md: 最終更新 2025-11-17（X日前）
✅ DATABASE_SCHEMA.md: 実在テーブルとの一致率 100%
✅ 全41テーブルが定義されている

### 2. テーブル構造チェック（20/20点）
✅ 主キー: すべてのテーブルに設定済み
✅ 外部キー: 60件、すべて正常
✅ NOT NULL制約: 適切
✅ UNIQUE制約: 適切

### 3. 命名規則チェック（18/20点）
⚠️ 既存テーブル: camelCase（互換性維持）
⚠️ 新規テーブル: snake_case推奨（test_attempts, login_bonuses等）
✅ インデックス名: 統一されている
✅ 外部キー制約名: 統一されている

### 4. インデックスチェック（20/20点）
✅ 外部キーカラム: すべてインデックス設定済み
✅ 複合インデックス: 適切に設定
✅ GINインデックス: JSONB・配列カラムに設定済み

### 5. データ型チェック（15/20点）
✅ experiencePoints: INTEGER（正しい）
⚠️ email: VARCHAR(320)推奨（現在はTEXT）
✅ password_hash: VARCHAR(255)（bcrypt対応）
⚠️ タイムスタンプ: 一部 TIMESTAMP WITH TIME ZONE 未使用

### 6. RLSチェック（20/20点）
✅ RLS有効: 37テーブル
✅ ポリシー設定: すべて適切
✅ Service roleバイパス: 設定済み
ℹ️ feedback テーブル: 意図的に無効化（tRPCで制御）

### 7. 外部キー制約チェック（20/20点）
✅ ON DELETE CASCADE: 適切に設定
✅ ON DELETE SET NULL: 適切に設定
✅ 循環参照: なし

### 8. マイグレーション履歴（20/20点）
✅ 実行済み: 57件
✅ 未実行: 0件
✅ migration_history: 最新マイグレーションは YYYY-MM-DD

---

## 検出された問題

### ⚠️ 警告（2件）

1. **email カラムのデータ型**
   - 現在: `TEXT`
   - 推奨: `VARCHAR(320)` (RFC 5321準拠)
   - 影響: 小（現状問題なし）

2. **タイムスタンプのタイムゾーン**
   - 一部テーブルで `TIMESTAMP` を使用
   - 推奨: `TIMESTAMP WITH TIME ZONE`
   - 影響: 中（タイムゾーン変換時に問題の可能性）

---

## 推奨アクション

### すぐに対応

なし（重大な問題は検出されませんでした）

### 今後の改善

1. **新規テーブルは snake_case を使用**
   - 既存: camelCase（互換性維持）
   - 新規: snake_case推奨（`test_attempts`, `login_bonuses` 形式）

2. **email カラムの型変更検討**
   - マイグレーション: `ALTER TABLE users ALTER COLUMN email TYPE VARCHAR(320)`

3. **タイムスタンプカラムの統一**
   - 新規カラムは `TIMESTAMP WITH TIME ZONE` を使用

---

## 統計情報

- **総テーブル数**: 41テーブル
- **総インデックス数**: 100+ インデックス
- **総外部キー関係**: 60+ 関係
- **RLS有効テーブル**: 37テーブル
- **実行済みマイグレーション**: 57件

---

## 次のステップ

### ドキュメント更新が必要な場合

1. `docs/DATABASE_DESIGN.md` を更新
2. `docs/DATABASE_SCHEMA.md` を更新
3. バージョン番号を更新（vX.X.X）
4. 更新履歴にエントリを追加

### マイグレーション作成が必要な場合

1. `migrations/` ディレクトリに新規SQLファイル作成
2. マイグレーション実行: `pnpm tsx scripts/run-migration.ts migrations/XXX.sql`
3. `migration_history` テーブルに記録
4. ドキュメント更新
```

## よくある問題と解決策

### 問題1: カラム名の不一致

**症状:**
```
Error: column "totalMinutes" does not exist
```

**原因:** 存在しないカラム名を使用している

**解決策:**
```typescript
// ❌ 間違い
.select('totalMinutes')

// ✅ 正しい
.select('experiencePoints')
```

**確認方法:**
```bash
# DATABASE_SCHEMA.md でカラム名を確認
cat docs/DATABASE_SCHEMA.md | grep -A 20 "## your_table"
```

### 問題2: 外部キー制約エラー

**症状:**
```
Error: insert or update on table violates foreign key constraint
```

**原因:** 参照先のレコードが存在しない

**解決策:**
1. 参照先テーブルにレコードが存在するか確認
2. ON DELETE/UPDATE 動作を確認
3. 必要に応じて制約を緩和（SET NULL 等）

### 問題3: RLSポリシーエラー

**症状:**
```
Error: new row violates row-level security policy
```

**原因:** RLSポリシーが厳しすぎる

**解決策:**
1. Service roleを使用しているか確認
2. ポリシー定義を確認
3. 必要に応じてポリシーを修正

## チェック自動化スクリプト例

```bash
#!/bin/bash
# db-schema-check.sh

cd your-project
source .env

echo "=== データベーススキーマチェック ==="
echo ""

# 1. テーブル一覧取得
echo "1. テーブル数チェック"
psql "$DATABASE_URL" -c "
SELECT COUNT(*) AS table_count
FROM information_schema.tables
WHERE table_schema = 'public';
"

# 2. RLS有効チェック
echo "2. RLS有効テーブル数"
psql "$DATABASE_URL" -c "
SELECT COUNT(*) AS rls_enabled_count
FROM pg_tables
WHERE schemaname = 'public' AND rowsecurity = true;
"

# 3. 外部キー数チェック
echo "3. 外部キー制約数"
psql "$DATABASE_URL" -c "
SELECT COUNT(*) AS fk_count
FROM information_schema.table_constraints
WHERE constraint_type = 'FOREIGN KEY';
"

# 4. インデックス数チェック
echo "4. インデックス数"
psql "$DATABASE_URL" -c "
SELECT COUNT(*) AS index_count
FROM pg_indexes
WHERE schemaname = 'public';
"

# 5. 最新マイグレーション
echo "5. 最新マイグレーション"
psql "$DATABASE_URL" -c "
SELECT name, executed_at
FROM migration_history
ORDER BY executed_at DESC
LIMIT 1;
"
```

## 使用例

**ユーザー**: マイグレーションを実行したので、DB設計図を確認してください

**Claude**: （このスキルを自動実行）データベーススキーマチェックを開始します...

**ユーザー**: スキーマが正しいか確認してください

**Claude**: （このスキルを自動実行）設計図ドキュメントとの整合性をチェックします...

## 注意事項

- **読み取り専用**: このスキルはデータベースの構造を確認するのみで、変更は行いません
- **ドキュメント更新**: チェック後に不整合を発見した場合は、ドキュメント更新を推奨
- **パフォーマンス**: 大規模なテーブルではチェックに時間がかかる可能性があります
- **Supabase統一**: すべてのDB操作はSupabaseクライアントを使用してください（Drizzle ORM禁止）

## 関連ドキュメント

- `docs/DATABASE_DESIGN.md` - 完全版設計図
- `docs/DATABASE_SCHEMA.md` - 実装時クイックリファレンス
- `docs/SECURITY_CODING_RULES.md` - セキュリティルール
- `migrations/` - マイグレーションファイル
