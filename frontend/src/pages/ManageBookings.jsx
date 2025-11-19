import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { listings, bookings as bookingsApi} from "../services/api";
import ListingAnalytics from '../components/listings/ListingAnalytics';
import BookingRequestsList from '../components/listings/BookingRequestsList';
import Toast from '../components/common/Toast';
const ManageBookings = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [listingBookings, setListingBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  useEffect(() => {
    fetchData();
  }, [id]);
  
  const fetchData = async () => {
    setIsLoading(true);
    try {
      const listingResponse = await listings.getById(id);
      setListing(listingResponse.listing);
      const bookingsResponse = await bookingsApi.getAll();
      // Filter bookings for this listing
      const filteredBookings = bookingsResponse.bookings.filter(
        booking => booking.listingId === id
      );
      setListingBookings(filteredBookings);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }
  const handleAccept = async (bookingId) => {
    try {
      await bookingsApi.accept(bookingId);
      setSuccess('Booking accepted successfully!');
      await fetchData();
    } catch (err) {
      setError(err.message);
    }
  }
  const handleDecline = async (bookingId) => {
    try {
      await bookingsApi.decline(bookingId);
      setSuccess('Booking Declined');
      await fetchData();
    } catch (err) {
      setError(err.message);
    }
  };
  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600"></div>
        <p className="text-gray-600 mt-4">Loading booking requests...</p>
      </div>
    );
  }
  if (!listing) {
    return (
      <div className="max-w-7xl mx-auto">
        <Toast message={error || 'Listing not found'} type="error" onClose={() => navigate('/hosted-listings')} />
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Listing Not Found</h2>
          <button
            onClick={() => navigate('/hosted-listings')}
            className="px-6 py-3 bg-pink-600 text-white rounded-lg hover:bg-pink-700"
          >
            Back to My Listings
          </button>
        </div>
      </div>
    );
  }
  return (
        <div className="max-w-7xl mx-auto">
          {error && <Toast message={error} type="error" onClose={() => setError('')} />}
          {success && <Toast message={success} type="success" onClose={() => setSuccess('')} />}
          {/* Back Button */}
          <button 
          onClick={() => navigate('/hosted-listings')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to My Listings
          </button>
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Manage Bookings
            </h1>
            <p className="text-lg text-gray-600">{listing.title}</p>
            <p className="text-sm text-gray-500">{listing.address}</p>
          </div>
          {/* Analytics */}
          <ListingAnalytics listing={listing} bookings={listingBookings}/>
          {/* Booking Requests */}
          <BookingRequestsList
            bookings={listingBookings}
            onAccept={handleAccept}
            onDecline={handleDecline}
          />
        </div>
  )
}

export default ManageBookings;