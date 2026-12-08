module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // Type enum - specify allowed types
    'type-enum': [
      2,
      'always',
      [
        'feat',     // New feature
        'fix',      // Bug fix
        'docs',     // Documentation
        'style',    // Formatting, missing semicolons, etc
        'refactor', // Code restructuring
        'perf',     // Performance improvements
        'test',     // Adding tests
        'build',    // Build system or dependencies
        'ci',       // CI/CD changes
        'chore',    // Other changes
        'revert',   // Revert a previous commit
      ],
    ],
    // Subject case - allow any case
    'subject-case': [0],
    // Header max length
    'header-max-length': [2, 'always', 100],
    // Body max line length
    'body-max-line-length': [2, 'always', 100],
    // Scope case - lowercase
    'scope-case': [2, 'always', 'lower-case'],
  },
  prompt: {
    questions: {
      type: {
        description: "Select the type of change you're committing",
        enum: {
          feat: {
            description: '✨ A new feature or component',
            title: 'Features',
            emoji: '✨',
          },
          fix: {
            description: '🐛 A bug fix',
            title: 'Bug Fixes',
            emoji: '🐛',
          },
          docs: {
            description: '📚 Documentation only changes',
            title: 'Documentation',
            emoji: '📚',
          },
          style: {
            description: '💄 Code style changes (formatting, semicolons, etc)',
            title: 'Styles',
            emoji: '💄',
          },
          refactor: {
            description: '♻️  Code refactoring without feature or bug changes',
            title: 'Code Refactoring',
            emoji: '♻️',
          },
          perf: {
            description: '⚡ Performance improvements',
            title: 'Performance Improvements',
            emoji: '⚡',
          },
          test: {
            description: '✅ Adding or updating tests',
            title: 'Tests',
            emoji: '✅',
          },
          build: {
            description: '🏗️  Build system or dependency changes',
            title: 'Builds',
            emoji: '🏗️',
          },
          ci: {
            description: '👷 CI/CD configuration changes',
            title: 'Continuous Integrations',
            emoji: '👷',
          },
          chore: {
            description: '🔧 Other changes (no src or test files)',
            title: 'Chores',
            emoji: '🔧',
          },
          revert: {
            description: '⏪ Revert a previous commit',
            title: 'Reverts',
            emoji: '⏪',
          },
        },
      },
      scope: {
        description: 'What is the scope of this change (component, area, or feature)?',
      },
      subject: {
        description: 'Write a short, imperative tense description of the change',
      },
      body: {
        description: 'Provide a longer description of the change (optional)',
      },
      isBreaking: {
        description: 'Are there any breaking changes?',
      },
      breakingBody: {
        description: 'A BREAKING CHANGE commit requires a body. Please enter a description',
      },
      breaking: {
        description: 'Describe the breaking changes',
      },
      isIssueAffected: {
        description: 'Does this change affect any open issues?',
      },
      issuesBody: {
        description: 'If issues are closed, the commit requires a body. Please enter a description',
      },
      issues: {
        description: 'Add issue references (e.g., "fix #123", "re #456")',
      },
    },
  },
};
