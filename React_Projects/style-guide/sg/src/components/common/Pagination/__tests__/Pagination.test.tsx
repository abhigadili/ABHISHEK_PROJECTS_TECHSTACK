import React from 'react';
import { render, screen, fireEvent } from '../../../../test/test-utils';
import { Pagination } from '../Pagination';

describe('Pagination', () => {
  describe('rendering page buttons', () => {
    it('renders pagination with the correct number of page buttons', () => {
      render(<Pagination count={5} page={1} />);

      // MUI Pagination renders page buttons as list items with role button
      expect(screen.getByRole('button', { name: 'page 1' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Go to page 2' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Go to page 5' })).toBeInTheDocument();
    });

    it('renders previous and next navigation buttons', () => {
      render(<Pagination count={10} page={3} />);

      expect(screen.getByRole('button', { name: 'Go to previous page' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Go to next page' })).toBeInTheDocument();
    });

    it('renders inside a navigation landmark', () => {
      render(<Pagination count={5} page={1} />);

      expect(screen.getByRole('navigation', { name: 'pagination navigation' })).toBeInTheDocument();
    });
  });

  describe('current page indication', () => {
    it('indicates the current page with aria-current', () => {
      render(<Pagination count={10} page={3} />);

      const currentPageButton = screen.getByRole('button', { name: 'page 3' });
      expect(currentPageButton).toHaveAttribute('aria-current', 'page');
    });

    it('does not mark non-current pages with aria-current', () => {
      render(<Pagination count={10} page={3} />);

      const otherPageButton = screen.getByRole('button', { name: 'Go to page 2' });
      expect(otherPageButton).not.toHaveAttribute('aria-current');
    });
  });

  describe('navigation callbacks', () => {
    it('fires onChange when clicking the next page button', () => {
      const handleChange = jest.fn();
      render(<Pagination count={10} page={3} onChange={handleChange} />);

      fireEvent.click(screen.getByRole('button', { name: 'Go to next page' }));

      expect(handleChange).toHaveBeenCalledTimes(1);
    });

    it('fires onChange when clicking the previous page button', () => {
      const handleChange = jest.fn();
      render(<Pagination count={10} page={3} onChange={handleChange} />);

      fireEvent.click(screen.getByRole('button', { name: 'Go to previous page' }));

      expect(handleChange).toHaveBeenCalledTimes(1);
    });

    it('fires onChange when clicking a specific page number', () => {
      const handleChange = jest.fn();
      render(<Pagination count={10} page={1} onChange={handleChange} />);

      fireEvent.click(screen.getByRole('button', { name: 'Go to page 5' }));

      expect(handleChange).toHaveBeenCalledTimes(1);
    });
  });

  describe('disabled boundary buttons', () => {
    it('disables the previous button on the first page', () => {
      render(<Pagination count={5} page={1} />);

      const prevButton = screen.getByRole('button', { name: 'Go to previous page' });
      expect(prevButton).toBeDisabled();
    });

    it('disables the next button on the last page', () => {
      render(<Pagination count={5} page={5} />);

      const nextButton = screen.getByRole('button', { name: 'Go to next page' });
      expect(nextButton).toBeDisabled();
    });
  });

  describe('className forwarding', () => {
    it('applies default M3 text class', () => {
      const { container } = render(<Pagination count={5} page={1} />);

      const root = container.querySelector('.MuiPagination-root') as HTMLElement;
      expect(root.className).toContain('text-rds-on-surface');
    });

    it('forwards custom className to the root element', () => {
      const { container } = render(
        <Pagination count={5} page={1} className="my-pagination" />
      );

      const root = container.querySelector('.MuiPagination-root') as HTMLElement;
      expect(root.className).toContain('my-pagination');
    });
  });

  describe('prop forwarding', () => {
    it('supports the disabled prop to disable all buttons', () => {
      render(<Pagination count={5} page={2} disabled />);

      const buttons = screen.getAllByRole('button');
      buttons.forEach((button) => {
        expect(button).toBeDisabled();
      });
    });
  });
});
