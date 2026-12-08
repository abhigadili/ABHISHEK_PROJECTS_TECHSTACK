# Automated Release Workflow

## 🚀 Complete Automated Release Process

This project uses **automated changelog generation** based on your commit messages. Every commit following the [Conventional Commits](https://www.conventionalcommits.org/) format will automatically appear in the changelog when you create a release.

---

## 📝 Daily Development (Write Commits)

Use conventional commit format for ALL commits:

```bash
git commit -m "feat(Button): add loading state"
git commit -m "fix(DataGrid): resolve pagination issue"
git commit -m "docs(README): update examples"
```

**These commits will automatically:**
- ✅ Be validated by Husky hooks
- ✅ Be grouped by type in the changelog
- ✅ Appear in the next release notes

---

## 🎯 Creating a Release

### Option 1: Let standard-version decide (Recommended)

```bash
npm run release
```

**standard-version automatically determines the version bump:**
- If you have `feat:` commits → **MINOR** version bump (1.0.131 → 1.1.0)
- If you only have `fix:`, `docs:`, etc. → **PATCH** version bump (1.0.131 → 1.0.132)
- If you have commits with `BREAKING CHANGE:` or `!` → **MAJOR** version bump (1.0.131 → 2.0.0)

### Option 2: Force specific version bump

```bash
npm run release:patch   # 1.0.131 → 1.0.132
npm run release:minor   # 1.0.131 → 1.1.0
npm run release:major   # 1.0.131 → 2.0.0
```

### Option 3: Preview before releasing

```bash
npm run release:dry-run
```

Shows exactly what will happen without making any changes.

---

## 📦 Complete Release & Publish to npm

```bash
npm run publish:lib
```

**This ONE command does everything:**

1. **Build** 🏗️
   - Builds the library for distribution
   - Generates TypeScript declarations
   - Copies required files

2. **Release** 📝
   - Analyzes ALL commits since last release
   - **Automatically generates changelog** grouped by type:
     - ✨ Features
     - 🐛 Bug Fixes
     - 📚 Documentation
     - ⚡ Performance
     - ♻️ Refactoring
     - And more...
   - Bumps version in package.json
   - Creates git tag (e.g., v1.0.132)
   - Commits: `chore(release): v1.0.132`
   - Copies CHANGELOG.md to public/ for website

3. **Push to GitHub** 🚀
   - Pushes the release commit
   - Pushes the version tag
   - Makes release visible on GitHub

4. **Publish to npm** 📦
   - Publishes package to npm registry
   - Package available immediately

5. **Update Assets** 🤐
   - Updates my-app.zip with new version
   - Commits: `chore: update zip file with v1.0.132`
   - Pushes to GitHub

**Total commands needed: 1** ✅

---

## 🎨 What the Generated Changelog Looks Like

When you run `npm run release`, standard-version will **automatically** create an entry like this based on your commits:

```markdown
## [1.0.132] - 2025-11-20

### ✨ Features

- **Button**: add loading state with spinner
- **DataGrid**: implement column resize functionality

### 🐛 Bug Fixes

- **TextField**: resolve autofocus issue on mount
- **Modal**: fix close button alignment

### 📚 Documentation

- **README**: update installation instructions
- **Button**: add usage examples

### ⚡ Performance Improvements

- **Table**: optimize row rendering with React.memo
```

All of this is **generated automatically** from commits like:
- `feat(Button): add loading state with spinner`
- `fix(TextField): resolve autofocus issue on mount`
- `docs(README): update installation instructions`

---

## 🔄 Complete Workflow Example

### Day-to-day development:

```bash
# Make changes and commit using conventional format
git add src/components/Button/
git commit -m "feat(Button): add size prop (small, medium, large)"

git add src/components/TextField/
git commit -m "fix(TextField): resolve label overlap with filled variant"

git add README.md
git commit -m "docs(Button): add size prop examples"
```

### When ready to release:

```bash
# Option 1: Preview first
npm run release:dry-run

# Option 2: Just do it (one command does everything)
npm run publish:lib
```

**Done!** 🎉

The changelog is automatically generated, version is bumped, everything is committed, tagged, pushed to GitHub, and published to npm.

---

## 📊 Version Bump Rules

standard-version follows **Semantic Versioning** automatically:

| Commit Type | Version Bump | Example |
|-------------|-------------|---------|
| `fix:`, `docs:`, `style:`, `refactor:`, `perf:`, `test:`, `build:`, `ci:`, `chore:` | **PATCH** | 1.0.131 → 1.0.132 |
| `feat:` | **MINOR** | 1.0.131 → 1.1.0 |
| Any type with `!` or `BREAKING CHANGE:` | **MAJOR** | 1.0.131 → 2.0.0 |

### Examples:

```bash
# PATCH bump
git commit -m "fix(Button): resolve click handler"
git commit -m "docs(README): fix typo"

# MINOR bump
git commit -m "feat(Tooltip): add new component"

# MAJOR bump
git commit -m "feat(API)!: redesign theme structure"
# or
git commit -m "feat(API): redesign theme structure

BREAKING CHANGE: theme.colors renamed to theme.palette"
```

---

## 🎯 Key Benefits

### ✅ No Manual Changelog Editing
- Changelog is **100% automated** from commits
- No need to remember what changed
- No formatting inconsistencies

### ✅ Accurate Version History
- Every commit is accounted for
- Grouped by type automatically
- Easy to see what's in each release

### ✅ One-Command Release
- `npm run publish:lib` does everything
- No missed steps
- No manual Git operations

### ✅ Enforced Commit Standards
- Husky hooks validate format
- Helpful error messages
- Team consistency

---

## 🚨 Important Notes

1. **Use Conventional Commits Format**
   - Required for automatic changelog generation
   - Validated by commit hooks
   - Get helpful examples if you make a mistake

2. **Don't Edit CHANGELOG.md Manually**
   - It's auto-generated
   - Manual edits will be overwritten
   - Let standard-version handle it

3. **Review Before Publishing**
   - Use `npm run release:dry-run` to preview
   - Check the generated changelog
   - Verify version bump is correct

4. **Git Push is Automatic**
   - No need to manually push commits/tags
   - Happens as part of `npm run publish:lib`
   - Ensures nothing is forgotten

---

## 📚 Documentation

For more details, see:
- `CHANGELOG_SYSTEM.md` - Complete documentation
- `COMMIT_MESSAGE_GUIDE.md` - Quick reference
- `CHANGELOG.md` - Generated changelog

---

## 🆘 Troubleshooting

### "No commits found since last release"

**Cause:** No conventional commits since last tag

**Solution:** Make sure you have commits with proper format:
```bash
git commit -m "feat(Component): add feature"
```

### "npm publish failed"

**Cause:** Already published this version or not logged in

**Solution:**
```bash
npm login
# or if version exists, create new commits and run release again
```

### "Git push failed"

**Cause:** Remote branch protection or conflicts

**Solution:** Check branch protection rules and pull latest changes first

---

**Happy Releasing!** 🎉
