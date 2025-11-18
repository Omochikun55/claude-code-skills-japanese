# Installation Guide

## Quick Start

### For Personal Skills (Global)

Personal skills are available across all projects:

```bash
# Create personal skills directory
mkdir -p ~/.claude/skills

# Install security-check skill
cp -r skills/security-check ~/.claude/skills/

# Verify installation
ls ~/.claude/skills/security-check/SKILL.md
```

### For Project Skills (Project-specific)

Project skills are only available within the project directory:

```bash
# Navigate to your project
cd your-project

# Create project skills directory
mkdir -p .claude/skills

# Install skills
cp -r /path/to/claude-code-skills-japanese/skills/review-quiz .claude/skills/
cp -r /path/to/claude-code-skills-japanese/skills/db-schema-check .claude/skills/

# Add to version control
git add .claude/skills/
git commit -m "feat: Add Claude Code skills for automation"
```

### Team Distribution

The easiest way to share skills with your team:

```bash
# As maintainer
git add .claude/skills/
git commit -m "feat: Add automation skills"
git push

# As team member
git pull  # Skills are automatically available!
```

## Verification

To verify skills are installed correctly:

```bash
# List personal skills
ls ~/.claude/skills/

# List project skills (run in project directory)
ls .claude/skills/
```

## Next Steps

- Read [Usage Guide](usage.md) to learn how skills auto-execute
- Check [README.md](../README.md) for detailed skill descriptions
- See [Troubleshooting](troubleshooting.md) if skills don't execute
