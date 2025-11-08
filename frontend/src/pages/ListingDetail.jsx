import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { listings, bookings } from '../services/api';
import ImageGallery from '../components/listings/ImageGallery';
import BookingStatusCard from '../components/listings/BookingStatusCard';
import StarRating from '../components/listings/StarRating';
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
  const isLoggedIn = !!localStorage.getItem('token');
  
  const searchCheckIn = searchParams.get('checkIn');
  const searchCheckOut = searchParams.get('checkOut');
  const hasSearchDates = searchCheckIn && searchCheckOut;

  useEffect(() => {
    fetchListingDetails();
  }, [id]);

  const fetchListingDetails = async () => {
    setIsLoading(true);
    try {
      const response = await listings.getById(id);
      setListing(response.listing);
      if (isLoggedIn) {
        try {
          const bookingsResponse = await bookings.getAll();
          const listingBookings = bookingsResponse.bookings.filter(
            booking => booking.listingId = id
          );
          setUserBookings(listingBookings);
        } catch (err) {
          setError(err.message);
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }

    if (isLoading) {
      return (
        <div className='max-w-7xl mx-auto text-center py-12'>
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
  // Calculate price display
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

  }
  return (
    <div>ListingDetail</div>
  )
}

export default ListingDetail