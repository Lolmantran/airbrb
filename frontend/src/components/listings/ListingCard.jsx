import { useNavigate } from "react-router-dom";
import StarRating from "./StarRating";
const ListingCard = ({ listing, onDelete, onPublish }) => {
    const navigate = useNavigate();
    const totalBeds = listing.metadata?.bedrooms?.reduce((total, bedroom) => {
        return total + bedroom.beds.reduce((sum, bed) => sum + bed.count, 0);
    }, 0) || 0;

    const reviews = listing.reviews || [];
    const averageRating = reviews.length > 0
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0;
    const isYouTube = listing.thumbnail && listing.thumbnail.includes('youtube');

    return (
        <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
        {/* Thumbnail */}
            <div className="relative h-48 bg-gray-200">
                {isYouTube ? (
                    <iframe
                        src={listing.thumbnail}
                        title={listing.title}
                        className="w-full h-full"
                        allowFullScreen
                    />
                ) : (<img
                        src={listing.thumbnail}
                        alt={listing.title}
                        className="w-full h-full object-cover"
                    />
                )}
                {listing.published && (
                    <span className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
                        Published
                    </span>
                )}
            </div>

            {/* Content */}
            <div className="p-4">
                <h3 className="text-xl font-bold text-gray-900 mb-2">{listing.title}</h3>
                <div className="space-y-2 text-sm text-gray-600 mb-4">
                    <p className="flex items-center">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                        {listing.metadata?.propertyType || 'N/A'} 
                    </p>
                    <p className="flex items-center">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                        </svg>
                        {totalBeds} bed{totalBeds !== 1 ? 's' : ''}
                    </p>
                    
                    <p className="flex items-center">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
                        </svg>
                        {listing.metadata?.bathrooms || 0} bathroom{listing.metadata?.bathrooms !== 1 ? 's' : ''}
                    </p>
                </div>
            

                {/* Rating */}
                <div className="mb-4">
                <StarRating rating={averageRating} reviewCount={reviews.length} />
                </div>

                {/* Price */}
                <p className="text-2xl font-bold text-pink-600 mb-4">
                    ${listing.price}
                    <span className="text-sm font-normal text-gray-600"> / night</span>
                </p>
                {/* Actions */}
                <div className="flex gap-2">
                    <button
                        onClick={() => navigate(`/edit-listing/${listing.id}`)}
                        className="flex-1 px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors"
                    >
                        Edit
                    </button>
                    <button
                        onClick={() => onPublish(listing)}
                        className={`flex-1 px-4 py-2 rounded-lg transition-colors ${
                        listing.published
                            ? 'bg-gray-600 text-white hover:bg-gray-700'
                            : 'bg-green-600 text-white hover:bg-green-700'
                        }`}
                    >
                        {listing.published ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                        onClick={() => onDelete(listing)}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                        Delete
                    </button>
                </div>
            </div>
        </div>
    )
}
export default ListingCard;