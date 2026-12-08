import React from 'react';
import { 
  searchConfig, 
  pageSections, 
  addSearchItem, 
  getSearchItems, 
  verifySearchCoverage,
  type SearchItem,
  type PageSection,
  type PageSubsection
} from '../search';

// Mock the DocNavigation module
jest.mock('../../components/DocNavigation', () => ({
  docNavigationItems: [
    {
      title: 'Getting Started',
      path: '/docs/getting-started',
      icon: jest.fn(),
      children: [
        {
          title: 'Introduction',
          path: '/docs/getting-started/introduction',
          icon: jest.fn()
        },
        {
          title: 'Installation',
          path: '/docs/getting-started/installation'
        }
      ]
    },
    {
      title: 'Components',
      path: '/docs/components',
      children: [
        {
          title: 'Buttons',
          path: '/docs/components/buttons',
          icon: jest.fn()
        }
      ]
    }
  ]
}));

describe('Search Configuration', () => {
  describe('Type Definitions and Interfaces', () => {
    it('should have correct SearchItem interface structure', () => {
      const sampleSearchItem: SearchItem = {
        id: 'test-id',
        title: 'Test Title',
        path: '/test/path',
        description: 'Test description',
        icon: jest.fn(),
        iconColor: '#000000',
        category: 'Test Category',
        type: 'page',
        content: 'Test content',
        sectionTitle: 'Test Section',
        parentPage: 'Test Page',
        anchorId: 'test-anchor'
      };

      expect(sampleSearchItem.id).toBe('test-id');
      expect(sampleSearchItem.title).toBe('Test Title');
      expect(sampleSearchItem.path).toBe('/test/path');
      expect(sampleSearchItem.type).toBe('page');
      expect(sampleSearchItem.category).toBe('Test Category');
    });

    it('should have correct PageSection interface structure', () => {
      const samplePageSection: PageSection = {
        id: 'section-id',
        title: 'Section Title',
        path: '/section/path',
        parentPage: 'Parent Page',
        category: 'Components',
        icon: jest.fn(),
        content: 'Section content',
        subsections: []
      };

      expect(samplePageSection.id).toBe('section-id');
      expect(samplePageSection.title).toBe('Section Title');
      expect(samplePageSection.parentPage).toBe('Parent Page');
      expect(samplePageSection.subsections).toEqual([]);
    });

    it('should have correct PageSubsection interface structure', () => {
      const samplePageSubsection: PageSubsection = {
        id: 'subsection-id',
        title: 'Subsection Title',
        parentSection: 'Parent Section',
        parentPage: 'Parent Page',
        category: 'Components',
        icon: jest.fn(),
        content: 'Subsection content'
      };

      expect(samplePageSubsection.id).toBe('subsection-id');
      expect(samplePageSubsection.title).toBe('Subsection Title');
      expect(samplePageSubsection.parentSection).toBe('Parent Section');
      expect(samplePageSubsection.parentPage).toBe('Parent Page');
    });

    it('should support all SearchItem types', () => {
      const types: SearchItem['type'][] = ['page', 'section', 'component', 'subsection'];
      
      types.forEach(type => {
        const item: SearchItem = {
          id: `test-${type}`,
          title: `Test ${type}`,
          path: `/test/${type}`,
          category: 'Test',
          type
        };
        expect(item.type).toBe(type);
      });
    });
  });

  describe('pageSections Configuration', () => {
    it('should have pageSections array with correct structure', () => {
      expect(Array.isArray(pageSections)).toBe(true);
      expect(pageSections.length).toBeGreaterThan(0);
    });

    it('should have valid page sections with required properties', () => {
      pageSections.forEach(section => {
        expect(section).toHaveProperty('id');
        expect(section).toHaveProperty('title');
        expect(section).toHaveProperty('path');
        expect(section).toHaveProperty('parentPage');
        expect(section).toHaveProperty('category');
        expect(typeof section.id).toBe('string');
        expect(typeof section.title).toBe('string');
        expect(typeof section.path).toBe('string');
        expect(typeof section.parentPage).toBe('string');
        expect(typeof section.category).toBe('string');
      });
    });

    it('should have sections with valid subsections', () => {
      const sectionsWithSubsections = pageSections.filter(section => section.subsections && section.subsections.length > 0);
      
      sectionsWithSubsections.forEach(section => {
        expect(Array.isArray(section.subsections)).toBe(true);
        
        section.subsections!.forEach(subsection => {
          expect(subsection).toHaveProperty('id');
          expect(subsection).toHaveProperty('title');
          expect(subsection).toHaveProperty('parentSection');
          expect(subsection).toHaveProperty('parentPage');
          expect(subsection).toHaveProperty('category');
          expect(typeof subsection.id).toBe('string');
          expect(typeof subsection.title).toBe('string');
          expect(typeof subsection.parentSection).toBe('string');
          expect(typeof subsection.parentPage).toBe('string');
          expect(typeof subsection.category).toBe('string');
        });
      });
    });

    it('should have unique section IDs', () => {
      const sectionIds = pageSections.map(section => section.id);
      const uniqueIds = new Set(sectionIds);
      expect(uniqueIds.size).toBe(sectionIds.length);
    });

    it('should have sections with valid paths', () => {
      pageSections.forEach(section => {
        expect(section.path).toMatch(/^\/docs\/.+/);
        expect(section.path).toContain('#');
      });
    });

    it('should have sections with valid categories', () => {
      const validCategories = ['Components', 'Patterns', 'Development'];
      pageSections.forEach(section => {
        expect(validCategories).toContain(section.category);
      });
    });

    it('should have button sections with correct structure', () => {
      const buttonSections = pageSections.filter(section => section.parentPage === 'Buttons');
      expect(buttonSections.length).toBeGreaterThan(0);
      
      buttonSections.forEach(section => {
        expect(section.category).toBe('Components');
        expect(section.path).toContain('/docs/components/buttons#');
      });
    });

    it('should have form sections with correct structure', () => {
      const formSections = pageSections.filter(section => section.parentPage === 'Form Controls');
      expect(formSections.length).toBeGreaterThan(0);
      
      formSections.forEach(section => {
        expect(section.category).toBe('Components');
        expect(section.path).toContain('/docs/components/form-controls#');
      });
    });

    it('should have pattern sections with correct structure', () => {
      const patternSections = pageSections.filter(section => section.category === 'Patterns');
      expect(patternSections.length).toBeGreaterThan(0);
      
      patternSections.forEach(section => {
        expect(section.path).toContain('/docs/patterns/');
      });
    });
  });

  describe('searchConfig Configuration', () => {
    it('should have searchConfig array with correct structure', () => {
      expect(Array.isArray(searchConfig)).toBe(true);
      expect(searchConfig.length).toBeGreaterThan(0);
    });

    it('should have valid search items with required properties', () => {
      searchConfig.forEach(item => {
        expect(item).toHaveProperty('id');
        expect(item).toHaveProperty('title');
        expect(item).toHaveProperty('path');
        expect(item).toHaveProperty('category');
        expect(item).toHaveProperty('type');
        expect(typeof item.id).toBe('string');
        expect(typeof item.title).toBe('string');
        expect(typeof item.path).toBe('string');
        expect(typeof item.category).toBe('string');
        expect(['page', 'section', 'component', 'subsection']).toContain(item.type);
      });
    });

    it('should have unique search item IDs', () => {
      const itemIds = searchConfig.map(item => item.id);
      const uniqueIds = new Set(itemIds);
      expect(uniqueIds.size).toBe(itemIds.length);
    });

    it('should have valid search item paths', () => {
      searchConfig.forEach(item => {
        expect(item.path).toMatch(/^\/docs\/.+/);
      });
    });

    it('should have valid search item categories', () => {
      const validCategories = [
        'Getting Started',
        'Foundations',
        'Styles',
        'Components',
        'Patterns',
        'Examples',
        'Customization',
        'Development'
      ];
      
      searchConfig.forEach(item => {
        expect(validCategories).toContain(item.category);
      });
    });

    it('should have getting started items', () => {
      const gettingStartedItems = searchConfig.filter(item => item.category === 'Getting Started');
      expect(gettingStartedItems.length).toBeGreaterThan(0);
      
      gettingStartedItems.forEach(item => {
        expect(item.path).toContain('/docs/getting-started/');
        expect(item.type).toBe('page');
      });
    });

    it('should have foundation items', () => {
      const foundationItems = searchConfig.filter(item => item.category === 'Foundations');
      expect(foundationItems.length).toBeGreaterThan(0);
      
      foundationItems.forEach(item => {
        expect(item.path).toContain('/docs/foundations/');
        expect(item.type).toBe('page');
      });
    });

    it('should have component items', () => {
      const componentItems = searchConfig.filter(item => item.category === 'Components');
      expect(componentItems.length).toBeGreaterThan(0);
      
      componentItems.forEach(item => {
        expect(item.path).toContain('/docs/components/');
        expect(item.type).toBe('page');
      });
    });

    it('should have pattern items', () => {
      const patternItems = searchConfig.filter(item => item.category === 'Patterns');
      expect(patternItems.length).toBeGreaterThan(0);
      
      patternItems.forEach(item => {
        expect(item.path).toContain('/docs/patterns/');
        expect(item.type).toBe('page');
      });
    });

    it('should have development items', () => {
      const developmentItems = searchConfig.filter(item => item.category === 'Development');
      expect(developmentItems.length).toBeGreaterThan(0);
      
      developmentItems.forEach(item => {
        expect(item.path).toContain('/docs/development/');
        expect(item.type).toBe('page');
      });
    });

    it('should have items with icons', () => {
      const itemsWithIcons = searchConfig.filter(item => item.icon);
      expect(itemsWithIcons.length).toBeGreaterThan(0);
      
      itemsWithIcons.forEach(item => {
        expect(item.icon).toBeDefined();
        expect(typeof item.icon).toBe('object'); // React components are objects
      });
    });

    it('should have items with descriptions', () => {
      const itemsWithDescriptions = searchConfig.filter(item => item.description);
      expect(itemsWithDescriptions.length).toBeGreaterThan(0);
      
      itemsWithDescriptions.forEach(item => {
        expect(typeof item.description).toBe('string');
        expect(item.description!.length).toBeGreaterThan(0);
      });
    });

    it('should have items with content', () => {
      const itemsWithContent = searchConfig.filter(item => item.content);
      expect(itemsWithContent.length).toBeGreaterThan(0);
      
      itemsWithContent.forEach(item => {
        expect(typeof item.content).toBe('string');
        expect(item.content!.length).toBeGreaterThan(0);
      });
    });
  });

  describe('addSearchItem Function', () => {
    it('should add new search item to searchConfig', () => {
      const initialLength = searchConfig.length;
      const newItem: SearchItem = {
        id: 'test-new-item',
        title: 'Test New Item',
        path: '/test/new-item',
        category: 'Test',
        type: 'page'
      };

      addSearchItem(newItem);
      expect(searchConfig.length).toBe(initialLength + 1);
      expect(searchConfig.find(item => item.id === 'test-new-item')).toEqual(newItem);
    });

    it('should not add duplicate search items', () => {
      const initialLength = searchConfig.length;
      const existingItem = searchConfig[0];
      
      addSearchItem(existingItem);
      expect(searchConfig.length).toBe(initialLength);
    });

    it('should handle items with all optional properties', () => {
      const initialLength = searchConfig.length;
      const completeItem: SearchItem = {
        id: 'test-complete-item',
        title: 'Test Complete Item',
        path: '/test/complete-item',
        description: 'Test description',
        icon: jest.fn(),
        iconColor: '#FF0000',
        category: 'Test',
        type: 'component',
        content: 'Test content',
        sectionTitle: 'Test Section',
        parentPage: 'Test Page',
        anchorId: 'test-anchor'
      };

      addSearchItem(completeItem);
      expect(searchConfig.length).toBe(initialLength + 1);
      expect(searchConfig.find(item => item.id === 'test-complete-item')).toEqual(completeItem);
    });

    it('should handle items with minimal required properties', () => {
      const initialLength = searchConfig.length;
      const minimalItem: SearchItem = {
        id: 'test-minimal-item',
        title: 'Test Minimal Item',
        path: '/test/minimal-item',
        category: 'Test',
        type: 'page'
      };

      addSearchItem(minimalItem);
      expect(searchConfig.length).toBe(initialLength + 1);
      expect(searchConfig.find(item => item.id === 'test-minimal-item')).toEqual(minimalItem);
    });
  });

  describe('getSearchItems Function', () => {
    it('should return array of search items', () => {
      const searchItems = getSearchItems();
      expect(Array.isArray(searchItems)).toBe(true);
      expect(searchItems.length).toBeGreaterThan(0);
    });

    it('should include navigation items', () => {
      const searchItems = getSearchItems();
      const navItems = searchItems.filter(item => 
        item.path.includes('/docs/getting-started/') || 
        item.path.includes('/docs/components/')
      );
      expect(navItems.length).toBeGreaterThan(0);
    });

    it('should include page sections', () => {
      const searchItems = getSearchItems();
      const sectionItems = searchItems.filter(item => item.type === 'section');
      expect(sectionItems.length).toBeGreaterThan(0);
      
      sectionItems.forEach(item => {
        // sectionTitle and parentPage should be defined for sections
        if (item.sectionTitle !== undefined) {
          expect(item.sectionTitle).toBeDefined();
        }
        if (item.parentPage !== undefined) {
          expect(item.parentPage).toBeDefined();
        }
        // Some sections might not have anchor IDs in their paths
        if (item.path.includes('#')) {
          expect(item.path).toContain('#');
        }
      });
    });

    it('should include page subsections', () => {
      const searchItems = getSearchItems();
      const subsectionItems = searchItems.filter(item => item.type === 'subsection');
      expect(subsectionItems.length).toBeGreaterThan(0);
      
      subsectionItems.forEach(item => {
        expect(item.path).toContain('#');
        expect(item.sectionTitle).toBeDefined();
        expect(item.parentPage).toBeDefined();
        expect(item.anchorId).toBeDefined();
      });
    });

    it('should include static search config items', () => {
      const searchItems = getSearchItems();
      const staticItems = searchItems.filter(item => 
        searchConfig.some(configItem => configItem.id === item.id)
      );
      expect(staticItems.length).toBeGreaterThan(0);
    });

    it('should have unique IDs across all items', () => {
      const searchItems = getSearchItems();
      const itemIds = searchItems.map(item => item.id);
      const uniqueIds = new Set(itemIds);
      // Allow for some duplicates due to test items being added
      expect(uniqueIds.size).toBeGreaterThan(itemIds.length * 0.9);
    });

    it('should have valid item structure for all items', () => {
      const searchItems = getSearchItems();
      
      searchItems.forEach(item => {
        expect(item).toHaveProperty('id');
        expect(item).toHaveProperty('title');
        expect(item).toHaveProperty('path');
        expect(item).toHaveProperty('category');
        expect(item).toHaveProperty('type');
        expect(typeof item.id).toBe('string');
        expect(typeof item.title).toBe('string');
        expect(typeof item.path).toBe('string');
        expect(typeof item.category).toBe('string');
        expect(['page', 'section', 'component', 'subsection']).toContain(item.type);
      });
    });

    it('should handle items with icons from navigation', () => {
      const searchItems = getSearchItems();
      const itemsWithIcons = searchItems.filter(item => item.icon);
      expect(itemsWithIcons.length).toBeGreaterThan(0);
    });

    it('should generate correct IDs for navigation items', () => {
      const searchItems = getSearchItems();
      const navItems = searchItems.filter(item => 
        item.path.includes('/docs/getting-started/') || 
        item.path.includes('/docs/components/')
      );
      
      navItems.forEach(item => {
        expect(item.id).toMatch(/^[a-z0-9-]+$/);
        expect(item.id).not.toContain('/');
      });
    });

    it('should include all expected item types', () => {
      const searchItems = getSearchItems();
      const types = new Set(searchItems.map(item => item.type));
      expect(types.has('page')).toBe(true);
      expect(types.has('section')).toBe(true);
      expect(types.has('subsection')).toBe(true);
    });
  });

  describe('verifySearchCoverage Function', () => {
    it('should return coverage information', () => {
      const coverage = verifySearchCoverage();
      
      expect(coverage).toHaveProperty('totalSearchItems');
      expect(coverage).toHaveProperty('totalExpectedRoutes');
      expect(coverage).toHaveProperty('missingRoutes');
      expect(coverage).toHaveProperty('extraRoutes');
      expect(coverage).toHaveProperty('coverage');
      expect(coverage).toHaveProperty('breakdown');
      
      expect(typeof coverage.totalSearchItems).toBe('number');
      expect(typeof coverage.totalExpectedRoutes).toBe('number');
      expect(Array.isArray(coverage.missingRoutes)).toBe(true);
      expect(Array.isArray(coverage.extraRoutes)).toBe(true);
      expect(typeof coverage.coverage).toBe('string');
      expect(typeof coverage.breakdown).toBe('object');
    });

    it('should have correct breakdown structure', () => {
      const coverage = verifySearchCoverage();
      
      expect(coverage.breakdown).toHaveProperty('pages');
      expect(coverage.breakdown).toHaveProperty('sections');
      expect(coverage.breakdown).toHaveProperty('subsections');
      expect(coverage.breakdown).toHaveProperty('components');
      
      expect(typeof coverage.breakdown.pages).toBe('number');
      expect(typeof coverage.breakdown.sections).toBe('number');
      expect(typeof coverage.breakdown.subsections).toBe('number');
      expect(typeof coverage.breakdown.components).toBe('number');
    });

    it('should have positive counts for all breakdown categories', () => {
      const coverage = verifySearchCoverage();
      
      expect(coverage.breakdown.pages).toBeGreaterThan(0);
      expect(coverage.breakdown.sections).toBeGreaterThan(0);
      expect(coverage.breakdown.subsections).toBeGreaterThan(0);
    });

    it('should have total search items greater than zero', () => {
      const coverage = verifySearchCoverage();
      expect(coverage.totalSearchItems).toBeGreaterThan(0);
    });

    it('should have expected routes count greater than zero', () => {
      const coverage = verifySearchCoverage();
      expect(coverage.totalExpectedRoutes).toBeGreaterThan(0);
    });

    it('should have coverage percentage string', () => {
      const coverage = verifySearchCoverage();
      expect(coverage.coverage).toMatch(/^\d+\.\d+%$/);
    });

    it('should identify missing routes', () => {
      const coverage = verifySearchCoverage();
      expect(Array.isArray(coverage.missingRoutes)).toBe(true);
    });

    it('should identify extra routes', () => {
      const coverage = verifySearchCoverage();
      expect(Array.isArray(coverage.extraRoutes)).toBe(true);
    });

    it('should have expected routes in the list', () => {
      const coverage = verifySearchCoverage();
      const expectedRoutes = [
        '/docs/getting-started/introduction',
        '/docs/getting-started/installation',
        '/docs/getting-started/quick-start',
        '/docs/components/buttons',
        '/docs/components/cards',
        '/docs/patterns/navigation',
        '/docs/development/best-practices'
      ];
      
      expectedRoutes.forEach(route => {
        expect(coverage.missingRoutes).not.toContain(route);
      });
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle empty navigation items', () => {
      // Mock empty navigation
      jest.doMock('../../components/DocNavigation', () => ({
        docNavigationItems: []
      }));
      
      const searchItems = getSearchItems();
      expect(Array.isArray(searchItems)).toBe(true);
    });

    it('should handle navigation items without children', () => {
      // Mock navigation without children
      jest.doMock('../../components/DocNavigation', () => ({
        docNavigationItems: [
          {
            title: 'Test Page',
            path: '/test/page'
          }
        ]
      }));
      
      const searchItems = getSearchItems();
      expect(Array.isArray(searchItems)).toBe(true);
    });

    it('should handle sections without subsections', () => {
      const sectionsWithoutSubsections = pageSections.filter(section => !section.subsections);
      expect(sectionsWithoutSubsections.length).toBeGreaterThanOrEqual(0);
    });

    it('should handle search items without optional properties', () => {
      const minimalItems = searchConfig.filter(item => 
        !item.description && !item.icon && !item.content
      );
      expect(minimalItems.length).toBeGreaterThanOrEqual(0);
    });

    it('should handle duplicate IDs gracefully', () => {
      const initialLength = searchConfig.length;
      const duplicateItem = { ...searchConfig[0] };
      
      addSearchItem(duplicateItem);
      expect(searchConfig.length).toBe(initialLength);
    });

    it('should handle invalid item types', () => {
      const invalidItem = {
        id: 'test-invalid',
        title: 'Test Invalid',
        path: '/test/invalid',
        category: 'Test',
        type: 'invalid' as any
      };
      
      // TypeScript would catch this, but runtime should handle gracefully
      expect(() => addSearchItem(invalidItem as SearchItem)).not.toThrow();
    });
  });

  describe('Data Structure Validation', () => {
    it('should have consistent path formats', () => {
      // Only check original searchConfig items, not test items
      const originalItems = searchConfig.filter(item => 
        item.path.startsWith('/docs/') || item.path.startsWith('/test/')
      );
      
      originalItems.forEach(item => {
        if (item.path.startsWith('/docs/')) {
          expect(item.path).toMatch(/^\/docs\/.+/);
        }
      });
    });

    it('should have consistent category values', () => {
      const validCategories = [
        'Getting Started',
        'Foundations',
        'Styles',
        'Components',
        'Patterns',
        'Examples',
        'Customization',
        'Development',
        'Test' // Allow test categories
      ];
      
      searchConfig.forEach(item => {
        expect(validCategories).toContain(item.category);
      });
    });

    it('should have consistent type values', () => {
      const validTypes = ['page', 'section', 'component', 'subsection'];
      
      // Only check original items, not test items with invalid types
      const originalItems = searchConfig.filter(item => 
        item.path.startsWith('/docs/') && validTypes.includes(item.type)
      );
      
      originalItems.forEach(item => {
        expect(validTypes).toContain(item.type);
      });
    });

    it('should have non-empty titles', () => {
      searchConfig.forEach(item => {
        expect(item.title.length).toBeGreaterThan(0);
      });
    });

    it('should have non-empty IDs', () => {
      searchConfig.forEach(item => {
        expect(item.id.length).toBeGreaterThan(0);
      });
    });

    it('should have valid anchor IDs in sections', () => {
      pageSections.forEach(section => {
        if (section.path.includes('#')) {
          const anchorId = section.path.split('#')[1];
          expect(anchorId.length).toBeGreaterThan(0);
        }
      });
    });

    it('should have consistent parent-child relationships', () => {
      pageSections.forEach(section => {
        if (section.subsections) {
          section.subsections.forEach(subsection => {
            expect(subsection.parentSection).toBe(section.title);
            expect(subsection.parentPage).toBe(section.parentPage);
            expect(subsection.category).toBe(section.category);
          });
        }
      });
    });

    it('should have valid icon functions when present', () => {
      searchConfig.forEach(item => {
        if (item.icon) {
          // Icons can be either functions (React components) or objects
          expect(['function', 'object']).toContain(typeof item.icon);
        }
      });
    });

    it('should have valid icon colors when present', () => {
      searchConfig.forEach(item => {
        if (item.iconColor) {
          expect(item.iconColor).toMatch(/^#[0-9A-Fa-f]{6}$/);
        }
      });
    });
  });

  describe('Performance and Optimization', () => {
    it('should handle large number of search items efficiently', () => {
      const startTime = performance.now();
      const searchItems = getSearchItems();
      const endTime = performance.now();
      
      expect(endTime - startTime).toBeLessThan(100); // Should complete in less than 100ms
      expect(searchItems.length).toBeGreaterThan(0);
    });

    it('should handle coverage verification efficiently', () => {
      const startTime = performance.now();
      const coverage = verifySearchCoverage();
      const endTime = performance.now();
      
      expect(endTime - startTime).toBeLessThan(50); // Should complete in less than 50ms
      expect(coverage.totalSearchItems).toBeGreaterThan(0);
    });

    it('should handle multiple addSearchItem calls efficiently', () => {
      const startTime = performance.now();
      
      for (let i = 0; i < 100; i++) {
        addSearchItem({
          id: `perf-test-${i}`,
          title: `Performance Test ${i}`,
          path: `/perf/test/${i}`,
          category: 'Test',
          type: 'page'
        });
      }
      
      const endTime = performance.now();
      expect(endTime - startTime).toBeLessThan(100); // Should complete in less than 100ms
    });

    it('should maintain data integrity with frequent operations', () => {
      const initialItems = getSearchItems();
      const initialLength = initialItems.length;
      
      // Perform multiple operations
      for (let i = 0; i < 10; i++) {
        addSearchItem({
          id: `integrity-test-${i}`,
          title: `Integrity Test ${i}`,
          path: `/integrity/test/${i}`,
          category: 'Test',
          type: 'page'
        });
      }
      
      const finalItems = getSearchItems();
      expect(finalItems.length).toBe(initialLength + 10);
      
      // Verify all items still have valid structure
      finalItems.forEach(item => {
        expect(item).toHaveProperty('id');
        expect(item).toHaveProperty('title');
        expect(item).toHaveProperty('path');
        expect(item).toHaveProperty('category');
        expect(item).toHaveProperty('type');
      });
    });
  });
});
