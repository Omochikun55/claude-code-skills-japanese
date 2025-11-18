# Troubleshooting Guide

## Skills Not Auto-Executing

### Check 1: Verify Installation

```bash
# Personal skills
ls ~/.claude/skills/

# Project skills
ls .claude/skills/
```

**Expected output:** Directory with `SKILL.md` file

### Check 2: Verify YAML Syntax

```bash
# Check the frontmatter
head -10 ~/.claude/skills/security-check/SKILL.md
```

**Expected:**
```yaml
---
name: security-check
description: ...
allowed-tools: Bash, Read, ...
---
```

**Common mistakes:**
- ❌ Using tabs instead of spaces
- ❌ Missing `---` delimiters
- ❌ Typo in field names

### Check 3: description Field

Skills need clear trigger conditions:

❌ Too vague:
```yaml
description: Security stuff
```

✅ Specific:
```yaml
description: Perform security checks. Use when user says "おはようございます" or "security check".
```

### Check 4: Working Directory

Project skills only work in their project:

```bash
# This won't work if you're in a different project
pwd  # /home/user/other-project
# review-quiz skill won't execute here

# Navigate to correct project
cd /home/user/project-with-skill
# Now review-quiz will work
```

## Permission Issues

### .env Files Not Auto-Fixed

If security-check doesn't fix permissions:

```bash
# Check current permissions
find . -name ".env" -exec ls -l {} \;

# Manual fix
chmod 600 .env
```

### Cannot Write Security Logs

```bash
# Create logs directory
mkdir -p ~/security-logs

# Check write permissions
ls -ld ~/security-logs
```

## Common Errors

### Error: "Tool X not allowed"

**Cause:** Skill tried to use a tool not in `allowed-tools`

**Solution:** Edit SKILL.md and add the tool:

```yaml
allowed-tools: Bash, Read, Write, Grep  # Add Grep
```

### Error: "File not found"

**Cause:** Skill references files that don't exist in your project

**Solution:** Customize paths in SKILL.md for your project structure

### Skills Execute Multiple Times

**Cause:** Multiple copies of same skill (personal + project)

**Solution:** 
```bash
# Remove duplicate
rm -rf ~/.claude/skills/review-quiz  # Keep only project version
```

## Getting Help

### Enable Debug Mode

Ask Claude to show more details:

```
You: Can you show me why the skill didn't execute?
Claude: (explains decision-making process)
```

### Check Skill Validity

```bash
# Validate YAML syntax
python3 -c "import yaml; yaml.safe_load(open('.claude/skills/skill-name/SKILL.md').read().split('---')[1])"
```

### Reset and Reinstall

```bash
# Backup first
cp -r .claude/skills .claude/skills.backup

# Remove and reinstall
rm -rf .claude/skills
cp -r /path/to/claude-code-skills-japanese/skills/* .claude/skills/
```

## Still Not Working?

1. Check [GitHub Issues](../README.md#support--contact)
2. Verify Claude Code is up to date
3. Try with a fresh project to isolate the issue
4. Share your SKILL.md frontmatter (without sensitive paths)

## Performance Issues

### Skills Take Too Long

Some checks (database, security) can be slow on large projects:

**Solution:** Customize to check only relevant areas:

```bash
# Instead of scanning entire home directory
find /home/user -name ".env"

# Scan only project
find . -name ".env"
```

### Too Many Skills Triggering

**Solution:** Make descriptions more specific to reduce false positives

## FAQ

**Q: Can I disable a skill temporarily?**

A: Yes, rename SKILL.md to SKILL.md.disabled

**Q: Can skills run dangerous commands?**

A: No, `allowed-tools` restricts what they can do. Review SKILL.md before installing.

**Q: Do skills work offline?**

A: Most checks work offline. Database checks need connectivity.

**Q: Can I modify skills?**

A: Yes! They're just Markdown files. Edit freely.
