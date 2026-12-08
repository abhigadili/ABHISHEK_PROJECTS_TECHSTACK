# Changelog System Implementation Guide

**Date:** 2025-01-20
**Status:** ✅ Complete

---

## 🎯 What Was Implemented

This document describes the **automated changelog system** that was implemented for the RDS design system. The system uses **Conventional Commits** for commit message formatting and **standard-version** for automated changelog generation.

---

## 📦 Components Installed

### Dependencies Added
```json
{
  "devDependencies": {
    "husky": "9.1.7",
    "standard-version": "9.5.0",
    "@commitlint/cli": "20.1.0",
    "@commitlint/config-conventional": "20.0.0"
  }
}
```

### What Each Package Does

- **husky** - Git hooks manager (enforces commit message format)
- **standard-version** - Automated versioning and changelog generation
- **@commitlint/cli** - Validates commit messages against rules
- **@commitlint/config-conventional** - Conventional Commits rules preset

---

## 🔧 Configuration Files Created

### 1. `.husky/commit-msg` - Commit Message Validation Hook
Validates every commit message against conventional commits format.

**Location:** `.husky/commit-msg`

**What it does:** Runs commitlint to check if your commit message follows the required format before allowing the commit.

### 2. `.husky/prepare-commit-msg` - Helpful Commit Hints
Shows a helpful template in your commit message editor with examples and format guidelines.

**Location:** `.husky/prepare-commit-msg`

**What it does:** When you run `git commit`, you'll see a comprehensive guide showing:
- Required format: `<type>(<scope>): <subject>`
- Available types (feat, fix, docs, etc.)
- Examples of good commit messages
- How to mark breaking changes

### 3. `commitlint.config.cjs` - Commit Message Rules
Defines the rules for commit message validation.

**Location:** `commitlint.config.cjs`

**Allowed commit types:**
- `feat` - ✨ New feature
- `fix` - 🐛 Bug fix
- `docs` - 📚 Documentation
- `style` - 💄 Code style/formatting
- `refactor` - ♻️ Code refactoring
- `perf` - ⚡ Performance improvements
- `test` - ✅ Tests
- `build` - 🏗️ Build system/dependencies
- `ci` - 👷 CI/CD changes
- `chore` - 🔧 Other changes

### 4. `.versionrc.json` - Standard-Version Configuration
Configures how standard-version generates the changelog.

**Location:** `.versionrc.json`

**Features:**
- Custom section headers with emojis
- Grouped changes by type
- Custom commit message format for releases
- Pre/post hooks for build and formatting

---

## 📝 Files Created

### 1. `CHANGELOG.md`
The main changelog file that gets automatically updated.

**Location:** `CHANGELOG.md` (root) and `public/CHANGELOG.md` (for web)

**Structure:**
```markdown
# Changelog

## [1.0.131] - 2025-01-20
### ✨ Features
- New feature description

### 🐛 Bug Fixes
- Bug fix description
```

### 2. `src/utils/changelogParser.ts`
Utility functions to parse CHANGELOG.md into structured data.

**Exports:**
- `parseChangelog()` - Parses markdown into structured format
- `filterChangelog()` - Filters changelog by search query
- `groupVersionsByYear()` - Groups versions by year
- `getLatestVersion()` - Gets the most recent version
- `hasBreakingChanges()` - Checks if version has breaking changes

**Types:**
```typescript
interface ChangelogVersion {
  version: string;
  date: string;
  sections: ChangelogEntry[];
  rawContent: string;
  isUnreleased?: boolean;
}

interface ChangelogEntry {
  type: string;
  emoji: string;
  title: string;
  items: string[];
}
```

### 3. `src/pages/Changelog.tsx`
React component that displays the changelog in the documentation site.

**Features:**
- 🔍 Search functionality
- 📅 Grouped by year
- 🏷️ Latest version badge
- ⚠️ Breaking changes indicator
- 🔗 Links to npm packages
- 📱 Responsive design

**Route:** `/docs/changelog`

---

## 🎨 UI Integration

### Navigation
The Changelog link was added to the documentation navigation:

**File:** `src/components/DocNavigation.tsx`

**Location:** Bottom of main navigation, after "Development" section

**Icon:** `BookOpen` from lucide-react

### Routing
Added route for changelog page:

**File:** `src/App.tsx`

**Route:**
```tsx
<Route path="/docs/changelog" element={<Changelog />} />
```

---

## 🚀 How to Use

### For Developers (Making Commits)

#### 1. Write commits using Conventional Commits format:

```bash
# Examples:
git commit -m "feat(Button): add loading state with spinner"
git commit -m "fix(DataGrid): resolve pagination reset on filter change"
git commit -m "docs(README): update installation instructions"
git commit -m "refactor(theme): simplify color token structure"
```

#### 2. Commit message format:

```
<type>(<scope>): <subject>

[optional body]

[optional footer]
```

**Parts:**
- **type** - Required: feat, fix, docs, etc.
- **scope** - Optional: component name or area affected
- **subject** - Required: short description (lowercase, no period at end)
- **body** - Optional: detailed explanation
- **footer** - Optional: breaking changes, issue references

#### 3. Breaking changes:

```bash
# Option 1: Add ! after type/scope
git commit -m "feat(API)!: redesign Button props structure"

# Option 2: Add BREAKING CHANGE in footer
git commit -m "feat(API): redesign Button props

BREAKING CHANGE: variant prop renamed to appearance"
```

#### 4. Validation:

If your commit message doesn't follow the format, the commit will be **rejected** with a helpful error message.

### For Maintainers (Creating Releases)

#### 1. Create a new release (automatic version bump):

```bash
# Patch release (1.0.131 → 1.0.132)
npm run release

# or explicitly:
npm run release:patch

# Minor release (1.0.131 → 1.1.0)
npm run release:minor

# Major release (1.0.131 → 2.0.0)
npm run release:major
```

**What `npm run release` does automatically:**
1. 📝 Analyzes ALL commits since last release using conventional commits
2. 🔢 Determines version bump (patch, minor, or major based on commits)
3. 📄 **Automatically generates CHANGELOG.md** with grouped changes by type
4. 📦 Updates package.json version
5. 🏷️ Creates git tag (e.g., v1.0.132)
6. 💾 Commits changes with message: `chore(release): v1.0.132`
7. 📋 Copies CHANGELOG.md to public/CHANGELOG.md for the website
8. ➕ Stages the public changelog for commit

**Changelog is generated automatically from your commits!** No manual editing needed.

#### 2. Preview release without making changes:

```bash
npm run release:dry-run
```

This shows what would happen without actually making any changes.

#### 3. Publish to npm (Complete Workflow):

```bash
# Build, release, and publish in one command
npm run publish:lib
```

**What `npm run publish:lib` does automatically:**
1. 🏗️ Builds the library (`npm run build:lib`)
2. 📝 Creates release with **auto-generated changelog** (`npm run release`)
3. 🚀 Pushes commit and tags to GitHub (`git push --follow-tags`)
4. 📦 Publishes to npm (`npm publish`)
5. 🤐 Updates zip file with new version (`npm run update-zip`)
6. 💾 Commits zip file with proper conventional commit message
7. 🚀 Pushes zip file commit to GitHub

**Everything is automated!** Just run one command and the entire release process completes, including:
- ✅ Automatic changelog generation from commits
- ✅ Version bump
- ✅ Git tagging
- ✅ npm publishing
- ✅ Website changelog update
- ✅ Git pushing

---

## 📖 Accessing the Changelog

### In Documentation Site

Navigate to: `/docs/changelog` or click "Changelog" in the sidebar

**Features:**
- Search across all versions
- Filter by version, date, or content
- Quick links to npm packages
- Visual indicators for latest version and breaking changes

### In Repository

View the raw markdown file: `CHANGELOG.md` in the root directory

### On npm

Each version tag links to the package on npm:
`https://www.npmjs.com/package/@lm-org/rds/v/1.0.131`

---

## 🎯 Commit Message Examples

### Features
```bash
feat(TextField): add password strength indicator
feat(theme): add dark mode color variants
feat(DataGrid): implement virtual scrolling
```

### Bug Fixes
```bash
fix(Button): resolve click event bubbling issue
fix(Modal): prevent body scroll when open
fix(Select): correct dropdown positioning in small containers
```

### Documentation
```bash
docs(Button): add usage examples
docs(README): update contributing guidelines
docs(CHANGELOG): add v1.0.131 baseline entry
```

### Refactoring
```bash
refactor(Table): extract column logic into hooks
refactor(theme): consolidate color token definitions
```

### Performance
```bash
perf(DataGrid): optimize row rendering with memoization
perf(icons): lazy load icon components
```

### Tests
```bash
test(Button): add accessibility tests
test(TextField): add validation edge cases
```

### Build/Deps
```bash
build(deps): upgrade React to v19
build(vite): update build configuration
```

### CI/CD
```bash
ci(actions): add automated release workflow
ci(tests): enable parallel test execution
```

---

## 🔍 Troubleshooting

### Commit Message Validation Failed

**When you see validation errors**, the commit hook automatically displays:
- 📝 The required format
- 📌 Complete list of valid types with descriptions
- ✅ Real-world examples
- 💡 Tips for writing good commits

**Example error output:**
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
  [... full list shown ...]

✅ VALID EXAMPLES:
  feat(Button): add loading state with spinner
  fix(DataGrid): resolve pagination reset on filter
  [... more examples ...]
```

### Common Issues

#### Commit is rejected with "subject may not be empty"
**Problem:** Missing subject after the colon

**Solution:**
```bash
# ❌ Wrong
git commit -m "feat(Button):"

# ✅ Correct
git commit -m "feat(Button): add loading state"
```

#### Commit is rejected with "type must be one of..."
**Problem:** Using an invalid type

**Solution:** Use one of the allowed types (full list shown in error output):
- feat, fix, docs, style, refactor, perf, test, build, ci, chore, revert

### I need to bypass the commit hook temporarily
**⚠️ Not recommended**, but if absolutely necessary:
```bash
git commit -m "emergency fix" --no-verify
```

### Release script fails during build
**Problem:** Tests or build failing

**Solution:** Fix the failing tests/build before running release:
```bash
npm test
npm run build:lib
```

### CHANGELOG.md has conflicts after merge
**Problem:** Multiple releases on different branches

**Solution:**
1. Resolve conflicts manually
2. Ensure versions are in descending order (newest first)
3. Commit the resolved changelog

---

## 📊 Workflow Example

### Complete release workflow:

```bash
# 1. Make changes and commit using conventional commits
git commit -m "feat(Button): add size variants (small, medium, large)"
git commit -m "fix(TextField): resolve autofocus issue on mount"
git commit -m "docs(Button): add size variant examples"

# 2. Preview what the release would look like
npm run release:dry-run

# 3. Create the release (auto-generates changelog)
npm run release

# Output:
# ✔ bumping version in package.json from 1.0.131 to 1.0.132
# ✔ outputting changes to CHANGELOG.md
# ✔ committing package.json and CHANGELOG.md
# ✔ tagging release v1.0.132

# 4. Push to remote
git push --follow-tags origin develop

# 5. Publish to npm (includes build)
npm run publish:lib
```

---

## 🎓 Learning Resources

- [Conventional Commits](https://www.conventionalcommits.org/)
- [Semantic Versioning](https://semver.org/)
- [Keep a Changelog](https://keepachangelog.com/)
- [standard-version Documentation](https://github.com/conventional-changelog/standard-version)
- [commitlint Documentation](https://commitlint.js.org/)

---

## ✅ Checklist for Contributors

Before committing:
- [ ] My commit message follows conventional commits format
- [ ] I used the correct type (feat, fix, docs, etc.)
- [ ] I included a scope if applicable (component/area name)
- [ ] My subject line is concise and descriptive
- [ ] I marked breaking changes with `!` or `BREAKING CHANGE:`

Before releasing:
- [ ] All tests pass (`npm test`)
- [ ] Build succeeds (`npm run build:lib`)
- [ ] I ran dry-run to preview changes (`npm run release:dry-run`)
- [ ] CHANGELOG.md looks correct
- [ ] Version bump is appropriate (patch, minor, or major)

After releasing:
- [ ] Pushed commits and tags to remote
- [ ] Verified package published to npm
- [ ] Updated documentation if needed
- [ ] Announced release to team/users

---

## 🔮 Future Enhancements (Optional)

### Potential Improvements
1. **Automated GitHub Releases** - Create GitHub releases automatically
2. **Release Notes Generator** - Generate formatted release notes
3. **Breaking Changes Dashboard** - Dedicated page for breaking changes
4. **Version Comparison** - Side-by-side diff of versions
5. **RSS Feed** - Subscribe to changelog updates
6. **Migration Guides** - Auto-generate migration guides for major versions

### GitHub Actions Integration (Example)
```yaml
# .github/workflows/release.yml
name: Release
on:
  push:
    branches: [main]
jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: npm ci
      - run: npm test
      - run: npm run release
      - run: git push --follow-tags origin main
      - run: npm publish
```

---

**End of Guide**
