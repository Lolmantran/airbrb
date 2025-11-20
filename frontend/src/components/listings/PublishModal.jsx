import { useState } from 'react';

const PublishModal = ({ isOpen, onClose, onConfirm, listingTitle }) => {
  const [availabilityRanges, setAvailabilityRanges] = useState([
    { start: '', end: '' }
  ]);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const addDateRange = () => {
    setAvailabilityRanges([...availabilityRanges, { start: '', end: '' }]);
  };

  const removeDateRange = (index) => {
    if (availabilityRanges.length > 1) {
      setAvailabilityRanges(availabilityRanges.filter((_, i) => i !== index));
    }
  };

  const updateDateRange = (index, field, value) => {
    const updated = [...availabilityRanges];
    updated[index][field] = value;
    setAvailabilityRanges(updated);
  };

  const handleSubmit = () => {
    setError('');

    // Validate that all ranges have both start and end dates
    const hasEmptyDates = availabilityRanges.some(
      range => !range.start || !range.end
    );

    if (hasEmptyDates) {
      setError('Please fill in all date ranges');
      return;
    }

    // Validate that end date is after start date
    const hasInvalidRange = availabilityRanges.some(
      range => new Date(range.end) < new Date(range.start)
    );

    if (hasInvalidRange) {
      setError('End date must be after start date for all ranges');
      return;
    }

    // Submit the availability ranges
    onConfirm(availabilityRanges);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Publish Listing</h3>
        <p className="text-gray-600 mb-6">
          Set availability dates for <strong>&quot;{listingTitle}&quot;</strong>
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        <div className="space-y-4 mb-6">
          {availabilityRanges.map((range, index) => (
            <div key={index} className="border border-gray-300 rounded-lg p-4 bg-gray-50">
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-medium text-gray-900">Date Range {index + 1}</h4>
                {availabilityRanges.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeDateRange(index)}
                    className="text-red-600 hover:text-red-800 text-sm font-medium"
                  >
                    Remove
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={range.start}
                    onChange={(e) => updateDateRange(index, 'start', e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={range.end}
                    onChange={(e) => updateDateRange(index, 'end', e.target.value)}
                    min={range.start || new Date().toISOString().split('T')[0]}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addDateRange}
          className="w-full mb-6 px-4 py-2 border-2 border-dashed border-pink-300 text-pink-600 rounded-lg hover:bg-pink-50 transition-colors font-medium"
        >
          + Add Another Date Range
        </button>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="flex-1 px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors"
          >
            Publish Listing
          </button>
        </div>
      </div>
    </div>
  );
};

export default PublishModal;