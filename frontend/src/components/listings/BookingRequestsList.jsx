import BookingRequestCard from './BookingRequestCard';

// Move Section component outside
const Section = ({ title, bookings, emptyMessage, icon, onAccept, onDecline }) => (
  <div className="mb-6">
    <div className="flex items-center gap-2 mb-4">
      {icon}
      <h3 className="text-lg font-bold text-gray-900">
        {title} ({bookings.length})
      </h3>
    </div>
    
    {bookings.length === 0 ? (
      <div className="bg-gray-50 rounded-lg p-6 text-center">
        <p className="text-gray-600">{emptyMessage}</p>
      </div>
    ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {bookings.map((booking) => (
          <BookingRequestCard
            key={booking.id}
            booking={booking}
            onAccept={onAccept}
            onDecline={onDecline}
          />
        ))}
      </div>
    )}
  </div>
);

const BookingRequestsList = ({ bookings, onAccept, onDecline }) => {
  const pendingBookings = bookings.filter(b => b.status === 'pending');
  const acceptedBookings = bookings.filter(b => b.status === 'accepted');
  const declinedBookings = bookings.filter(b => b.status === 'declined');

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-6">Booking Requests</h2>

      {/* Pending Requests */}
      <Section
        title="Pending Requests"
        bookings={pendingBookings}
        emptyMessage="No pending booking requests"
        onAccept={onAccept}
        onDecline={onDecline}
        icon={
          <svg className="w-5 h-5 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
          </svg>
        }
      />

      {/* Accepted Bookings */}
      <Section
        title="Accepted Bookings"
        bookings={acceptedBookings}
        emptyMessage="No accepted bookings yet"
        onAccept={onAccept}
        onDecline={onDecline}
        icon={
          <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        }
      />

      {/* Declined Bookings */}
      <Section
        title="Declined Bookings"
        bookings={declinedBookings}
        emptyMessage="No declined bookings"
        onAccept={onAccept}
        onDecline={onDecline}
        icon={
          <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
        }
      />
    </div>
  );
};

export default BookingRequestsList;