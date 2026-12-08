import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import { List, type ListItemData } from '../List';

describe('List', () => {
  describe('Basic Rendering', () => {
    it('renders all items with their primary text', () => {
      const items: ListItemData[] = [
        { id: '1', primary: 'Item 1' },
        { id: '2', primary: 'Item 2' },
        { id: '3', primary: 'Item 3' },
      ];

      render(<List items={items} />);

      expect(screen.getByText('Item 1')).toBeInTheDocument();
      expect(screen.getByText('Item 2')).toBeInTheDocument();
      expect(screen.getByText('Item 3')).toBeInTheDocument();
    });

    it('renders secondary text when provided', () => {
      const items: ListItemData[] = [
        { id: '1', primary: 'Title', secondary: 'Subtitle' },
      ];

      render(<List items={items} />);

      expect(screen.getByText('Title')).toBeInTheDocument();
      expect(screen.getByText('Subtitle')).toBeInTheDocument();
    });

    it('renders an icon when provided', () => {
      const TestIcon = ({ className }: { className?: string }) => (
        <span data-testid="test-icon" className={className}>Icon</span>
      );
      const items: ListItemData[] = [
        { id: '1', primary: 'With Icon', icon: TestIcon },
      ];

      render(<List items={items} />);

      expect(screen.getByText('With Icon')).toBeInTheDocument();
      expect(screen.getByTestId('test-icon')).toBeInTheDocument();
    });

    it('renders avatar when provided', () => {
      const items: ListItemData[] = [
        { id: '1', primary: 'With Avatar', avatar: <span data-testid="avatar">AV</span> },
      ];

      render(<List items={items} />);

      expect(screen.getByText('With Avatar')).toBeInTheDocument();
      expect(screen.getByTestId('avatar')).toBeInTheDocument();
    });

    it('renders action element when provided', () => {
      const items: ListItemData[] = [
        {
          id: '1',
          primary: 'With Action',
          action: <button data-testid="action-btn">Go</button>,
        },
      ];

      render(<List items={items} />);

      expect(screen.getByText('With Action')).toBeInTheDocument();
      expect(screen.getByTestId('action-btn')).toBeInTheDocument();
    });

    it('renders empty list without error', () => {
      const { container } = render(<List items={[]} />);
      expect(container.firstChild).toBeInTheDocument();
    });
  });

  describe('Click Handling', () => {
    it('calls onClick when an item is clicked', () => {
      const onClick = jest.fn();
      const items: ListItemData[] = [
        { id: '1', primary: 'Clickable', onClick },
      ];

      render(<List items={items} />);

      fireEvent.click(screen.getByText('Clickable'));
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('does not call onClick when item is disabled', () => {
      const onClick = jest.fn();
      const items: ListItemData[] = [
        { id: '1', primary: 'Disabled', onClick, disabled: true },
      ];

      render(<List items={items} />);

      fireEvent.click(screen.getByText('Disabled'));
      expect(onClick).not.toHaveBeenCalled();
    });

    it('calls separate onClick handlers for separate items', () => {
      const onClick1 = jest.fn();
      const onClick2 = jest.fn();
      const items: ListItemData[] = [
        { id: '1', primary: 'First', onClick: onClick1 },
        { id: '2', primary: 'Second', onClick: onClick2 },
      ];

      render(<List items={items} />);

      fireEvent.click(screen.getByText('First'));
      expect(onClick1).toHaveBeenCalledTimes(1);
      expect(onClick2).not.toHaveBeenCalled();

      fireEvent.click(screen.getByText('Second'));
      expect(onClick2).toHaveBeenCalledTimes(1);
    });
  });

  describe('Accessibility', () => {
    it('sets tabIndex=0 when selectable is true', () => {
      const items: ListItemData[] = [
        { id: '1', primary: 'Selectable Item' },
      ];

      const { container } = render(<List items={items} selectable />);

      const item = container.querySelector('[data-list-item="0"]');
      expect(item).toHaveAttribute('tabindex', '0');
    });

    it('sets role=option when selectable is true', () => {
      const items: ListItemData[] = [
        { id: '1', primary: 'Selectable Item' },
      ];

      const { container } = render(<List items={items} selectable />);

      const item = container.querySelector('[data-list-item="0"]');
      expect(item).toHaveAttribute('role', 'option');
    });

    it('does not set tabIndex or role when selectable is false', () => {
      const items: ListItemData[] = [
        { id: '1', primary: 'Normal Item' },
      ];

      const { container } = render(<List items={items} selectable={false} />);

      const item = container.querySelector('[data-list-item="0"]');
      expect(item).not.toHaveAttribute('tabindex');
      expect(item).not.toHaveAttribute('role');
    });

    it('forwards role and aria-label to the list element', () => {
      const items: ListItemData[] = [
        { id: '1', primary: 'Item' },
      ];

      render(<List items={items} role="listbox" aria-label="My List" />);

      expect(screen.getByRole('listbox')).toBeInTheDocument();
      expect(screen.getByLabelText('My List')).toBeInTheDocument();
    });
  });

  describe('Keyboard Navigation', () => {
    it('handles keyboard events on items when selectable', () => {
      const onClick = jest.fn();
      const items: ListItemData[] = [
        { id: '1', primary: 'Item 1', onClick },
        { id: '2', primary: 'Item 2' },
      ];

      const { container } = render(<List items={items} selectable />);

      const firstItem = container.querySelector('[data-list-item="0"]') as HTMLElement;
      firstItem?.focus();

      fireEvent.keyDown(firstItem, { key: 'Enter' });
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('handles Space key to trigger onClick when selectable', () => {
      const onClick = jest.fn();
      const items: ListItemData[] = [
        { id: '1', primary: 'Item 1', onClick },
      ];

      const { container } = render(<List items={items} selectable />);

      const item = container.querySelector('[data-list-item="0"]') as HTMLElement;
      item?.focus();

      fireEvent.keyDown(item, { key: ' ' });
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('does not handle keyboard events when not selectable', () => {
      const onClick = jest.fn();
      const items: ListItemData[] = [
        { id: '1', primary: 'Item 1', onClick },
      ];

      const { container } = render(<List items={items} selectable={false} />);

      const item = container.querySelector('[data-list-item="0"]') as HTMLElement;
      item?.focus();

      fireEvent.keyDown(item, { key: 'Enter' });
      expect(onClick).not.toHaveBeenCalled();
    });
  });

  describe('Styling', () => {
    it('applies custom className to individual items', () => {
      const items: ListItemData[] = [
        { id: '1', primary: 'Styled Item', className: 'custom-class' },
      ];

      const { container } = render(<List items={items} />);

      const item = container.querySelector('[data-list-item="0"]');
      expect(item).toHaveClass('custom-class');
    });

    it('applies disabled styling when item is disabled', () => {
      const items: ListItemData[] = [
        { id: '1', primary: 'Disabled', disabled: true },
      ];

      const { container } = render(<List items={items} />);

      const item = container.querySelector('[data-list-item="0"]');
      expect(item).toHaveClass('opacity-50');
      expect(item).toHaveClass('cursor-not-allowed');
    });
  });

  describe('Variants', () => {
    it('renders with all variant types', () => {
      const items: ListItemData[] = [{ id: '1', primary: 'Test' }];
      const variants = ['single-line', 'two-line', 'with-icons', 'with-actions'] as const;

      variants.forEach((variant) => {
        const { unmount } = render(<List items={items} variant={variant} />);
        expect(screen.getByText('Test')).toBeInTheDocument();
        unmount();
      });
    });
  });
});
