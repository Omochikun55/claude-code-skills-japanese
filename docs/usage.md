# Usage Guide

## How Skills Work

Claude Code Skills are **model-driven** and execute automatically—no commands to memorize!

### Auto-execution Examples

#### security-check

```
You: おはようございます
Claude: (auto-executes) Running daily security audit...
        ✅ Login history: No issues
        ✅ Network: Normal
        ⚠️ Fixed 3 .env file permissions to 600
```

#### review-quiz

```
You: Please review questions_60.json
Claude: (auto-executes) Starting quality review...
        📊 Total score: 85/100
        ❌ Failed: 15 questions under 150 chars
        📝 Generating correction request...
```

#### db-schema-check

```
You: I just ran migrations, please verify schema
Claude: (auto-executes) Checking database consistency...
        ✅ 41 tables verified
        ✅ All foreign keys indexed
        ⚠️ 2 tables missing RLS policies
```

## Natural Language Triggers

Skills respond to natural language—just describe what you need:

| Skill | Trigger Examples |
|-------|-----------------|
| security-check | "おはようございます", "security check", "daily audit" |
| review-quiz | "review this JSON", "evaluate questions", "納品されました" |
| db-schema-check | "verify schema", "check database", "マイグレーション実行しました" |

## Best Practices

### 1. Use Natural Language

Don't memorize commands—just speak naturally:

✅ Good:
- "Can you check security?"
- "Review this file"
- "スキーマを確認してください"

❌ Not needed:
- `/security-check`
- `@skill review-quiz`

### 2. Provide Context

Skills work better with context:

✅ "I just updated the schema, please verify"
✅ "This JSON was delivered from the vendor, can you review it?"
✅ "おはようございます（Claude detects morning greeting）"

### 3. Let Claude Decide

Trust Claude to pick the right skill based on your request.

## Scope Rules

### Personal Skills (~/.claude/skills/)

Available **everywhere**:
- security-check works in any directory
- Always runs when you say "おはようございます"

### Project Skills (.claude/skills/)

Available **only in that project**:
- review-quiz only runs in the project with `.claude/skills/review-quiz/`
- db-schema-check only in projects with that skill

## Advanced Usage

### Customizing Trigger Words

Edit the `description` field in SKILL.md:

```yaml
description: ... Use when user says "X" or "Y" or mentions "Z"
```

### Combining Skills

Skills can work together:

```
You: Good morning! I also updated the database yesterday.
Claude: 
  1. (security-check) Running daily audit...
  2. (db-schema-check) Verifying yesterday's changes...
```

## Next Steps

- Customize skills for your project needs
- Create your own skills (copy existing ones as templates)
- Share improvements via pull requests!
