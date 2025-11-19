import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import ThumbnailUpload from '../components/listings/ThumbnailUpload';

describe('ThumbnailUpload Component', () => {
  let mockSetThumbnail;

  beforeEach(() => {
    mockSetThumbnail = vi.fn();
  });

  describe('Rendering', () => {
    it('renders component with label', () => {
      render(<ThumbnailUpload thumbnail="" setThumbnail={mockSetThumbnail} />);
      
      expect(screen.getByText('Listing Thumbnail')).toBeInTheDocument();
    });

    it('renders upload type radio buttons', () => {
      render(<ThumbnailUpload thumbnail="" setThumbnail={mockSetThumbnail} />);
      
      expect(screen.getByLabelText('Upload Image')).toBeInTheDocument();
      expect(screen.getByLabelText('YouTube Video')).toBeInTheDocument();
    });

    it('has image upload selected by default', () => {
      render(<ThumbnailUpload thumbnail="" setThumbnail={mockSetThumbnail} />);
      
      const imageRadio = screen.getByLabelText('Upload Image');
      const youtubeRadio = screen.getByLabelText('YouTube Video');
      
      expect(imageRadio).toBeChecked();
      expect(youtubeRadio).not.toBeChecked();
    });
  });

  describe('Upload Type Toggle', () => {
    it('switches to YouTube input when YouTube radio is selected', () => {
      render(<ThumbnailUpload thumbnail="" setThumbnail={mockSetThumbnail} />);
      
      const youtubeRadio = screen.getByLabelText('YouTube Video');
      fireEvent.click(youtubeRadio);
      
      expect(youtubeRadio).toBeChecked();
      expect(screen.getByPlaceholderText('https://www.youtube.com/embed/VIDEO_ID')).toBeInTheDocument();
    });

    it('switches back to image input when image radio is selected', () => {
      render(<ThumbnailUpload thumbnail="" setThumbnail={mockSetThumbnail} />);
      
      // Switch to YouTube
      const youtubeRadio = screen.getByLabelText('YouTube Video');
      fireEvent.click(youtubeRadio);
      
      // Switch back to image
      const imageRadio = screen.getByLabelText('Upload Image');
      fireEvent.click(imageRadio);
      
      expect(imageRadio).toBeChecked();
      expect(screen.queryByPlaceholderText('https://www.youtube.com/embed/VIDEO_ID')).not.toBeInTheDocument();
    });

    it('updates uploadType state when radio button changes', () => {
      render(<ThumbnailUpload thumbnail="" setThumbnail={mockSetThumbnail} />);
      
      const imageRadio = screen.getByLabelText('Upload Image');
      const youtubeRadio = screen.getByLabelText('YouTube Video');
      
      // Initially image is selected
      expect(imageRadio).toBeChecked();
      
      // Click YouTube
      fireEvent.click(youtubeRadio);
      expect(youtubeRadio).toBeChecked();
      expect(imageRadio).not.toBeChecked();
      
      // Click image again
      fireEvent.click(imageRadio);
      expect(imageRadio).toBeChecked();
      expect(youtubeRadio).not.toBeChecked();
    });
  });

  describe('Image Upload', () => {

    it('displays image preview when thumbnail is set', () => {
      const imageThumbnail = 'data:image/png;base64,fakebase64data';
      render(<ThumbnailUpload thumbnail={imageThumbnail} setThumbnail={mockSetThumbnail} />);
      
      const preview = screen.getByAltText('Thumbnail preview');
      expect(preview).toBeInTheDocument();
      expect(preview).toHaveAttribute('src', imageThumbnail);
      expect(preview).toHaveClass('mt-3', 'w-full', 'h-48', 'object-cover', 'rounded-lg');
    });

    it('does not display preview when thumbnail is empty', () => {
      render(<ThumbnailUpload thumbnail="" setThumbnail={mockSetThumbnail} />);
      
      expect(screen.queryByAltText('Thumbnail preview')).not.toBeInTheDocument();
    });

    it('does not display image preview when thumbnail is YouTube URL', () => {
      render(<ThumbnailUpload thumbnail="https://www.youtube.com/embed/abc123" setThumbnail={mockSetThumbnail} />);
      
      expect(screen.queryByAltText('Thumbnail preview')).not.toBeInTheDocument();
    });
  });

  describe('YouTube URL Input', () => {
    it('renders YouTube URL input when YouTube option is selected', () => {
      render(<ThumbnailUpload thumbnail="" setThumbnail={mockSetThumbnail} />);
      
      const youtubeRadio = screen.getByLabelText('YouTube Video');
      fireEvent.click(youtubeRadio);
      
      const urlInput = screen.getByPlaceholderText('https://www.youtube.com/embed/VIDEO_ID');
      expect(urlInput).toBeInTheDocument();
      expect(urlInput).toHaveAttribute('type', 'url');
    });

    it('shows help text for YouTube URL format', () => {
      render(<ThumbnailUpload thumbnail="" setThumbnail={mockSetThumbnail} />);
      
      const youtubeRadio = screen.getByLabelText('YouTube Video');
      fireEvent.click(youtubeRadio);
      
      expect(screen.getByText('Use YouTube embed URL format: https://www.youtube.com/embed/VIDEO_ID')).toBeInTheDocument();
    });

    it('calls setThumbnail when YouTube URL is entered', () => {
      render(<ThumbnailUpload thumbnail="" setThumbnail={mockSetThumbnail} />);
      
      const youtubeRadio = screen.getByLabelText('YouTube Video');
      fireEvent.click(youtubeRadio);
      
      const urlInput = screen.getByPlaceholderText('https://www.youtube.com/embed/VIDEO_ID');
      fireEvent.change(urlInput, { target: { value: 'https://www.youtube.com/embed/abc123' } });
      
      expect(mockSetThumbnail).toHaveBeenCalledWith('https://www.youtube.com/embed/abc123');
    });

    it('displays value in YouTube input when thumbnail is YouTube URL', () => {
      const youtubeUrl = 'https://www.youtube.com/embed/test123';
      render(<ThumbnailUpload thumbnail={youtubeUrl} setThumbnail={mockSetThumbnail} />);
      
      const youtubeRadio = screen.getByLabelText('YouTube Video');
      fireEvent.click(youtubeRadio);
      
      const urlInput = screen.getByPlaceholderText('https://www.youtube.com/embed/VIDEO_ID');
      expect(urlInput).toHaveValue(youtubeUrl);
    });

    it('displays empty value in YouTube input when thumbnail is not YouTube URL', () => {
      render(<ThumbnailUpload thumbnail="data:image/png;base64,abc" setThumbnail={mockSetThumbnail} />);
      
      const youtubeRadio = screen.getByLabelText('YouTube Video');
      fireEvent.click(youtubeRadio);
      
      const urlInput = screen.getByPlaceholderText('https://www.youtube.com/embed/VIDEO_ID');
      expect(urlInput).toHaveValue('');
    });

    it('displays YouTube iframe preview when YouTube URL is set', () => {
      const youtubeUrl = 'https://www.youtube.com/embed/xyz789';
      render(<ThumbnailUpload thumbnail={youtubeUrl} setThumbnail={mockSetThumbnail} />);
      
      const youtubeRadio = screen.getByLabelText('YouTube Video');
      fireEvent.click(youtubeRadio);
      
      const iframe = screen.getByTitle('YouTube preview');
      expect(iframe).toBeInTheDocument();
      expect(iframe).toHaveAttribute('src', youtubeUrl);
      expect(iframe).toHaveClass('mt-3', 'w-full', 'h-48', 'rounded-lg');
      expect(iframe).toHaveAttribute('allowFullScreen');
    });

    it('does not display YouTube preview when URL is empty', () => {
      render(<ThumbnailUpload thumbnail="" setThumbnail={mockSetThumbnail} />);
      
      const youtubeRadio = screen.getByLabelText('YouTube Video');
      fireEvent.click(youtubeRadio);
      
      expect(screen.queryByTitle('YouTube preview')).not.toBeInTheDocument();
    });

    it('does not display YouTube preview when thumbnail does not contain youtube', () => {
      render(<ThumbnailUpload thumbnail="data:image/png;base64,abc" setThumbnail={mockSetThumbnail} />);
      
      const youtubeRadio = screen.getByLabelText('YouTube Video');
      fireEvent.click(youtubeRadio);
      
      expect(screen.queryByTitle('YouTube preview')).not.toBeInTheDocument();
    });
  });

  describe('CSS Classes', () => {

    it('applies correct classes to radio buttons', () => {
      render(<ThumbnailUpload thumbnail="" setThumbnail={mockSetThumbnail} />);
      
      const imageRadio = screen.getByLabelText('Upload Image');
      const youtubeRadio = screen.getByLabelText('YouTube Video');
      
      expect(imageRadio).toHaveClass('mr-2', 'text-pink-600', 'focus:ring-pink-500');
      expect(youtubeRadio).toHaveClass('mr-2', 'text-pink-600', 'focus:ring-pink-500');
    });

    it('applies correct classes to YouTube URL input', () => {
      render(<ThumbnailUpload thumbnail="" setThumbnail={mockSetThumbnail} />);
      
      const youtubeRadio = screen.getByLabelText('YouTube Video');
      fireEvent.click(youtubeRadio);
      
      const urlInput = screen.getByPlaceholderText('https://www.youtube.com/embed/VIDEO_ID');
      expect(urlInput).toHaveClass('w-full', 'px-3', 'py-2', 'border', 'border-gray-300', 'rounded-lg', 'focus:ring-2', 'focus:ring-pink-500', 'focus:border-pink-500');
    });
  });

  describe('Edge Cases', () => {
    it('handles rapid switching between upload types', () => {
      render(<ThumbnailUpload thumbnail="" setThumbnail={mockSetThumbnail} />);
      
      const imageRadio = screen.getByLabelText('Upload Image');
      const youtubeRadio = screen.getByLabelText('YouTube Video');
      
      // Rapid switching
      fireEvent.click(youtubeRadio);
      fireEvent.click(imageRadio);
      fireEvent.click(youtubeRadio);
      fireEvent.click(imageRadio);
      
      expect(imageRadio).toBeChecked();
    });

    it('handles non-YouTube URL in YouTube input', () => {
      render(<ThumbnailUpload thumbnail="" setThumbnail={mockSetThumbnail} />);
      
      const youtubeRadio = screen.getByLabelText('YouTube Video');
      fireEvent.click(youtubeRadio);
      
      const urlInput = screen.getByPlaceholderText('https://www.youtube.com/embed/VIDEO_ID');
      fireEvent.change(urlInput, { target: { value: 'https://example.com/video' } });
      
      expect(mockSetThumbnail).toHaveBeenCalledWith('https://example.com/video');
    });

    it('handles thumbnail prop change from image to YouTube', () => {
      const { rerender } = render(
        <ThumbnailUpload thumbnail="data:image/png;base64,abc" setThumbnail={mockSetThumbnail} />
      );
      
      expect(screen.getByAltText('Thumbnail preview')).toBeInTheDocument();
      
      // Switch to YouTube mode
      const youtubeRadio = screen.getByLabelText('YouTube Video');
      fireEvent.click(youtubeRadio);
      
      // Update prop to YouTube URL
      rerender(
        <ThumbnailUpload thumbnail="https://www.youtube.com/embed/abc123" setThumbnail={mockSetThumbnail} />
      );
      
      expect(screen.getByTitle('YouTube preview')).toBeInTheDocument();
      expect(screen.queryByAltText('Thumbnail preview')).not.toBeInTheDocument();
    });

    it('handles thumbnail prop change from YouTube to image', () => {
      const { rerender } = render(
        <ThumbnailUpload thumbnail="https://www.youtube.com/embed/abc123" setThumbnail={mockSetThumbnail} />
      );
      
      // Switch to image mode
      const imageRadio = screen.getByLabelText('Upload Image');
      fireEvent.click(imageRadio);
      
      // Update prop to image
      rerender(
        <ThumbnailUpload thumbnail="data:image/png;base64,abc" setThumbnail={mockSetThumbnail} />
      );
      
      expect(screen.getByAltText('Thumbnail preview')).toBeInTheDocument();
    });

    it('handles partial YouTube URLs', () => {
      render(<ThumbnailUpload thumbnail="youtube.com/embed" setThumbnail={mockSetThumbnail} />);
      
      const youtubeRadio = screen.getByLabelText('YouTube Video');
      fireEvent.click(youtubeRadio);
      
      // Should show preview if it contains 'youtube'
      expect(screen.getByTitle('YouTube preview')).toBeInTheDocument();
    });

    it('handles case-sensitive YouTube URL check', () => {
      render(<ThumbnailUpload thumbnail="https://www.YOUTUBE.com/embed/abc" setThumbnail={mockSetThumbnail} />);
      
      const youtubeRadio = screen.getByLabelText('YouTube Video');
      fireEvent.click(youtubeRadio);
      
      // Case-insensitive check - 'YOUTUBE' should still work
      const urlInput = screen.getByPlaceholderText('https://www.youtube.com/embed/VIDEO_ID');
      expect(urlInput).toHaveValue('');
    });
  });
});