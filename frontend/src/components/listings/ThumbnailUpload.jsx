import { useState } from 'react';

const ThumbnailUpload = ({ thumbnail, setThumbnail }) => {
    const [uploadType, setUploadType] = useState('image');
    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setThumbnail(reader.result);
            }
            reader.readAsDataURL(file);
        }
    };
    const handleYouTubeUrl = (url) => {
        setThumbnail(url);
    };

    return (
        <div className='space-y-3'>
            <label className='flex items-center'>
                Listing Thumbnail
            </label>

            <div className='flex gap-4 mb-3'>
                <label className='flex items-center'>
                    <input
                    type='radio'
                    value='image'
                    checked={uploadType === 'image'}
                    onChange={(e) => setUploadType(e.target.value)}
                    className='mr-2 text-pink-600 focus:ring-pink-500'
                    />
                    Upload Image
                </label>
                <label className="flex items-center">
                    <input
                        type="radio"
                        value="youtube"
                        checked={uploadType === 'youtube'}
                        onChange={(e) => setUploadType(e.target.value)}
                        className="mr-2 text-pink-600 focus:ring-pink-500"
                    />
                    YouTube Video
                </label>
            </div>
            
            {uploadType === 'image' ? (
                <div>
                    <input
                        type="file"
                        accept='image/*'
                        onChange={handleImageUpload}
                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-pink-50 file:text-pink-700 hover:file:bg-pink-100"
                    />
                    {thumbnail && !thumbnail.includes('youtube') && (
                        <img src={thumbnail} alt="Thumbnail preview" className="mt-3 w-full h-48 object-cover rounded-lg" />
                    )}
                </div>
            ): (
                <div>
                    <input
                        type="url"
                        placeholder="https://www.youtube.com/embed/VIDEO_ID"
                        value={thumbnail && thumbnail.includes('youtube') ? thumbnail : ''}
                        onChange={(e) => handleYouTubeUrl(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                        Use YouTube embed URL format: https://www.youtube.com/embed/VIDEO_ID
                    </p>
                    {thumbnail && thumbnail.includes('youtube') && (
                        <iframe
                        src={thumbnail}
                        title="YouTube preview"
                        className="mt-3 w-full h-48 rounded-lg"
                        allowFullScreen
                        />
                    )}
                </div>
            )}
        </div>
    )
}

export default ThumbnailUpload