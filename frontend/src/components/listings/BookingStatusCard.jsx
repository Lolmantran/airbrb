import { formatDate } from "../../services/helper";
const BookingStatusCard = ({ bookings }) => {
    if (!bookings || bookings.length === 0) {
        return (
            <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-2">Your Bookings</h3>
                <p className="text-gray-600"> You haven't made any bookings for this property yet.</p>
            </div>
        )
    }
    const getStatusColor = (status) => {
        switch (status) {
        case 'accepted':
            return 'bg-green-100 text-green-800 border-green-300';
        case 'pending':
            return 'bg-yellow-100 text-yellow-800 border-yellow-300';
        case 'declined':
            return 'bg-red-100 text-red-800 border-red-300';
        default:
            return 'bg-gray-100 text-gray-800 border-gray-300';
        }
    };
    const getStatusIcon = (status) => {
        switch (status) {
        case 'accepted':
            return '✓';
        case 'pending':
            return '⏳';
        case 'declined':
            return '✕';
        default:
            return '?';
        }
    };
    return (
        <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Your Bookings</h3>
            <div className="space-y-3">
                {bookings.map((booking, index) => (
                    <div 
                        key={booking.id || index}
                        className="border border-gray-200 rounded-lg p-4"
                    >
                        <div className="flex justify-between items-start mb-2">
                            <div>
                                <p className="font-medium text-gray-900">
                                    {formatDate(booking.dateRange.start)} - {formatDate(booking.dateRange.end)}
                                </p>
                                <p className="text-sm text-gray-600">
                                    Booking ID: {booking.id}
                                </p>
                            </div>
                            <span
                            className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(booking.status)}`}>
                                {getStatusIcon(booking.status)} {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                            </span>
                        </div>
                        {booking.totalPrice && (
                            <p className="text-sm text-gray-600">
                                Total: <span className="font-semibold">${booking.totalPrice}</span>
                            </p>
                        )}
                    </div>
                ))}
            </div>
        </div>
    )
}
export default BookingStatusCard;