import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { listings, bookings, reviews as reviewsApi } from '../services/api';
import ImageGallery from '../components/listings/ImageGallery';
import BookingStatusCard from '../components/listings/BookingStatusCard';
import BookingForm from '../components/listings/BookingForm';
import ReviewForm from '../components/listings/ReviewForm';
import StarRating from '../components/listings/StarRating';
import RatingBreakdown from '../components/listings/RatingBreakdown';
import ReviewsModal from '../components/listings/ReviewsModal';
import Toast from '../components/common/Toast';
import { calculateNights } from '../services/helper';

const ListingDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [listing, setListing] = useState(null);
  const [userBookings, setUserBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [reviewsModalOpen, setReviewsModalOpen] = useState(false);
  const [selectedRatingFilter, setSelectedRatingFilter] = useState(null);

  const isLoggedIn = !!localStorage.getItem('token');
  
  // Check if user came from search with date range
  const searchCheckIn = searchParams.get('checkIn');
  const searchCheckOut = searchParams.get('checkOut');
  const hasSearchDates = searchCheckIn && searchCheckOut;

  useEffect(() => {
    fetchListingDetails();
  }, [id]);

  const fetchListingDetails = async () => {
    setIsLoading(true);
    try {
      // Fetch listing details
      const response = await listings.getById(id);
      setListing(response.listing);

      // Fetch user's bookings if logged in
      if (isLoggedIn) {
        await fetchUserBookings();
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch listing details');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUserBookings = async () => {
    try {
      const bookingsResponse = await bookings.getAll();
      const listingBookings = bookingsResponse.bookings.filter(
        booking => booking.listingId === id
      );
      setUserBookings(listingBookings);
    } catch (err) {
      console.error('Failed to fetch bookings:', err);
    }
  };

  const handleBookingSuccess = async (dateRange, totalPrice) => {
    try {
      await bookings.create(id, dateRange, totalPrice);
      setSuccess(`Booking request submitted! Your booking for ${calculateNights(dateRange.start, dateRange.end)} night(s) is pending approval.`);
      
      // Refresh user bookings
      await fetchUserBookings();
    } catch (err) {
      throw new Error(err.message || 'Failed to create booking');
    }
  };

  const handleReviewSuccess = async (listingId, bookingId, review) => {
    try {
      await reviewsApi.create(listingId, bookingId, review);
      setSuccess('Review submitted successfully!');
      
      // Refresh listing to show new review
      const response = await listings.getById(id);
      setListing(response.listing);
    } catch (err) {
      throw new Error(err.message || 'Failed to submit review');
    }
  };

  const handleFilterByRating = (rating) => {
    setSelectedRatingFilter(rating);
    setReviewsModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600"></div>
        <p className="text-gray-600 mt-4">Loading listing details...</p>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="max-w-7xl mx-auto">
        <Toast message={error || 'Listing not found'} type="error" onClose={() => navigate('/')} />
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Listing Not Found</h2>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-pink-600 text-white rounded-lg hover:bg-pink-700"
          >
            Back to Listings
          </button>
        </div>
      </div>
    );
  }

  // Calculate total beds
  const totalBeds = listing.metadata?.bedrooms?.reduce((total, bedroom) => {
    return total + bedroom.beds.reduce((sum, bed) => sum + bed.count, 0);
  }, 0) || 0;

  // Calculate average rating
  const reviews = listing.reviews || [];
  const averageRating = reviews.length > 0
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0;

  // Prepare images array (thumbnail + additional images)
  const allImages = [listing.thumbnail];
  if (listing.metadata?.images) {
    allImages.push(...listing.metadata.images);
  }

  // Calculate price display for header (based on search)
  let priceDisplay = {
    amount: listing.price,
    label: 'per night'
  };

  if (hasSearchDates) {
    const nights = calculateNights(searchCheckIn, searchCheckOut);
    priceDisplay = {
      amount: listing.price * nights,
      label: `total for ${nights} night${nights !== 1 ? 's' : ''}`
    };
  }

  // Get accepted bookings for review form
  const acceptedBookings = userBookings.filter(booking => booking.status === 'accepted');

  return (
    <div className="max-w-7xl mx-auto">
      {/* Toast Messages */}
      {error && <Toast message={error} type="error" onClose={() => setError('')} />}
      {success && <Toast message={success} type="success" onClose={() => setSuccess('')} />}

      {/* Back Button */}
      <button
        onClick={() => navigate('/')}
        className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors"
      >
        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Listings
      </button>

      {/* Header */}
      <div className="mb-6">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">{listing.title}</h1>
        <div className="flex items-center gap-4 text-gray-600">
          <p className="flex items-center">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            {listing.address}
          </p>
          <StarRating rating={averageRating} reviewCount={reviews.length} />
        </div>
      </div>

      {/* Image Gallery */}
      <div className="mb-8">
        <ImageGallery images={allImages} title={listing.title} />
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Property Info */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Property Details</h2>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <svg className="w-8 h-8 mx-auto mb-2 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                <p className="font-semibold text-gray-900">{listing.metadata?.propertyType || 'Property'}</p>
                <p className="text-xs text-gray-600">Type</p>
              </div>

              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <svg className="w-8 h-8 mx-auto mb-2 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                <p className="font-semibold text-gray-900">{listing.metadata?.bedrooms?.length || 0}</p>
                <p className="text-xs text-gray-600">Bedrooms</p>
              </div>

              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <svg className="w-8 h-8 mx-auto mb-2 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                <p className="font-semibold text-gray-900">{totalBeds}</p>
                <p className="text-xs text-gray-600">Beds</p>
              </div>

              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <svg className="w-8 h-8 mx-auto mb-2 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
                </svg>
                <p className="font-semibold text-gray-900">{listing.metadata?.bathrooms || 0}</p>
                <p className="text-xs text-gray-600">Bathrooms</p>
              </div>
            </div>

            {/* Amenities */}
            {listing.metadata?.amenities && listing.metadata.amenities.length > 0 && (
              <div>
                <h3 className="font-bold text-gray-900 mb-3">Amenities</h3>
                <div className="flex flex-wrap gap-2">
                  {listing.metadata.amenities.map((amenity, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-pink-100 text-pink-800 rounded-full text-sm"
                    >
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Rating Breakdown - NEW */}
          {reviews.length > 0 && (
            <RatingBreakdown
              reviews={reviews}
              onFilterByRating={handleFilterByRating}
            />
          )}

          {/* Reviews Section */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-900">
                Reviews ({reviews.length})
              </h2>
              {reviews.length > 0 && (
                <button
                  onClick={() => {
                    setSelectedRatingFilter(null);
                    setReviewsModalOpen(true);
                  }}
                  className="text-pink-600 hover:text-pink-700 font-medium text-sm"
                >
                  View All
                </button>
              )}
            </div>
            
            {reviews.length === 0 ? (
              <p className="text-gray-600">No reviews yet. Be the first to review!</p>
            ) : (
              <div className="space-y-4">
                {reviews.slice(0, 3).map((review, index) => (
                  <div key={index} className="border-b border-gray-200 pb-4 last:border-0">
                    <div className="flex items-center gap-2 mb-2">
                      <StarRating rating={review.rating} showCount={false} />
                      <span className="text-sm text-gray-600">
                        {review.reviewerName || 'Anonymous'}
                      </span>
                    </div>
                    <p className="text-gray-700">{review.comment}</p>
                  </div>
                ))}
                {reviews.length > 3 && (
                  <button
                    onClick={() => {
                      setSelectedRatingFilter(null);
                      setReviewsModalOpen(true);
                    }}
                    className="text-pink-600 hover:text-pink-700 font-medium text-sm"
                  >
                    Show all {reviews.length} reviews →
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Booking & Status */}
        <div className="space-y-6">
          {/* Booking Form */}
          <BookingForm listing={listing} onBookingSuccess={handleBookingSuccess} />

          {/* User Bookings Status */}
          {isLoggedIn && <BookingStatusCard bookings={userBookings} />}

          {/* Review Form - Only show if user has accepted bookings */}
          {isLoggedIn && acceptedBookings.length > 0 && (
            <ReviewForm 
              listingId={id}
              acceptedBookings={acceptedBookings}
              onReviewSuccess={handleReviewSuccess}
            />
          )}
        </div>
      </div>

      {/* Reviews Modal */}
      <ReviewsModal
        isOpen={reviewsModalOpen}
        onClose={() => setReviewsModalOpen(false)}
        reviews={reviews}
        filterRating={selectedRatingFilter}
      />
    </div>
  );
};

export default ListingDetail;