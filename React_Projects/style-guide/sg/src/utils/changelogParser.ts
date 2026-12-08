/**
 * Changelog Parser Utility
 *
 * Parses CHANGELOG.md file and converts it into structured data
 * for display in the documentation site.
 */

export interface ChangelogEntry {
  type: string;
  emoji: string;
  title: string;
  items: string[];
}

export interface ChangelogVersion {
  version: string;
  date: string;
  sections: ChangelogEntry[];
  rawContent: string;
  isUnreleased?: boolean;
}

export interface ParsedChangelog {
  versions: ChangelogVersion[];
  header: string;
}

/**
 * Maps type prefixes to emoji and full titles
 */
const TYPE_MAP: Record<string, { emoji: string; title: string }> = {
  'features': { emoji: '✨', title: 'Features' },
  'feat': { emoji: '✨', title: 'Features' },
  'bug fixes': { emoji: '🐛', title: 'Bug Fixes' },
  'fix': { emoji: '🐛', title: 'Bug Fixes' },
  'fixes': { emoji: '🐛', title: 'Bug Fixes' },
  'performance': { emoji: '⚡', title: 'Performance Improvements' },
  'perf': { emoji: '⚡', title: 'Performance Improvements' },
  'refactoring': { emoji: '♻️', title: 'Code Refactoring' },
  'refactor': { emoji: '♻️', title: 'Code Refactoring' },
  'documentation': { emoji: '📚', title: 'Documentation' },
  'docs': { emoji: '📚', title: 'Documentation' },
  'styles': { emoji: '💄', title: 'Styles' },
  'style': { emoji: '💄', title: 'Styles' },
  'tests': { emoji: '✅', title: 'Tests' },
  'test': { emoji: '✅', title: 'Tests' },
  'build system': { emoji: '🏗️', title: 'Build System' },
  'build': { emoji: '🏗️', title: 'Build System' },
  'ci/cd': { emoji: '👷', title: 'CI/CD' },
  'ci': { emoji: '👷', title: 'CI/CD' },
  'chores': { emoji: '🔧', title: 'Chores' },
  'chore': { emoji: '🔧', title: 'Chores' },
  'internal': { emoji: '🔧', title: 'Internal' },
  'breaking changes': { emoji: '⚠️', title: 'Breaking Changes' },
  'security': { emoji: '🔒', title: 'Security' },
  'deprecated': { emoji: '⚠️', title: 'Deprecated' },
  'removed': { emoji: '🗑️', title: 'Removed' },
};

/**
 * Extracts type information from a section header
 */
function extractTypeInfo(header: string): { emoji: string; title: string; type: string } {
  // Remove markdown heading symbols and trim
  const cleanHeader = header.replace(/^#+\s*/, '').trim();

  // Check if header already has an emoji
  const emojiMatch = cleanHeader.match(/^([\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}])\s*(.+)$/u);

  if (emojiMatch) {
    const [, emoji, title] = emojiMatch;
    const type = title.toLowerCase().replace(/\s+/g, '-');
    return { emoji, title, type };
  }

  // Try to match against known types
  const lowerHeader = cleanHeader.toLowerCase();
  for (const [key, value] of Object.entries(TYPE_MAP)) {
    if (lowerHeader.includes(key)) {
      return { ...value, type: key };
    }
  }

  // Default fallback
  return {
    emoji: '📝',
    title: cleanHeader,
    type: cleanHeader.toLowerCase().replace(/\s+/g, '-'),
  };
}

/**
 * Parses a version section from the changelog
 */
function parseVersionSection(content: string): ChangelogVersion | null {
  // Match version header formats (supports both ## and ### headers):
  // 1. ## [version] - date (manual format)
  // 2. ## [version](link) (date) (standard-version format)
  // 3. ### [version](link) (date) (standard-version default format)
  // 4. ## [Unreleased]
  const versionMatch = content.match(/^#{2,3}\s+\[([^\]]+)\](?:\([^)]+\))?\s*(?:[-\(]\s*(.+?)(?:\))?)?$/m);

  if (!versionMatch) {
    return null;
  }

  const version = versionMatch[1];
  let date = versionMatch[2]?.trim() || '';

  // Remove trailing parenthesis if present (from standard-version format)
  date = date.replace(/\)$/, '').trim();

  const isUnreleased = version.toLowerCase() === 'unreleased';

  // Split content into sections (### headers, but NOT version headers like ### [version])
  const sections: ChangelogEntry[] = [];
  // Match ### headers that are NOT version markers (don't start with [)
  const sectionRegex = /###\s+(?!\[)(.+?)(?=\n###|\n##|$)/gs;
  let sectionMatch;

  while ((sectionMatch = sectionRegex.exec(content)) !== null) {
    const sectionHeader = sectionMatch[1].split('\n')[0].trim();
    const sectionContent = sectionMatch[1].substring(sectionHeader.length).trim();

    const typeInfo = extractTypeInfo(sectionHeader);

    // Extract list items
    const items: string[] = [];
    const lines = sectionContent.split('\n');

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith('-') || trimmed.startsWith('*')) {
        // Remove list marker and trim
        const item = trimmed.replace(/^[-*]\s+/, '').trim();
        if (item) {
          items.push(item);
        }
      } else if (trimmed && items.length > 0) {
        // Continuation of previous item
        items[items.length - 1] += ' ' + trimmed;
      }
    }

    if (items.length > 0) {
      sections.push({
        type: typeInfo.type,
        emoji: typeInfo.emoji,
        title: typeInfo.title,
        items,
      });
    }
  }

  return {
    version,
    date,
    sections,
    rawContent: content,
    isUnreleased,
  };
}

/**
 * Main parser function
 */
export function parseChangelog(markdownContent: string): ParsedChangelog {
  // Split by version headers (supports both ## and ### headers)
  const parts = markdownContent.split(/(?=^#{2,3}\s+\[)/m);

  // First part is the header (before any version)
  const header = parts[0]?.trim() || '';

  // Parse each version section
  const versions: ChangelogVersion[] = [];

  for (let i = 1; i < parts.length; i++) {
    const versionData = parseVersionSection(parts[i]);
    if (versionData) {
      versions.push(versionData);
    }
  }

  return {
    header,
    versions,
  };
}

/**
 * Filters changelog versions by search query
 */
export function filterChangelog(
  versions: ChangelogVersion[],
  searchQuery: string
): ChangelogVersion[] {
  if (!searchQuery.trim()) {
    return versions;
  }

  const query = searchQuery.toLowerCase();

  return versions
    .map((version) => {
      // Check if version number or date matches
      if (
        version.version.toLowerCase().includes(query) ||
        version.date.toLowerCase().includes(query)
      ) {
        return version;
      }

      // Filter sections that match
      const matchingSections = version.sections
        .map((section) => {
          // Check if section title matches
          if (section.title.toLowerCase().includes(query)) {
            return section;
          }

          // Filter items that match
          const matchingItems = section.items.filter((item) =>
            item.toLowerCase().includes(query)
          );

          if (matchingItems.length > 0) {
            return { ...section, items: matchingItems };
          }

          return null;
        })
        .filter((section): section is ChangelogEntry => section !== null);

      if (matchingSections.length > 0) {
        return { ...version, sections: matchingSections };
      }

      return null;
    })
    .filter((version): version is ChangelogVersion => version !== null);
}

/**
 * Groups versions by year
 */
export function groupVersionsByYear(versions: ChangelogVersion[]): Record<string, ChangelogVersion[]> {
  const grouped: Record<string, ChangelogVersion[]> = {};

  for (const version of versions) {
    if (version.isUnreleased) {
      if (!grouped['Unreleased']) {
        grouped['Unreleased'] = [];
      }
      grouped['Unreleased'].push(version);
      continue;
    }

    const year = version.date ? new Date(version.date).getFullYear().toString() : 'Unknown';

    if (!grouped[year]) {
      grouped[year] = [];
    }
    grouped[year].push(version);
  }

  return grouped;
}

/**
 * Gets the latest version
 */
export function getLatestVersion(versions: ChangelogVersion[]): ChangelogVersion | null {
  const released = versions.filter((v) => !v.isUnreleased);
  return released.length > 0 ? released[0] : null;
}

/**
 * Checks if a version has breaking changes
 */
export function hasBreakingChanges(version: ChangelogVersion): boolean {
  return version.sections.some(
    (section) =>
      section.type === 'breaking-changes' ||
      section.title.toLowerCase().includes('breaking')
  );
}
