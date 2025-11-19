import { useState } from 'react';

// Move RatingBar component outside (before RatingBreakdown)
const RatingBar = ({ stars, count, totalReviews, onFilterByRating, hoveredRating, setHoveredRating }) => {
  const getPercentage = (count, total) => {
    if (total === 0) return 0;
    return Math.round((count / total) * 100);
  };

  const percentage = getPercentage(count, totalReviews);

  return (
    <button
      onClick={() => onFilterByRating(stars)}
      onMouseEnter={() => setHoveredRating(stars)}
      onMouseLeave={() => setHoveredRating(null)}
      className="flex items-center gap-3 w-full hover:bg-gray-50 p-2 rounded-lg transition-colors relative group"
    >
      {/* Star Label */}
      <span className="text-sm font-medium text-gray-700 w-12">
        {stars} {stars === 1 ? 'star' : 'stars'}
      </span>

      {/* Progress Bar */}
      <div className="flex-1 relative">
        <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
          <div
            className="bg-yellow-400 h-full transition-all duration-300"
            style={{ width: `${percentage}%` }}
          />
        </div>
        
        {/* Tooltip on hover */}
        {hoveredRating === stars && (
          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg whitespace-nowrap z-10">
            <div className="text-center">
              <p className="font-semibold">{percentage}% ({count} reviews)</p>
              <p className="text-gray-300">{count} of {totalReviews} total</p>
            </div>
            {/* Arrow */}
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900" />
          </div>
        )}
      </div>

      {/* Count */}
      <span className="text-sm text-gray-600 w-16 text-right">
        {count}
      </span>

      {/* Click indicator */}
      <svg className="w-4 h-4 text-gray-400 group-hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
      </svg>
    </button>
  );
};

const RatingBreakdown = ({ reviews, onFilterByRating }) => {
  const [hoveredRating, setHoveredRating] = useState(null);

  // Calculate rating distribution
  const getRatingDistribution = () => {
    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    
    reviews.forEach(review => {
      const rating = Math.floor(review.rating);
      if (rating >= 1 && rating <= 5) {
        distribution[rating]++;
      }
    });

    return distribution;
  };

  const distribution = getRatingDistribution();
  const totalReviews = reviews.length;

  // Calculate average rating
  const averageRating = totalReviews > 0
    ? (reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews).toFixed(1)
    : 0;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-lg font-bold text-gray-900 mb-4">Rating Breakdown</h3>
      
      {/* Overall Rating */}
      <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-200">
        <div className="text-center">
          <p className="text-5xl font-bold text-gray-900">{averageRating}</p>
          <div className="flex items-center gap-1 mt-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <svg
                key={star}
                className={`w-5 h-5 ${
                  star <= Math.round(parseFloat(averageRating))
                    ? 'text-yellow-400 fill-current'
                    : 'text-gray-300'
                }`}
                fill={star <= Math.round(parseFloat(averageRating)) ? 'currentColor' : 'none'}
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                />
              </svg>
            ))}
          </div>
          <p className="text-sm text-gray-600 mt-1">{totalReviews} reviews</p>
        </div>

        <div className="flex-1">
          <p className="text-sm text-gray-600 mb-2">Click on a rating to see reviews</p>
        </div>
      </div>

      {/* Rating Bars (5 to 1) */}
      <div className="space-y-2">
        {[5, 4, 3, 2, 1].map((stars) => (
          <RatingBar 
            key={stars} 
            stars={stars} 
            count={distribution[stars]}
            totalReviews={totalReviews}
            onFilterByRating={onFilterByRating}
            hoveredRating={hoveredRating}
            setHoveredRating={setHoveredRating}
          />
        ))}
      </div>
    </div>
  );
};

export default RatingBreakdown;