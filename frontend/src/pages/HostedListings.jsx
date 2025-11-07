import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { listings } from '../services/api';
import ListingCard from '../components/listings/ListingCard';
import DeleteConfirmModal from '../components/listings/DeleteConfirmModal';
import Toast from '../components/common/Toast';

const HostedListings = () => {
  const [myListings, setMyListings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, listing: null});
  const navigate = useNavigate();

  const fetchListings = async () => {
    setIsLoading(true);
    try {
      const response = await listings.getAll();
      const userEmail = localStorage.getItem('email');
      const userListings = response.listings.filter(
        listing => listing.owner === userEmail
      );
      setMyListings(userListings);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchListings();
  }, []);

  const handleDelete = (listing) => {
    setDeleteModal({ isOpen: true, listing });
  }
  const confirmDelete = async () => {
    try {
      await listings.delete(deleteModal.listing.id);
      setSuccess("Listing deleted successfully");
      setDeleteModal({ isOpen: false, listing: null});
    } catch (err) {
      setError(err.message);
      setDeleteModal({ isOpen: false, listing: null});
    }
  };

  const handlePublish = async (listing) => {
    try {
      if (listing.published) {
        await listings.unpublish(listing.id);
        setSuccess('Listing unpublished successfully');
      } else {
        await listings.publish(listing.id, []);
        setSuccess('Listing published successfully');
      }
      fetchListings();
    } catch (err) {
      setError(err.message);
    }
  };
  return (
    <div className='max-w-7xl mx-auto'>
      {error && <Toast message={error} type="error" onClose={() => setError('')} />}
      {success && <Toast message={success} type="success" onClose={() => setSuccess('')} />}
      {/* Header */}
      <div className='flex justify-between items-center mb-8'>
        <div>
          <h1 className='text-3xl font-bold text-gray-900'>My listings</h1>
          <p className='text-gray-600 mt-2'>Manage your property listings</p>
        </div>
        <button 
          onClick={() => navigate('/create-listing')}
          className='px-6 py-3 bg-pink-600 text-white font-medium rounded-lg hover:bg-pink-700 transition-colors shadow-sm flex items-center gap-2'>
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
      {/* Empty Listing */}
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
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
          {myListings.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              onDelete={handleDelete}
              onPublish={handlePublish}/>
          ))}
        </div>
      )}
      {/* Delete confirmation modal */}
      <DeleteConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, listing: null })}
        onConfirm={confirmDelete}
        listingTitle={deleteModal.listing?.title}
      />
    </div>
  )
};

export default HostedListings;