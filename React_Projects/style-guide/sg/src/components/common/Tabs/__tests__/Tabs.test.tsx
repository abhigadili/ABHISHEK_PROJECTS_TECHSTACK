import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import { Tabs, Tab, TabPanel, StyledTabs, StyledTab } from '../Tabs';

// Helper to render a controlled Tabs component
const TabsWrapper: React.FC<{
  onChange?: (event: React.SyntheticEvent, value: number) => void;
  disabledTabs?: number[];
}> = ({ onChange, disabledTabs = [] }) => {
  const [value, setValue] = React.useState(0);

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
    onChange?.(event, newValue);
  };

  return (
    <div>
      <Tabs value={value} onChange={handleChange} sx={StyledTabs.primary}>
        <Tab
          label="First"
          sx={StyledTab.primary}
          id="tab-0"
          aria-controls="tabpanel-0"
          disabled={disabledTabs.includes(0)}
        />
        <Tab
          label="Second"
          sx={StyledTab.primary}
          id="tab-1"
          aria-controls="tabpanel-1"
          disabled={disabledTabs.includes(1)}
        />
        <Tab
          label="Third"
          sx={StyledTab.primary}
          id="tab-2"
          aria-controls="tabpanel-2"
          disabled={disabledTabs.includes(2)}
        />
      </Tabs>
      <TabPanel value={value} index={0}>Content for First</TabPanel>
      <TabPanel value={value} index={1}>Content for Second</TabPanel>
      <TabPanel value={value} index={2}>Content for Third</TabPanel>
    </div>
  );
};

describe('Tabs', () => {
  it('renders all tab labels', () => {
    render(<TabsWrapper />);

    expect(screen.getByRole('tab', { name: 'First' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Second' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Third' })).toBeInTheDocument();
  });

  it('shows the first tab panel content by default', () => {
    render(<TabsWrapper />);

    expect(screen.getByText('Content for First')).toBeInTheDocument();
    expect(screen.queryByText('Content for Second')).not.toBeInTheDocument();
    expect(screen.queryByText('Content for Third')).not.toBeInTheDocument();
  });

  it('fires onChange and switches panel content when a tab is clicked', () => {
    const handleChange = jest.fn();
    render(<TabsWrapper onChange={handleChange} />);

    fireEvent.click(screen.getByRole('tab', { name: 'Second' }));

    expect(handleChange).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Content for Second')).toBeInTheDocument();
    expect(screen.queryByText('Content for First')).not.toBeInTheDocument();
  });

  it('indicates the active tab with aria-selected', () => {
    render(<TabsWrapper />);

    const firstTab = screen.getByRole('tab', { name: 'First' });
    const secondTab = screen.getByRole('tab', { name: 'Second' });

    expect(firstTab).toHaveAttribute('aria-selected', 'true');
    expect(secondTab).toHaveAttribute('aria-selected', 'false');

    fireEvent.click(secondTab);

    expect(firstTab).toHaveAttribute('aria-selected', 'false');
    expect(secondTab).toHaveAttribute('aria-selected', 'true');
  });

  it('does not switch to a disabled tab when clicked', () => {
    const handleChange = jest.fn();
    render(<TabsWrapper onChange={handleChange} disabledTabs={[1]} />);

    const disabledTab = screen.getByRole('tab', { name: 'Second' });
    fireEvent.click(disabledTab);

    // onChange should not fire for a disabled tab
    expect(handleChange).not.toHaveBeenCalled();
    // First panel should still be visible
    expect(screen.getByText('Content for First')).toBeInTheDocument();
  });

  it('renders a disabled tab as not interactive', () => {
    render(<TabsWrapper disabledTabs={[2]} />);

    const disabledTab = screen.getByRole('tab', { name: 'Third' });
    // MUI may use aria-disabled or the Mui-disabled class to indicate disabled state
    expect(
      disabledTab.getAttribute('aria-disabled') === 'true' ||
      disabledTab.classList.contains('Mui-disabled')
    ).toBe(true);
  });
});

describe('TabPanel', () => {
  it('renders content only when value matches index', () => {
    const { rerender } = render(
      <TabPanel value={0} index={0}>Visible</TabPanel>
    );
    expect(screen.getByText('Visible')).toBeInTheDocument();

    rerender(
      <TabPanel value={1} index={0}>Visible</TabPanel>
    );
    expect(screen.queryByText('Visible')).not.toBeInTheDocument();
  });

  it('has correct ARIA attributes for accessibility', () => {
    render(<TabPanel value={0} index={0}>Panel Content</TabPanel>);

    const panel = screen.getByRole('tabpanel');
    expect(panel).toHaveAttribute('id', 'tabpanel-0');
    expect(panel).toHaveAttribute('aria-labelledby', 'tab-0');
  });

  it('hides non-active panels with the hidden attribute', () => {
    render(<TabPanel value={1} index={0}>Hidden Panel</TabPanel>);

    const panel = document.getElementById('tabpanel-0');
    expect(panel).toHaveAttribute('hidden');
  });
});
