import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import Toast from '../components/common/Toast';

describe('Toast Component', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders toast with error message', () => {
    const mockOnClose = vi.fn();
    render(<Toast message="Error occurred" type="error" onClose={mockOnClose} />);
    
    expect(screen.getByText('Error occurred')).toBeInTheDocument();
  });

  it('renders toast with success message', () => {
    const mockOnClose = vi.fn();
    render(<Toast message="Success!" type="success" onClose={mockOnClose} />);
    
    expect(screen.getByText('Success!')).toBeInTheDocument();
  });

  it('renders toast with info message', () => {
    const mockOnClose = vi.fn();
    render(<Toast message="Info message" type="info" onClose={mockOnClose} />);
    
    expect(screen.getByText('Info message')).toBeInTheDocument();
  });

  it('applies correct background color for error type', () => {
    const mockOnClose = vi.fn();
    const { container } = render(
      <Toast message="Error message" type="error" onClose={mockOnClose} />
    );
    
    const toastElement = container.querySelector('.bg-red-500');
    expect(toastElement).toBeInTheDocument();
  });

  it('applies correct background color for success type', () => {
    const mockOnClose = vi.fn();
    const { container } = render(
      <Toast message="Success message" type="success" onClose={mockOnClose} />
    );
    
    const toastElement = container.querySelector('.bg-green-500');
    expect(toastElement).toBeInTheDocument();
  });

  it('applies correct background color for info type', () => {
    const mockOnClose = vi.fn();
    const { container } = render(
      <Toast message="Info message" type="info" onClose={mockOnClose} />
    );
    
    const toastElement = container.querySelector('.bg-blue-500');
    expect(toastElement).toBeInTheDocument();
  });

  it('defaults to error type when type is not specified', () => {
    const mockOnClose = vi.fn();
    const { container } = render(
      <Toast message="Default message" onClose={mockOnClose} />
    );
    
    const toastElement = container.querySelector('.bg-red-500');
    expect(toastElement).toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', () => {
    const mockOnClose = vi.fn();
    render(<Toast message="Test message" type="error" onClose={mockOnClose} />);
    
    const closeButton = screen.getByRole('button');
    fireEvent.click(closeButton);
    
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('automatically closes after 5 seconds', () => {
    const mockOnClose = vi.fn();
    render(<Toast message="Auto close test" type="success" onClose={mockOnClose} />);
    
    expect(mockOnClose).not.toHaveBeenCalled();
    
    // Fast-forward time by 5 seconds
    vi.advanceTimersByTime(5000);
    
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('does not auto-close before 5 seconds', () => {
    const mockOnClose = vi.fn();
    render(<Toast message="Wait test" type="error" onClose={mockOnClose} />);
    
    // Fast-forward time by 4 seconds (less than 5)
    vi.advanceTimersByTime(4000);
    
    expect(mockOnClose).not.toHaveBeenCalled();
  });

  it('clears timeout when unmounted', () => {
    const mockOnClose = vi.fn();
    const { unmount } = render(
      <Toast message="Unmount test" type="success" onClose={mockOnClose} />
    );
    
    unmount();
    
    // Fast-forward time after unmount
    vi.advanceTimersByTime(5000);
    
    // onClose should not be called because component was unmounted
    expect(mockOnClose).not.toHaveBeenCalled();
  });

  it('renders close button with correct SVG icon', () => {
    const mockOnClose = vi.fn();
    render(<Toast message="Icon test" type="error" onClose={mockOnClose} />);
    
    const closeButton = screen.getByRole('button');
    const svg = closeButton.querySelector('svg');
    
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveClass('w-5', 'h-5');
  });

  it('has correct CSS classes for positioning and animation', () => {
    const mockOnClose = vi.fn();
    const { container } = render(
      <Toast message="Style test" type="error" onClose={mockOnClose} />
    );
    
    const toastElement = container.firstChild;
    
    expect(toastElement).toHaveClass('fixed');
    expect(toastElement).toHaveClass('top-20');
    expect(toastElement).toHaveClass('right-4');
    expect(toastElement).toHaveClass('z-50');
    expect(toastElement).toHaveClass('animate-slide-in');
  });

  it('renders with white text color', () => {
    const mockOnClose = vi.fn();
    const { container } = render(
      <Toast message="Text color test" type="success" onClose={mockOnClose} />
    );
    
    const toastElement = container.firstChild;
    expect(toastElement).toHaveClass('text-white');
  });

  it('handles multiple rapid clicks on close button', () => {
    const mockOnClose = vi.fn();
    render(<Toast message="Multi-click test" type="error" onClose={mockOnClose} />);
    
    const closeButton = screen.getByRole('button');
    
    fireEvent.click(closeButton);
    fireEvent.click(closeButton);
    fireEvent.click(closeButton);
    
    // Should still only be called once per click
    expect(mockOnClose).toHaveBeenCalledTimes(3);
  });

  it('renders long messages correctly', () => {
    const mockOnClose = vi.fn();
    const longMessage = 'This is a very long error message that should still render correctly in the toast component without breaking the layout or causing any issues';
    
    render(<Toast message={longMessage} type="error" onClose={mockOnClose} />);
    
    expect(screen.getByText(longMessage)).toBeInTheDocument();
  });

});