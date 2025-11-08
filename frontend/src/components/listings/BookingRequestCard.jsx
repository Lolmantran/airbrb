import { formatDate, calculateNights } from "../../services/helper"
const BookingRequestCard = ({ booking, onAccept, onDecline }) => {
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
    const nights = calculateNights(booking.dateRange.start, booking.dateRange.end);
    return (
        <div className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        <p className="font-medium text-gray-900">
                            {booking.owner || 'Guest'}
                        </p>
                    </div>
                    <p className="text-sm text-gray-600">
                        Booking ID: {booking.id}
                    </p>
                </div>
                <span
                    className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                        booking.status
                    )}`}
                    >
                    {getStatusIcon(booking.status)} {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                </span>
            </div>
            <div className="space-y-2 mb-3">
                <div className="flex items-center text-sm text-gray-600">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>
                        {formatDate(booking.dateRange.start)} - {formatDate(booking.dateRange.end)}
                    </span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                    <span>{nights} night{nights !== 1 ? 's' : ''}</span>
                </div>
                <div className="flex items-center text-sm font-semibold text-gray-900">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>${booking.totalPrice}</span>
                </div>
            </div>
            {booking.status === 'pending' && (
                <div className="flex gap-2 pt-3 border-t border-gray-200">
                <button
                    onClick={() => onAccept(booking.id)}
                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium text-sm flex items-center justify-center gap-2"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Accept
                </button>
                <button
                    onClick={() => onDecline(booking.id)}
                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium text-sm flex items-center justify-center gap-2"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Decline
                </button>
                </div>
            )}
        </div>
    )
}

export default BookingRequestCard;