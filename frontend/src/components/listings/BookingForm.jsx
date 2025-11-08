import { useState } from "react"
import { calculateNights, isValidDateRange, isPastDate } from "../../services/helper"

const BookingForm = ({ listing, onBookingSuccess}) => {
    const [checkIn, setCheckIn] = useState('');
    const [checkOut, setCheckOut] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const isLoggedIn = !!localStorage.getItem('token');
    // Calculate nights and total price
    const nights = checkIn && checkOut && isValidDateRange(checkIn, checkOut)
        ? calculateNights(checkIn, checkOut)
        : 0;
    const totalPrice = nights * listing.price;
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        // Validation
        if (!isLoggedIn) {
            setError('Please log in to make a booking');
            return;
        }

        if (!checkIn || !checkOut) {
            setError('Please select both check-in and check-out dates');
            return;
        }

        if (isPastDate(checkIn)) {
            setError('Check-in date cannot be in the past');
            return;
        }

        if (!isValidDateRange(checkIn, checkOut)) {
            setError('Check-out date must be after check-in date');
            return;
        }
        setIsSubmitting(true);
        try {
            const dateRange = {
                start: checkIn,
                end: checkOut
            };
            await onBookingSuccess(dateRange, totalPrice);
            setCheckIn('');
            setCheckOut('');
        } catch (err) {
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    }
    const minCheckInDate = new Date().toISOString().split('T')[0];
    const minCheckOutDate = checkIn || minCheckInDate;
    return (
        <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
            <div className="mb-6">
                <p className="text-3xl font-bold text-pink-600">
                    ${listing.price}
                </p>
                <p className="text-gray-600">per night</p>
            </div>
            
            {!isLoggedIn ? (
                <div className="text-center py-6">
                    <p className="text-gray-600 mb-4">Log in to book this property</p>
                    <a
                        href="/login"
                        className="block w-full px-6 py-3 bg-pink-600 text-white font-medium rounded-lg hover:bg-pink-700 transition-colors text-center"
                    >Log In</a>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Check in Date */}
                    <div>
                        <label htmlFor="checkIn" className="block text-sm font-medium text-gray-700 mb-2">
                            Check-in
                        </label>
                        <input
                            id="checkIn"
                            type="date"
                            value={checkIn}
                            onChange={(e) => setCheckIn(e.target.value)}
                            min={minCheckInDate}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                            required/>
                    </div>

                    {/* Check-out Date */}
                    <div>
                        <label htmlFor="checkOut" className="block text-sm font-medium text-gray-700 mb-2">
                            Check-out
                            </label>
                            <input
                            id="checkOut"
                            type="date"
                            value={checkOut}
                            onChange={(e) => setCheckOut(e.target.value)}
                            min={minCheckOutDate}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                            required
                        />
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="p-3 bg-red-100 border border-red-300 rounded-lg">
                        <p className="text-sm text-red-800">{error}</p>
                        </div>
                    )}
                    
                    {/* Booking Summary */}
                    {nights > 0 && (
                        <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">
                                ${listing.price} × {nights} night{nights !== 1 ? 's' : ''}
                                </span>
                                <span className="font-medium text-gray-900">${totalPrice}</span>
                            </div>
                            <div className="pt-2 border-t border-gray-200">
                                <div className="flex justify-between">
                                <span className="font-bold text-gray-900">Total</span>
                                <span className="font-bold text-pink-600">${totalPrice}</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={isSubmitting || nights === 0}
                        className={`w-full px-6 py-3 font-medium rounded-lg transition-colors ${
                        isSubmitting || nights === 0
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            : 'bg-pink-600 text-white hover:bg-pink-700'
                        }`}
                    >
                        {isSubmitting ? (
                        <span className="flex items-center justify-center">
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Processing...
                        </span>
                        ) : (
                        'Book Now'
                        )}
                    </button>
                    <p className="text-xs text-gray-500 text-center">
                        Your booking will be pending until the host accepts it.
                    </p>
                </form>
            )}
        </div>
    )
}

export default BookingForm;