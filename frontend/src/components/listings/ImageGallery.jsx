import { useState } from 'react';
const ImageGallery = ({ images, title }) => {
    const [selectedImage, setSelectedImage] = useState(0);
    if (!images || images.length === 0) {
        return (
            <div className='w-full h-96 bg-gray-200 rounded-lg flex items-center justify-center'>
                <p className='text-gray-500'>No images available</p>
            </div>
        );
    };
    const isYouTube = (url) => url && url.includes('youtube');

    return (
        <div className='space-y-4'>
            {/* Main Image */}
            <div className="relative h-96 bg-gray-200 rounded-lg overflow-hidden">
            {isYouTube(images[selectedImage]) ? (
                <iframe 
                    src={images[selectedImage]}
                    title={title}
                    className='w-full h-full'
                    allowFullScreen
                />
            ) : (
                <img
                    src={images[selectedImage]}
                    alt={`${title} - Image ${selectedImage + 1}`}
                    className="w-full h-full object-cover"
                />
            )}
            </div>
            {/* Thumbnail */}
            {images.length > 1 && (
                <div className='grid grid-cols-4 md:grid-cols-6 gap-2'>
                    {images.map((image, index) => (
                        <button
                            key={index}
                            onClick={() => setSelectedImage(index)}
                            className={`relative h-20 rounded-lg overflow-hidden border-2 transition-all ${
                                selectedImage === index
                                ? 'border-pink-600 scale-105'
                                : 'border-gray-300 hover:border-pink-400'
                                }`}   
                        >
                            {isYouTube(image) ? (
                                <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                                    <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M10 16.5l6-4.5-6-4.5v9zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" />
                                    </svg>
                                </div>) : (
                                    <img 
                                        src={image}
                                        alt={`Thumbnail ${index + 1}`}
                                        className='w-full h-full object-cover'
                                    />
                                )}
                        </button>
                    ))}
                </div>
            )}
        </div>
        
    )
}
export default ImageGallery;