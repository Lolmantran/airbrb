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
});