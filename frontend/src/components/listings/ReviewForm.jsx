import { useState } from 'react'

const ReviewForm = ({ listingId, acceptedBookings, onReviewSuccess }) => {
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [hoveredRating, setHoveredRating] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    if (!acceptedBookings || acceptedBookings.length === 0) {
        return null;
    }
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!comment.trim()) {
            setError('Please write a comment');
            return;
        }
        setIsSubmitting(true);
        try {
            const bookingId = acceptedBookings[0].id;
            const review = {
                rating, 
                comment: comment.trim()
            };
            await onReviewSuccess(listingId, bookingId, review);
            setRating(5);
            setComment('');
        } catch (err) {
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    }
    const renderStars = () => {
        return [1, 2, 3, 4, 5].map((star) => {
            const isFilled = star <= (hoveredRating || rating);
            return (
                <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoveredRating(star)}
                onMouseLeave={() => setHoveredRating(0)}
                className="focus:outline-none transition-transform hover:scale-110"
                >
                <svg
                    className={`w-8 h-8 ${
                    isFilled ? 'text-yellow-400 fill-current' : 'text-gray-300'
                    }`}
                    fill={isFilled ? 'currentColor' : 'none'}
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
                </button>
            );
        });
    };
    return (
        <div className='bg-white rounded-lg shadow-md p-6'>
            <h3 className='text-lg font-bold text-gray-900 mb-4'>Leave a Review</h3>
            <form onSubmit={handleSubmit} className='space-y-4'>
                {/* Rating stars */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Your Rating
                    </label>
                    <div className="flex gap-1">
                        {renderStars()}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                        {rating} {rating === 1 ? 'star' : 'stars'}
                    </p>
                </div>

                {/* Comment */}
                <div>
                    <label htmlFor="comment" className="block text-sm font-medium text-gray-700 mb-2">
                        Your Review
                    </label>
                    <textarea
                        id="comment"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Share your experience with this property..."
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 resize-none"
                        required
                    />
                </div>
                {/* Error Message */}
                {error && (
                    <div className="p-3 bg-red-100 border border-red-300 rounded-lg">
                        <p className="text-sm text-red-800">{error}</p>
                    </div>
                )}
                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={isSubmitting || !comment.trim()}
                    className={`w-full px-6 py-3 font-medium rounded-lg transition-colors ${
                        isSubmitting || !comment.trim()
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-pink-600 text-white hover:bg-pink-700'
                    }`}
                    >
                    {isSubmitting ? (
                        <span className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Submitting...
                        </span>
                    ) : (
                        'Submit Review'
                    )}
                </button>
                <p className="text-xs text-gray-500 text-center">
                    You have {acceptedBookings.length} accepted booking{acceptedBookings.length !== 1 ? 's' : ''} for this property
                </p>
            </form>
        </div>
    )
}

export default ReviewForm;