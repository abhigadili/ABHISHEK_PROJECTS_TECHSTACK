import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import { TransferList } from '../TransferList';

const makeData = () => ({
  left: ['Apple', 'Banana', 'Cherry'],
  right: ['Date', 'Elderberry'],
});

describe('TransferList', () => {
  describe('rendering', () => {
    it('renders the "Choices" and "Chosen" list titles', () => {
      const { left, right } = makeData();
      render(<TransferList left={left} right={right} onChange={jest.fn()} />);

      expect(screen.getByText('Choices')).toBeInTheDocument();
      expect(screen.getByText('Chosen')).toBeInTheDocument();
    });

    it('renders all items from both lists', () => {
      const { left, right } = makeData();
      render(<TransferList left={left} right={right} onChange={jest.fn()} />);

      expect(screen.getByText('Apple')).toBeInTheDocument();
      expect(screen.getByText('Banana')).toBeInTheDocument();
      expect(screen.getByText('Cherry')).toBeInTheDocument();
      expect(screen.getByText('Date')).toBeInTheDocument();
      expect(screen.getByText('Elderberry')).toBeInTheDocument();
    });

    it('renders both move-right and move-left buttons', () => {
      const { left, right } = makeData();
      render(<TransferList left={left} right={right} onChange={jest.fn()} />);

      const buttons = screen.getAllByRole('button');
      expect(buttons.length).toBe(2);
    });

    it('renders empty lists without errors', () => {
      render(<TransferList left={[]} right={[]} onChange={jest.fn()} />);

      expect(screen.getByText('Choices')).toBeInTheDocument();
      expect(screen.getByText('Chosen')).toBeInTheDocument();
    });

    it('applies a custom className to the root container', () => {
      const { left, right } = makeData();
      const { container } = render(
        <TransferList
          left={left}
          right={right}
          onChange={jest.fn()}
          className="my-custom-class"
        />
      );

      expect((container.firstChild as HTMLElement).className).toContain(
        'my-custom-class'
      );
    });
  });

  describe('item selection', () => {
    it('highlights an item when clicked', () => {
      const { left, right } = makeData();
      render(<TransferList left={left} right={right} onChange={jest.fn()} />);

      fireEvent.click(screen.getByText('Apple'));

      expect(
        screen.getByText('Apple').closest('.bg-rds-primary-container')
      ).toBeInTheDocument();
    });

    it('deselects an item when clicked a second time', () => {
      const { left, right } = makeData();
      render(<TransferList left={left} right={right} onChange={jest.fn()} />);

      fireEvent.click(screen.getByText('Apple'));
      fireEvent.click(screen.getByText('Apple'));

      expect(
        screen.getByText('Apple').closest('.bg-rds-primary-container')
      ).toBeNull();
    });

    it('allows selecting multiple items at once', () => {
      const { left, right } = makeData();
      render(<TransferList left={left} right={right} onChange={jest.fn()} />);

      fireEvent.click(screen.getByText('Apple'));
      fireEvent.click(screen.getByText('Banana'));

      expect(
        screen.getByText('Apple').closest('.bg-rds-primary-container')
      ).toBeInTheDocument();
      expect(
        screen.getByText('Banana').closest('.bg-rds-primary-container')
      ).toBeInTheDocument();
    });
  });

  describe('transfer buttons disabled state', () => {
    it('disables both buttons when nothing is selected', () => {
      const { left, right } = makeData();
      render(<TransferList left={left} right={right} onChange={jest.fn()} />);

      const [moveRight, moveLeft] = screen.getAllByRole('button');
      expect(moveRight).toBeDisabled();
      expect(moveLeft).toBeDisabled();
    });

    it('enables the move-right button when a left-side item is selected', () => {
      const { left, right } = makeData();
      render(<TransferList left={left} right={right} onChange={jest.fn()} />);

      fireEvent.click(screen.getByText('Apple'));

      const [moveRight] = screen.getAllByRole('button');
      expect(moveRight).not.toBeDisabled();
    });

    it('enables the move-left button when a right-side item is selected', () => {
      const { left, right } = makeData();
      render(<TransferList left={left} right={right} onChange={jest.fn()} />);

      fireEvent.click(screen.getByText('Date'));

      const buttons = screen.getAllByRole('button');
      expect(buttons[1]).not.toBeDisabled();
    });

    it('does not call onChange when disabled buttons are clicked', () => {
      const { left, right } = makeData();
      const onChange = jest.fn();
      render(<TransferList left={left} right={right} onChange={onChange} />);

      const [moveRight, moveLeft] = screen.getAllByRole('button');
      fireEvent.click(moveRight);
      fireEvent.click(moveLeft);

      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe('moving items left to right', () => {
    it('calls onChange with the selected left items moved to the right list', () => {
      const { left, right } = makeData();
      const onChange = jest.fn();
      render(<TransferList left={left} right={right} onChange={onChange} />);

      fireEvent.click(screen.getByText('Apple'));
      fireEvent.click(screen.getByText('Banana'));

      const [moveRight] = screen.getAllByRole('button');
      fireEvent.click(moveRight);

      expect(onChange).toHaveBeenCalledWith(
        ['Cherry'],
        ['Date', 'Elderberry', 'Apple', 'Banana']
      );
    });

    it('clears selection after items are moved', () => {
      const { left, right } = makeData();
      const onChange = jest.fn();
      render(<TransferList left={left} right={right} onChange={onChange} />);

      fireEvent.click(screen.getByText('Apple'));
      const [moveRight] = screen.getAllByRole('button');
      fireEvent.click(moveRight);

      const highlighted = document.querySelectorAll('.bg-rds-primary-container');
      expect(highlighted).toHaveLength(0);
    });
  });

  describe('moving items right to left', () => {
    it('calls onChange with the selected right items moved to the left list', () => {
      const { left, right } = makeData();
      const onChange = jest.fn();
      render(<TransferList left={left} right={right} onChange={onChange} />);

      fireEvent.click(screen.getByText('Date'));

      const buttons = screen.getAllByRole('button');
      fireEvent.click(buttons[1]);

      expect(onChange).toHaveBeenCalledWith(
        ['Apple', 'Banana', 'Cherry', 'Date'],
        ['Elderberry']
      );
    });
  });
});
