import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { listings, bookings } from '../services/api';
import ListingCard from '../components/listings/ListingCard';
import DeleteConfirmModal from '../components/listings/DeleteConfirmModal';
import PublishModal from '../components/listings/PublishModal';
import ProfitsGraph from '../components/listings/ProfitsGraph';
import Toast from '../components/common/Toast';

const HostedListings = () => {
  const [myListings, setMyListings] = useState([]);
  const [allBookings, setAllBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, listing: null });
  const [publishModal, setPublishModal] = useState({ isOpen: false, listing: null });
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    fetchData();
  }, [location.key]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      // Fetch listings
      const listingsResponse = await listings.getAll();
      const userEmail = localStorage.getItem('email');
      
      // Filter only listings created by current user
      const userListings = listingsResponse.listings.filter(
        listing => listing.owner === userEmail
      );
      
      // Fetch full details for each listing to get published status
      const detailedListings = await Promise.all(
        userListings.map(async (listing) => {
          try {
            const detailResponse = await listings.getById(listing.id);
            return { ...listing, ...detailResponse.listing };
          } catch (err) {
            console.error(`Failed to fetch details for listing ${listing.id}:`, err);
            return listing; // Return basic listing if details fail
          }
        })
      );
      
      setMyListings(detailedListings);

      // Fetch all bookings for profit graph
      try {
        const bookingsResponse = await bookings.getAll();
        setAllBookings(bookingsResponse.bookings || []);
      } catch (err) {
        console.error('Failed to fetch bookings:', err);
        setAllBookings([]);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch listings');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchListings = async () => {
    setIsLoading(true);
    try {
      const response = await listings.getAll();
      const userEmail = localStorage.getItem('email');
      
      // Filter only listings created by current user
      const userListings = response.listings.filter(
        listing => listing.owner === userEmail
      );
      
      // Fetch full details for each listing to get published status
      const detailedListings = await Promise.all(
        userListings.map(async (listing) => {
          try {
            const detailResponse = await listings.getById(listing.id);
            return { ...listing, ...detailResponse.listing };
          } catch (err) {
            console.error(`Failed to fetch details for listing ${listing.id}:`, err);
            return listing; // Return basic listing if details fail
          }
        })
      );
      
      setMyListings(detailedListings);

      // Refresh bookings too
      try {
        const bookingsResponse = await bookings.getAll();
        setAllBookings(bookingsResponse.bookings || []);
      } catch (err) {
        console.error('Failed to fetch bookings:', err);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch listings');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = (listing) => {
    setDeleteModal({ isOpen: true, listing });
  };

  const confirmDelete = async () => {
    try {
      await listings.delete(deleteModal.listing.id);
      setSuccess('Listing deleted successfully');
      setDeleteModal({ isOpen: false, listing: null });
      await fetchListings();
    } catch (err) {
      setError(err.message || 'Failed to delete listing');
      setDeleteModal({ isOpen: false, listing: null });
    }
  };

  const handlePublishClick = (listing) => {
    if (listing.published) {
      handleUnpublish(listing);
    } else {
      setPublishModal({ isOpen: true, listing });
    }
  };

  const handlePublish = async (availabilityRanges) => {
    try {
      await listings.publish(publishModal.listing.id, availabilityRanges);
      setSuccess('Listing published successfully!');
      setPublishModal({ isOpen: false, listing: null });
      await fetchListings(); // Will now get the updated published status
    } catch (err) {
      setError(err.message || 'Failed to publish listing');
      setPublishModal({ isOpen: false, listing: null });
    }
  };

  const handleUnpublish = async (listing) => {
    try {
      await listings.unpublish(listing.id);
      setSuccess('Listing unpublished successfully');
      await fetchListings(); // Will now get the updated published status
    } catch (err) {
      setError(err.message || 'Failed to unpublish listing');
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      {error && <Toast message={error} type="error" onClose={() => setError('')} />}
      {success && <Toast message={success} type="success" onClose={() => setSuccess('')} />}

      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Listings</h1>
          <p className="text-gray-600 mt-2">Manage your property listings</p>
        </div>
        <button
          onClick={() => navigate('/create-listing')}
          className="px-6 py-3 bg-pink-600 text-white font-medium rounded-lg hover:bg-pink-700 transition-colors shadow-sm flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Create New Listing
        </button>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600"></div>
          <p className="text-gray-600 mt-4">Loading your listings...</p>
        </div>
      )}

      {/* Profits Graph - Only show if user has listings */}
      {!isLoading && myListings.length > 0 && (
        <ProfitsGraph listings={myListings} allBookings={allBookings} />
      )}

      {/* Empty State */}
      {!isLoading && myListings.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg shadow-md">
          <svg className="w-24 h-24 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No listings yet</h3>
          <p className="text-gray-600 mb-6">Create your first listing to get started</p>
          <button
            onClick={() => navigate('/create-listing')}
            className="px-6 py-3 bg-pink-600 text-white font-medium rounded-lg hover:bg-pink-700 transition-colors"
          >
            Create Listing
          </button>
        </div>
      )}

      {/* Listings Grid */}
      {!isLoading && myListings.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {myListings.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              onDelete={handleDelete}
              onPublish={handlePublishClick}
            />
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, listing: null })}
        onConfirm={confirmDelete}
        listingTitle={deleteModal.listing?.title}
      />

      {/* Publish Modal */}
      <PublishModal
        isOpen={publishModal.isOpen}
        onClose={() => setPublishModal({ isOpen: false, listing: null })}
        onConfirm={handlePublish}
        listingTitle={publishModal.listing?.title}
      />
    </div>
  );
};

export default HostedListings;