import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import { Menu } from '../Menu';

// Helper to create a controlled Menu with an anchor button
const MenuWithTrigger: React.FC<{
  options: React.ComponentProps<typeof Menu>['options'];
}> = ({ options }) => {
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  return (
    <>
      <button onClick={(e) => setAnchorEl(e.currentTarget)}>Open Menu</button>
      <Menu
        open={open}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        options={options}
      />
    </>
  );
};

describe('Menu', () => {
  describe('open and close behavior', () => {
    it('does not render menu items when closed', () => {
      render(
        <MenuWithTrigger
          options={[
            { label: 'Edit', value: 'edit' },
            { label: 'Delete', value: 'delete' },
          ]}
        />
      );

      expect(screen.queryByRole('menuitem')).not.toBeInTheDocument();
    });

    it('renders menu items when the trigger is clicked', () => {
      render(
        <MenuWithTrigger
          options={[
            { label: 'Edit', value: 'edit' },
            { label: 'Delete', value: 'delete' },
          ]}
        />
      );

      fireEvent.click(screen.getByText('Open Menu'));

      expect(screen.getByText('Edit')).toBeInTheDocument();
      expect(screen.getByText('Delete')).toBeInTheDocument();
    });

    it('shows menu items when open prop is true', () => {
      render(
        <Menu
          open={true}
          anchorEl={document.body}
          options={[
            { label: 'Copy', value: 'copy' },
            { label: 'Paste', value: 'paste' },
          ]}
        />
      );

      expect(screen.getByText('Copy')).toBeInTheDocument();
      expect(screen.getByText('Paste')).toBeInTheDocument();
    });
  });

  describe('menu items rendering', () => {
    it('renders all option labels as menu items', () => {
      render(
        <Menu
          open={true}
          anchorEl={document.body}
          options={[
            { label: 'Option A', value: 'a' },
            { label: 'Option B', value: 'b' },
            { label: 'Option C', value: 'c' },
          ]}
        />
      );

      const menuItems = screen.getAllByRole('menuitem');
      expect(menuItems).toHaveLength(3);
      expect(screen.getByText('Option A')).toBeInTheDocument();
      expect(screen.getByText('Option B')).toBeInTheDocument();
      expect(screen.getByText('Option C')).toBeInTheDocument();
    });

    it('renders left icons when provided', () => {
      render(
        <Menu
          open={true}
          anchorEl={document.body}
          options={[
            { label: 'Settings', value: 'settings', leftIcon: <span data-testid="left-icon">L</span> },
          ]}
        />
      );

      expect(screen.getByTestId('left-icon')).toBeInTheDocument();
    });

    it('renders right icons when provided', () => {
      render(
        <Menu
          open={true}
          anchorEl={document.body}
          options={[
            { label: 'Share', value: 'share', rightIcon: <span data-testid="right-icon">R</span> },
          ]}
        />
      );

      expect(screen.getByTestId('right-icon')).toBeInTheDocument();
    });
  });

  describe('click callbacks', () => {
    it('fires onClick callback when a menu item is clicked', () => {
      const handleClick = jest.fn();
      render(
        <Menu
          open={true}
          anchorEl={document.body}
          options={[
            { label: 'Save', value: 'save', onClick: handleClick },
          ]}
        />
      );

      fireEvent.click(screen.getByText('Save'));
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('marks a disabled item with aria-disabled', () => {
      render(
        <Menu
          open={true}
          anchorEl={document.body}
          options={[
            { label: 'Active', value: 'active' },
            { label: 'Inactive', value: 'inactive', disabled: true },
          ]}
        />
      );

      const menuItems = screen.getAllByRole('menuitem');
      const disabledItem = menuItems[1];

      expect(
        disabledItem.getAttribute('aria-disabled') === 'true' ||
        disabledItem.classList.contains('Mui-disabled')
      ).toBe(true);
    });

    it('fires onClick on an enabled item but disabled item has disabled semantics', () => {
      const enabledClick = jest.fn();
      const disabledClick = jest.fn();

      render(
        <Menu
          open={true}
          anchorEl={document.body}
          options={[
            { label: 'Enabled', value: 'enabled', onClick: enabledClick },
            { label: 'Disabled', value: 'disabled', onClick: disabledClick, disabled: true },
          ]}
        />
      );

      fireEvent.click(screen.getByText('Enabled'));
      expect(enabledClick).toHaveBeenCalledTimes(1);

      // Verify the disabled item has proper disabled semantics
      const menuItems = screen.getAllByRole('menuitem');
      const disabledItem = menuItems[1];
      expect(
        disabledItem.getAttribute('aria-disabled') === 'true' ||
        disabledItem.classList.contains('Mui-disabled')
      ).toBe(true);
    });
  });

  describe('className forwarding', () => {
    it('forwards custom className to the Menu root', () => {
      const { baseElement } = render(
        <Menu
          open={true}
          anchorEl={document.body}
          className="custom-menu-class"
          options={[{ label: 'Item', value: 'item' }]}
        />
      );

      const menuRoot = baseElement.querySelector('.custom-menu-class');
      expect(menuRoot).toBeTruthy();
    });
  });
});
