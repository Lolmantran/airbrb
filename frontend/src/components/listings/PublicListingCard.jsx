import { useNavigate } from "react-router-dom";
import StarRating from "./StarRating";

const PublicListingCard = ({ listing }) => {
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
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow cursor-pointer"
      onClick={() => navigate(`/listing/${listing.id}`)}
    >
      {/* Thumbnail */}
      <div className="relative h-56 bg-gray-200">
        {isYouTube ? (
          <iframe
            src={listing.thumbnail}
            title={listing.title}
            className="w-full h-full"
            allowFullScreen
          />
        ) : (
          <img
            src={listing.thumbnail}
            alt={listing.title}
            className="w-full h-full object-cover"
          />
        )}
      </div>
      {/* Content */}
      <div className="p-4">
        <h3 className="text-xl font-bold text-gray-900 mb-2 truncate">{listing.title}</h3>
        {/* Property Type and Location */}
        <div className="space-y-1 text-sm text-gray-600 mb-3">
          <p className="flex items-center">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            {listing.metadata?.propertyType || 'Property'}
          </p>
          
          <p className="flex items-center">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            {listing.address}
          </p>
        </div>
        {/* Beds and Bathrooms */}
        <div className="flex gap-4 text-sm text-gray-600 mb-3">
          <span className="flex items-center">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            {totalBeds} bed{totalBeds !== 1 ? 's' : ''}
          </span>
          <span className="flex items-center">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
            </svg>
            {listing.metadata?.bathrooms || 0} bath{listing.metadata?.bathrooms !== 1 ? 's' : ''}
          </span>
        </div>
        {/* Rating and Reviews */}
        <div className="mb-3">
          <StarRating rating={averageRating} reviewCount={reviews.length} />
        </div>
        {/* Price */}
        <div className="flex justify-between items-center pt-3 border-t border-gray-200">
          <p className="text-2xl font-bold text-pink-600">
            ${listing.price}
            <span className="text-sm font-normal text-gray-600"> / night</span>
          </p>
        </div>
      </div>
    </div>
  )
};
export default PublicListingCard;