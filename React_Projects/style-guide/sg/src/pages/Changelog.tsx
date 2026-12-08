import {
  BookOpen,
  Calendar,
  AlertTriangle,
  Search,
  Package,
  ExternalLink,
} from 'lucide-react';
import React, { useState, useEffect } from 'react';

import { Card } from '../components/common/Card/Card';
import { TextField } from '../components/common/TextField/TextField';
import { Chip } from '../components/common/Chip/Chip';
import { Badge } from '../components/common/Badge/Badge';
import { PageHeader } from '../components/PageHeader';
import {
  parseChangelog,
  filterChangelog,
  groupVersionsByYear,
  getLatestVersion,
  hasBreakingChanges,
  type ChangelogVersion,
  type ChangelogEntry,
} from '../utils/changelogParser';

/**
 * Parses a changelog item to extract scope and message, removing commit hashes
 * Formats: "**scope:** message ([hash](link))" or "message ([hash](link))"
 */
function parseChangelogItem(item: string): { scope?: string; message: string } {
  // Remove commit hash and link at the end: ([hash](link))
  let cleanItem = item.replace(/\s*\(\[[a-f0-9]+\]\([^)]+\)\)\s*$/i, '').trim();

  // Extract scope from **scope:** format
  const scopeMatch = cleanItem.match(/^\*\*([^*]+):\*\*\s*(.+)$/);
  if (scopeMatch) {
    return {
      scope: scopeMatch[1],
      message: scopeMatch[2].trim(),
    };
  }

  // No scope found, return the whole message
  return { message: cleanItem };
}

const Changelog: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [changelog, setChangelog] = useState<ChangelogVersion[]>([]);
  const [filteredChangelog, setFilteredChangelog] = useState<ChangelogVersion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load and parse changelog
  useEffect(() => {
    const loadChangelog = async () => {
      try {
        setLoading(true);
        const response = await fetch('/CHANGELOG.md');

        if (!response.ok) {
          throw new Error('Failed to load changelog');
        }

        const markdownContent = await response.text();
        const parsed = parseChangelog(markdownContent);

        setChangelog(parsed.versions);
        setFilteredChangelog(parsed.versions);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        console.error('Error loading changelog:', err);
      } finally {
        setLoading(false);
      }
    };

    loadChangelog();
  }, []);

  // Filter changelog when search query changes
  useEffect(() => {
    if (searchQuery.trim()) {
      const filtered = filterChangelog(changelog, searchQuery);
      setFilteredChangelog(filtered);
    } else {
      setFilteredChangelog(changelog);
    }
  }, [searchQuery, changelog]);

  const latestVersion = getLatestVersion(changelog);
  const groupedVersions = groupVersionsByYear(filteredChangelog);
  const years = Object.keys(groupedVersions).sort((a, b) => {
    if (a === 'Unreleased') return -1;
    if (b === 'Unreleased') return 1;
    return parseInt(b) - parseInt(a);
  });

  const renderSection = (section: ChangelogEntry) => (
    <div key={section.type} className="mb-6">
      <h4 className="text-title-large font-semibold text-[--md-sys-color-on-surface] mb-4 flex items-center gap-2">
        <span>{section.emoji}</span>
        <span>{section.title}</span>
      </h4>
      <ul className="space-y-3 ml-2">
        {section.items.map((item, idx) => {
          const parsed = parseChangelogItem(item);
          return (
            <li
              key={idx}
              className="flex items-center gap-3 text-[--md-sys-color-on-surface] leading-relaxed"
            >
              <span className="text-[--md-sys-color-primary] flex-shrink-0 text-lg leading-none">•</span>
              <div className="flex-1 min-w-0 flex items-center flex-wrap gap-2">
                {parsed.scope && (
                  <span className="inline-flex items-center px-2 py-1 rounded text-label-small font-medium bg-[--md-sys-color-secondary-container] text-[--md-sys-color-on-secondary-container]">
                    {parsed.scope}
                  </span>
                )}
                <span className="text-[--md-sys-color-on-surface]">
                  {parsed.message}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );

  const renderVersion = (version: ChangelogVersion) => {
    const isBreaking = hasBreakingChanges(version);

    return (
      <Card
        key={version.version}
        id={`version-${version.version}`}
        className="p-6 scroll-mt-4"
      >
        <div className="flex items-start justify-between gap-4 mb-6">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <Package className="w-6 h-6 text-[--md-sys-color-primary] flex-shrink-0 mt-1" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center flex-wrap gap-2 mb-2">
                <h3 className="text-2xl font-bold text-[--md-sys-color-on-surface] mr-2">
                  {version.isUnreleased ? 'Unreleased' : `v${version.version}`}
                </h3>

                {version.version === latestVersion?.version && !version.isUnreleased && (
                  <Badge
                    color="primary"
                    badgeContent="Latest"
                    sx={{
                      "& .MuiBadge-badge": {
                        position: "static",
                        transform: "none",
                        marginLeft: "0.25rem",
                      },
                    }}
                  />
                )}

                {isBreaking && (
                  <Chip
                    label="Breaking Changes"
                    color="warning"
                    size="small"
                    icon={<AlertTriangle className="w-4 h-4" />}
                  />
                )}
              </div>

              {version.date && (
                <div className="flex items-center gap-2 text-[--md-sys-color-on-surface-variant] mt-1">
                  <Calendar className="w-4 h-4" />
                  <span className="text-body-small">{version.date}</span>
                </div>
              )}
            </div>
          </div>

          {!version.isUnreleased && (
            <a
              href={`https://www.npmjs.com/package/@lm-org/rds/v/${version.version}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[--md-sys-color-primary] hover:text-[--md-sys-color-primary-container] transition-colors flex-shrink-0"
              title="View on npm"
            >
              <ExternalLink className="w-5 h-5" />
            </a>
          )}
        </div>

        <div className="space-y-4">
          {version.sections.length > 0 ? (
            version.sections.map(renderSection)
          ) : (
            <p className="text-[--md-sys-color-on-surface-variant] italic">
              No changes documented for this version.
            </p>
          )}
        </div>
      </Card>
    );
  };

  if (loading) {
    return (
      <div className="w-full max-w-4xl mx-auto py-4">
        <PageHeader title="Changelog" icon={<BookOpen className="w-8 h-8" />} />
        <Card className="p-8 text-center">
          <div className="flex items-center justify-center gap-3">
            <div className="w-6 h-6 border-4 border-[--md-sys-color-primary] border-t-transparent rounded-full animate-spin" />
            <span className="text-body-medium text-[--md-sys-color-on-surface-variant]">
              Loading changelog...
            </span>
          </div>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full max-w-4xl mx-auto py-4">
        <PageHeader title="Changelog" icon={<BookOpen className="w-8 h-8" />} />
        <Card className="p-8 text-center">
          <AlertTriangle className="w-12 h-12 text-[--md-sys-color-error] mx-auto mb-4" />
          <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface] mb-2">
            Failed to Load Changelog
          </h3>
          <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">{error}</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto py-4">
      <section className="space-y-8">
        <PageHeader title="Changelog" icon={<BookOpen className="w-8 h-8" />} />

        <div className="space-y-4">
          <p className="text-lg text-[--md-sys-color-on-surface]">
            All notable changes to the ReactorCX Design System (RDS) are documented here.
            We follow{' '}
            <a
              href="https://semver.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[--md-sys-color-primary] hover:underline"
            >
              Semantic Versioning
            </a>{' '}
            and use{' '}
            <a
              href="https://www.conventionalcommits.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[--md-sys-color-primary] hover:underline"
            >
              Conventional Commits
            </a>{' '}
            for automated changelog generation.
          </p>

          {latestVersion && (
            <Card className="p-4 bg-[--md-sys-color-primary-container]">
              <div className="flex items-center gap-3">
                <Package className="w-5 h-5 text-[--md-sys-color-on-primary-container]" />
                <div>
                  <span className="text-body-small text-[--md-sys-color-on-primary-container]">
                    Latest version:{' '}
                  </span>
                  <a
                    href={`#version-${latestVersion.version}`}
                    className="text-[--md-sys-color-on-primary-container] font-semibold hover:underline"
                  >
                    v{latestVersion.version}
                  </a>
                  {latestVersion.date && (
                    <span className="text-body-small text-[--md-sys-color-on-primary-container] ml-2">
                      ({latestVersion.date})
                    </span>
                  )}
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* Search */}
        <div className="sticky top-0 z-10 py-4 -mt-4">
          <TextField
            fullWidth
            placeholder="Search changelog..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            slotProps={{
              input: {
                startAdornment: <Search className="w-5 h-5 mr-2 text-[--md-sys-color-on-surface-variant]" />,
              },
            }}
          />
          {searchQuery && (
            <p className="text-body-small text-[--md-sys-color-on-surface-variant] mt-2">
              Found {filteredChangelog.length} version{filteredChangelog.length !== 1 ? 's' : ''}{' '}
              matching "{searchQuery}"
            </p>
          )}
        </div>

        {/* Versions grouped by year */}
        <div className="space-y-12">
          {years.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-body-medium text-[--md-sys-color-on-surface-variant]">
                No versions found matching your search.
              </p>
            </Card>
          ) : (
            years.map((year) => (
              <div key={year} className="space-y-8">
                <h2 className="text-3xl font-bold text-[--md-sys-color-on-surface] border-b border-[--md-sys-color-outline-variant] pb-4 mb-2">
                  {year}
                </h2>
                <div className="space-y-6 mt-6">
                  {groupedVersions[year].map(renderVersion)}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer links */}
        <Card className="p-6 bg-[--md-sys-color-surface-container-low]">
          <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface] mb-3">
            Resources
          </h3>
          <div className="space-y-2 text-[--md-sys-color-on-surface-variant]">
            <a
              href="https://github.com/reactorcx/rcx-style-guide"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-[--md-sys-color-primary] transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              <span>View on GitHub</span>
            </a>
            <a
              href="https://www.npmjs.com/package/@lm-org/rds"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-[--md-sys-color-primary] transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              <span>View on npm</span>
            </a>
            <a
              href="https://www.conventionalcommits.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-[--md-sys-color-primary] transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Conventional Commits Specification</span>
            </a>
          </div>
        </Card>
      </section>
    </div>
  );
};

export default Changelog;
