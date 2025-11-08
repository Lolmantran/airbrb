/**
 * Filter listings by search text (title or city)
 * Case-insensitive substring matching
 */
export const filterBySearch = (listings, searchText) => {
  if (!searchText || searchText.trim() === '') return listings;

  const searchWords = searchText.toLowerCase().trim().split(/\s+/);
  
  return listings.filter(listing => {
    const title = (listing.title || '').toLowerCase();
    const address = (listing.address || '').toLowerCase();
    
    // Check if any search word matches title or address
    return searchWords.some(word => 
      title.includes(word) || address.includes(word)
    );
  });
};

/**
 * Filter listings by number of bedrooms (min and max)
 */
export const filterByBedrooms = (listings, min, max) => {
  if (!min && !max) return listings;

  return listings.filter(listing => {
    const bedroomCount = listing.metadata?.bedrooms?.length || 0;
    
    const meetsMin = min ? bedroomCount >= parseInt(min) : true;
    const meetsMax = max ? bedroomCount <= parseInt(max) : true;
    
    return meetsMin && meetsMax;
  });
};

/**
 * Filter listings by date range availability
 * Only show listings available for the ENTIRE date range
 */
export const filterByDateRange = (listings, startDate, endDate) => {
  if (!startDate || !endDate) return listings;

  const requestStart = new Date(startDate);
  const requestEnd = new Date(endDate);

  return listings.filter(listing => {
    const availability = listing.availability || [];
    
    if (availability.length === 0) return false;

    // Check if any availability range covers the entire requested date range
    return availability.some(range => {
      const availStart = new Date(range.start);
      const availEnd = new Date(range.end);
      
      // The availability range must fully contain the requested range
      return availStart <= requestStart && availEnd >= requestEnd;
    });
  });
};

/**
 * Filter listings by price range (min and max)
 */
export const filterByPrice = (listings, minPrice, maxPrice) => {
  if (!minPrice && !maxPrice) return listings;

  return listings.filter(listing => {
    const price = listing.price || 0;
    
    const meetsMin = minPrice ? price >= parseFloat(minPrice) : true;
    const meetsMax = maxPrice ? price <= parseFloat(maxPrice) : true;
    
    return meetsMin && meetsMax;
  });
};

/**
 * Sort listings by average rating
 * @param {Array} listings - Array of listings
 * @param {string} order - 'asc' for low to high, 'desc' for high to low
 */
export const sortByRating = (listings, order) => {
  if (!order || order === '') return listings;

  const listingsWithRating = listings.map(listing => {
    const reviews = listing.reviews || [];
    const avgRating = reviews.length > 0
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      : 0;
    
    return { ...listing, avgRating };
  });

  listingsWithRating.sort((a, b) => {
    if (order === 'asc') {
      return a.avgRating - b.avgRating; // Low to high
    } else {
      return b.avgRating - a.avgRating; // High to low
    }
  });

  return listingsWithRating;
};

/**
 * Sort listings with user bookings first, then alphabetically
 */
export const sortWithUserBookingsFirst = (listings, userBookings) => {
  if (!userBookings || userBookings.length === 0) {
    // Just sort alphabetically
    return [...listings].sort((a, b) => a.title.localeCompare(b.title));
  }

  const userBookingListingIds = userBookings
    .filter(booking => booking.status === 'accepted' || booking.status === 'pending')
    .map(booking => booking.listingId);

  const withUserBookings = listings.filter(listing => 
    userBookingListingIds.includes(listing.id)
  );
  const withoutUserBookings = listings.filter(listing => 
    !userBookingListingIds.includes(listing.id)
  );

  // Sort both groups alphabetically
  withUserBookings.sort((a, b) => a.title.localeCompare(b.title));
  withoutUserBookings.sort((a, b) => a.title.localeCompare(b.title));

  return [...withUserBookings, ...withoutUserBookings];
};
/**
 * Calculate number of nights between two dates
 */
export const calculateNights = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

/**
 * Format date to readable string
 */
export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

/**
 * Check if date range is valid
 */
export const isValidDateRange = (startDate, endDate) => {
  if (!startDate || !endDate) return false;
  const start = new Date(startDate);
  const end = new Date(endDate);
  return end > start;
};

/**
 * Check if date is in the past
 */
export const isPastDate = (dateString) => {
  const date = new Date(dateString);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date < today;
};

export const calculateDaysOnline = (listing) => {
  if (!listing.published || !listing.postedOn) {
    return 0;
  }
  
  const publishedDate = new Date(listing.postedOn);
  const today = new Date();
  const diffTime = Math.abs(today - publishedDate);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
};

export const calculateDaysBookedThisYear = (bookings) => {
  const currentYear = new Date().getFullYear();
  
  const acceptedBookingsThisYear = bookings.filter(booking => {
    if (booking.status !== 'accepted') return false;
    
    const bookingYear = new Date(booking.dateRange.start).getFullYear();
    return bookingYear === currentYear;
  });
  
  const totalNights = acceptedBookingsThisYear.reduce((sum, booking) => {
    const nights = calculateNights(booking.dateRange.start, booking.dateRange.end);
    return sum + nights;
  }, 0);
  
  return totalNights;
};

export const calculateProfitThisYear = (bookings) => {
  const currentYear = new Date().getFullYear();
  
  const acceptedBookingsThisYear = bookings.filter(booking => {
    if (booking.status !== 'accepted') return false;
    
    const bookingYear = new Date(booking.dateRange.start).getFullYear();
    return bookingYear === currentYear;
  });
  
  const totalProfit = acceptedBookingsThisYear.reduce((sum, booking) => {
    return sum + (booking.totalPrice || 0);
  }, 0);
  
  return totalProfit;
};

export const getBookingStats = (bookings) => {
  return {
    total: bookings.length,
    pending: bookings.filter(b => b.status === 'pending').length,
    accepted: bookings.filter(b => b.status === 'accepted').length,
    declined: bookings.filter(b => b.status === 'declined').length,
  };
};