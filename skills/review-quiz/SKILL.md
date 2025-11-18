---
name: review-quiz
description: Review staff training quiz questions in JSON format for quality, accuracy, and compliance. Use when user asks to review quiz questions, evaluate JSON files in staff/Q/ directory, or when new quiz files are delivered from Manus. Checks explanation length (150-250 chars), option length (max 30 chars), category_id, difficulty distribution, legal accuracy, and human rights considerations.
allowed-tools: Read, Bash, Write
---

# Quiz Review Skill

## 目的

スタッフ研修用クイズ問題のJSONファイルを自動レビューし、品質基準を満たしているか確認します。

## 実行タイミング

- Manusから新しいJSONファイルが納品された時
- ユーザーが「レビューしてください」「評価してください」と依頼した時
- `staff/Q/`ディレクトリに新しいJSONファイルが追加された時

## レビュー基準

### 1. 解説の文字数（最重要）

**必須基準**:
- 最低: 150文字
- 推奨: 150-200文字
- 最大: 250文字

**不合格ライン**: 150文字未満が1問でもあれば不合格

**チェック方法**:
```bash
node -e "
const data = JSON.parse(fs.readFileSync('file.json', 'utf8'));
data.forEach((q, i) => {
  const len = q.explanation.length;
  if (len < 150) console.log(\`問題\${i+1}: \${len}文字（不合格）\`);
});
"
```

### 2. 選択肢の長さ

**基準**: 各選択肢30文字以内

**チェック対象**: option1, option2, option3, option4

### 3. 解説の内容

以下のいずれかを含むこと:
- 法令・ガイドラインの根拠（児童福祉法、個人情報保護法等）
- 専門理論の説明（PDCA、SMART、ABC分析、EBP等）
- 実務上の補足・注意点

**例**（良い解説）:
```
児童福祉法に基づく運営基準（省令）では、個別支援計画は少なくとも6ヶ月（半年）に1回以上見直すことが義務付けられています。これは、モニタリング結果を計画に反映させ、子どもの発達や状況の変化に応じた適切な支援を提供するために重要です。なお、相談支援専門員が作成する「サービス等利用計画」の見直しは原則年1回ですが、事業所の個別支援計画とは異なりますので注意が必要です。
```
（183文字、法令根拠+注意点）

### 4. 基本構造

**必須フィールド**:
- category_id: 数値（例: 13）
- difficulty: 1, 2, 3のいずれか
- question: 問題文（150文字以内）
- option1, option2, option3, option4: 選択肢
- correct_option: 1-4の範囲
- explanation: 解説（150-250文字）

### 5. 難易度配分

60問の場合:
- 難易度1（基礎）: 20問
- 難易度2（標準）: 20問
- 難易度3（応用）: 20問

### 6. 人権配慮

**避けるべき表現**:
- ❌ 「問題行動」→ ✅ 「支援が必要な行動」「気になる行動」
- ❌ 「多動」「ADHD」などの断定的ラベリング
- ❌ 「わがまま」「反抗的」などの否定的表現

### 7. 重複チェック

- 同じ問題文が複数存在しないか
- 選択肢の組み合わせが同一でないか

## スコアリング基準

### 基本構造チェック（20点）
- JSON形式: 5点
- 必須フィールド: 10点
- データ型: 5点

### 問題数と難易度配分（20点）
- 総問題数が仕様通り: 10点
- 難易度配分が正しい: 10点

### 問題品質チェック（45点）
- 問題文の長さ: 10点
- 選択肢の長さ: 10点
- **解説の長さ: 25点**（最重要）

### 内容の適切性（15点）
- 重複問題: 5点
- category_id: 5点
- 人権配慮: 5点

**合計**: 100点

**合格ライン**: 90点以上

## 出力形式

### レビュー結果レポート

```markdown
# Claude レビュー結果（カテゴリ名）

## 実施日時
YYYY-MM-DD

## 対象ファイル
`filename.json`

---

## 総合評価

**判定**: ✅ 合格 / ❌ 不合格
**総合スコア**: XX/100点

---

## チェック結果詳細

### 1. 基本構造チェック（20/20点）
✅ JSON形式: 正常
✅ 必須フィールド: すべて揃っている
✅ データ型: すべて正しい

### 2. 問題数と難易度配分チェック（20/20点）
| 難易度 | 目標 | 実際 | 評価 |
|--------|------|------|------|
| 難易度1 | 20問 | 20問 | ✅ |
| 難易度2 | 20問 | 20問 | ✅ |
| 難易度3 | 20問 | 20問 | ✅ |

### 3. 問題品質チェック（XX/45点）

#### 解説の文字数（最重要）
- 平均: XXX文字
- 150文字未満: XX問（XX%）
- 150-250文字: XX問（XX%）

**最短解説の例（問題XX: XX文字）**:
```
[解説内容]
```

#### 選択肢30文字超過
- 超過件数: XX件

### 4. 内容の適切性チェック（15/15点）
✅ 重複問題: なし
✅ category_id: すべて正しい
✅ 人権配慮: 問題なし

---

## 次のステップ

### ✅ 合格の場合
1. Geminiレビューに進む
2. 最終承認
3. データベース投入

### ❌ 不合格の場合
1. Manusに修正依頼
2. 修正版のレビュー
```

## 修正依頼書の自動生成

不合格の場合、以下の内容で修正依頼書を自動生成：

1. **問題点の詳細リスト**
   - 解説150文字未満の問題番号
   - 選択肢30文字超過の問題番号
   - その他の問題

2. **具体的な修正例**
   - 良い例と悪い例の比較
   - 推奨される解説のパターン

3. **チェックリスト**
   - 納品前に確認すべき項目

## 成功例の提示

前回のレビューで「完璧」と評価された問題を参照し、同じレベルを目指すよう指示。

## 統計分析

```bash
node -e "
const fs = require('fs');
const data = JSON.parse(fs.readFileSync('file.json', 'utf8'));

// 解説の統計
const lengths = data.map(q => q.explanation.length);
const avg = lengths.reduce((a,b) => a+b) / lengths.length;
const under150 = lengths.filter(l => l < 150).length;

console.log('平均文字数:', avg.toFixed(1));
console.log('150文字未満:', under150, '問');
"
```

## ファイル保存

レビュー結果を以下に保存:
- `staff/Q/[カテゴリ名]/claude_review_result.md`
- 再レビューの場合: `staff/Q/[カテゴリ名]/再レビュー準備/レビュー結果/claude_re_review_result.md`

## 使用例

**ユーザー**: record_evaluation_questions_60.json が納品されました。評価してください
**Claude**: （このスキルを自動実行）レビューを開始します...

**ユーザー**: こちらのJSONファイルをレビューしてください
**Claude**: （このスキルを自動実行）ファイルを確認します...

## 注意事項

- 解説の文字数が最も重要な評価項目
- 150文字未満が1問でもあれば不合格
- 法令の正確性はGeminiレビューで詳細チェック
- 人権配慮の表現は厳格にチェック
- 前回の成功例を常に参照
