import { useState, useEffect } from 'react';
import { listings, bookings } from '../services/api';
import PublicListingCard from '../components/listings/PublicListingCard';
import Toast from '../components/common/Toast';
import SearchFilters from '../components/common/SearchFilters';
const Dashboard = () => {
    const [allListings, setAllListings] = useState([]);
    const [displayedListings, setDisplayedListings] = useState([]);
    const [userBookings, setUserBookings] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const isLoggedIn = !!localStorage.getItem('token');
    useEffect(() => {
        fetchData();
    }, []);
    const fetchData = async () => {
        setIsLoading(true);
        try {
            const listingsResponse = await listings.getAll();
            const detailedListings = await Promise.all(
                listingsResponse.listings.map(async (listing) => {
                try {
                    const detailResponse = await listings.getById(listing.id);
                    return { ...listing, ...detailResponse.listing };
                } catch (err) {
                    return listing;
                }
                })
            );
            const publishedListings = detailedListings.filter(listing => listing.published);
            setAllListings(publishedListings);
            if (isLoggedIn) {
                try {
                    const bookingsResponse = await bookings.getAll();
                    setUserBookings(bookingsResponse.bookings || []);
                } catch (err) {
                    setError(err.message);
                } finally {
                    setIsLoading(false);
                }
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (allListings.length === 0) {
            setDisplayedListings([]);
            return;
        }
        let sorted = [...allListings];
        if (isLoggedIn && userBookings.length > 0) {
            const userBookingListingIds = userBookings
            .filter(booking => booking.status === 'accepted' || booking.status === 'pending')
            .map(booking => booking.listingId);
            // Separate listings into two groups
            const withUserBookings = sorted.filter(listing => 
                userBookingListingIds.includes(listing.id)
            );
            const withoutUserBookings = sorted.filter(listing => 
                !userBookingListingIds.includes(listing.id)
            );
            // Sort both groups alphabetically by title
            withUserBookings.sort((a, b) => a.title.localeCompare(b.title));
            withoutUserBookings.sort((a, b) => a.title.localeCompare(b.title));

            // Combine: user bookings first, then others
            sorted = [...withUserBookings, ...withoutUserBookings];
        } else {
            // Just sort alphabetically if not logged in or no bookings
            sorted.sort((a, b) => a.title.localeCompare(b.title));
        }
        setDisplayedListings(sorted);
    }, [allListings, userBookings, isLoggedIn]);
    const handleApplyFilters = (filters) => {
        setActiveFilters(filters);
    };

    const handleClearFilters = () => {
        setActiveFilters(null);
    };
    
    return (
        <div className='max-w-7xl mx-auto'>
            {error && <Toast message={error} type="error" onClose={() => setError('')}/>}
            {/* Header */}
            <div className='mb-8'>
                <h1 className='text-4xl font-bold text-gray-900 mb-2'>
                    Find Your Perfect Stay
                </h1>
                <p className='text-gray-600 text-lg'>
                    Discover unique places to stay around the world
                </p>
            </div>
            {/* Search Filters */}
            <SearchFilters 
                onApplyFilters={handleApplyFilters}
                onClearFilters={handleClearFilters}
            />
            {/* Loading State */}
            {isLoading && (
                <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600"></div>
                <p className="text-gray-600 mt-4">Loading listings...</p>
                </div>
            )}
            {/* Empty State */}
            {!isLoading && displayedListings.length === 0 && (
                <div className="text-center py-12 bg-white rounded-lg shadow-md">
                <svg className="w-24 h-24 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No listings available</h3>
                <p className="text-gray-600">Check back later for new properties!</p>
                </div>
            )}
            {/* Result count */}
            {!isLoading && displayedListings.length > 0 && (
                <div className='mb-4'>
                    <p className='text-gray-600'>
                        Showing <strong>{displayedListings.length}</strong> {displayedListings.length === 1 ? 'listing' : 'listings'}
                    </p>
                </div>
            )}
            {/* Listings Grid */}
            {!isLoading && displayedListings.length > 0 && (
                <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'>
                    {displayedListings.map((listing) => (
                        <PublicListingCard key={listing.id} listing={listing}/>
                    ))}
                </div>
            )}
        </div>
    )
}

export default Dashboard