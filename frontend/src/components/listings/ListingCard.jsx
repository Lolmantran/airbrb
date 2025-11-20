import { useNavigate } from 'react-router-dom';
import StarRating from './StarRating';

const ListingCard = ({ listing, onDelete, onPublish }) => {
  const navigate = useNavigate();

  const totalBeds = listing.metadata?.bedrooms?.reduce((total, bedroom) => {
    return total + bedroom.beds.reduce((sum, bed) => sum + bed.count, 0);
  }, 0) || 0;

  const reviews = listing.reviews || [];
  const averageRating = reviews.length > 0
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0;

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      {/* Thumbnail */}
      <div className="relative h-48 bg-gray-200">
        <img
          src={listing.thumbnail}
          alt={listing.title}
          className="w-full h-full object-cover"
        />
        {listing.published && (
          <span className="absolute top-3 right-3 px-3 py-1 bg-green-600 text-white text-xs font-medium rounded-full">
            Published
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1">
          {listing.title}
        </h3>
        
        <p className="text-gray-600 text-sm mb-3 line-clamp-1">
          {listing.address}
        </p>

        <div className="flex items-center gap-4 mb-3 text-sm text-gray-600">
          <span className="flex items-center">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            {listing.metadata?.bedrooms?.length || 0} bed
          </span>
          <span className="flex items-center">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            {totalBeds} beds
          </span>
          <span className="flex items-center">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
            </svg>
            {listing.metadata?.bathrooms || 0} bath
          </span>
        </div>

        <div className="flex items-center justify-between mb-4">
          <StarRating rating={averageRating} reviewCount={reviews.length} />
          <p className="text-xl font-bold text-pink-600">
            ${listing.price}<span className="text-sm text-gray-600">/night</span>
          </p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => navigate(`/edit-listing/${listing.id}`)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              Edit
            </button>
            <button
              onClick={() => onPublish(listing)}
              className={`px-4 py-2 rounded-lg transition-colors text-sm font-medium ${
                listing.published
                  ? 'bg-yellow-600 text-white hover:bg-yellow-700'
                  : 'bg-green-600 text-white hover:bg-green-700'
              }`}
            >
              {listing.published ? 'Unpublish' : 'Publish'}
            </button>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            {listing.published && (
              <button
                onClick={() => navigate(`/hosted-listings/${listing.id}/bookings`)}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium flex items-center justify-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                Bookings
              </button>
            )}
            <button
              onClick={() => onDelete(listing)}
              className={`px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium ${
                listing.published ? '' : 'col-span-2'
              }`}
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ListingCard;