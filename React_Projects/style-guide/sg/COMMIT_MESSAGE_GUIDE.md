# Commit Message Quick Reference

## Format
```
<type>(<scope>): <subject>
```

## Types
| Type | When to Use | Example |
|------|-------------|---------|
| **feat** | New feature or component | `feat(Button): add loading state` |
| **fix** | Bug fix | `fix(DataGrid): resolve pagination reset` |
| **docs** | Documentation changes | `docs(README): update installation steps` |
| **style** | Code formatting (not visual styling) | `style: fix indentation in Button component` |
| **refactor** | Code restructuring | `refactor(theme): consolidate color tokens` |
| **perf** | Performance improvement | `perf(Table): optimize row rendering` |
| **test** | Add or update tests | `test(Button): add accessibility tests` |
| **build** | Build system or dependencies | `build(deps): upgrade React to v19` |
| **ci** | CI/CD changes | `ci: add automated release workflow` |
| **chore** | Other changes | `chore: update .gitignore` |

## Scope (Optional)
Component name, area, or feature affected:
- `Button`, `TextField`, `DataGrid`
- `theme`, `docs`, `deps`

## Breaking Changes

### Option 1: Use `!`
```bash
git commit -m "feat(API)!: redesign Button props"
```

### Option 2: Use footer
```bash
git commit -m "feat(API): redesign Button props

BREAKING CHANGE: variant prop renamed to appearance"
```

## Real Examples

### ✅ Good Examples
```bash
feat(Button): add size variants (small, medium, large)
fix(TextField): resolve autofocus issue on mount
docs(Button): add usage examples to documentation
refactor(Table): extract column logic into hooks
perf(DataGrid): optimize rendering with virtualization
test(Checkbox): add keyboard navigation tests
build(deps): upgrade MUI to v7.2.0
style: fix trailing whitespace in files
```

### ❌ Bad Examples
```bash
# Too vague
fix: bug fix

# Not following format
Added new button styles

# Using wrong type
feature: add loading state

# Missing subject
feat(Button):

# Period at end of subject
feat(Button): add loading state.

# Subject not imperative mood
feat(Button): adds loading state
```

## Commands

```bash
# Make a commit (will show helpful template)
git commit

# Create a release (patch version)
npm run release

# Create minor release
npm run release:minor

# Create major release
npm run release:major

# Preview without making changes
npm run release:dry-run

# Build, release, and publish
npm run publish:lib
```

## Need Help?
- **Commit validation errors show helpful examples automatically**
- Commit hooks will show full guidelines when you run `git commit`
- See `CHANGELOG_SYSTEM.md` for complete documentation
- Visit https://www.conventionalcommits.org/

## What Happens on Invalid Commits?

When your commit message doesn't follow the format, you'll see:
- ❌ The specific validation error from commitlint
- 📝 Required format explanation
- 📌 List of all valid types with descriptions
- ✅ Real examples of correct commit messages
- 💡 Tips for writing good commit messages

**Example output:**
```
⧗   input: Add Development section and Changelog
✖   subject may not be empty [subject-empty]
✖   type may not be empty [type-empty]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📝 COMMIT MESSAGE FORMAT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Required format: <type>(<scope>): <subject>

📌 VALID TYPES:
  feat      - ✨ New feature or component
  fix       - 🐛 Bug fix
  ...

✅ VALID EXAMPLES:
  feat(Button): add loading state with spinner
  fix(DataGrid): resolve pagination reset on filter
  ...
```
