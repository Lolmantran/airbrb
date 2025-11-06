const COMMON_AMENITIES = [
  'WiFi',
  'Kitchen',
  'Washing Machine',
  'Air Conditioning',
  'Heating',
  'TV',
  'Parking',
  'Pool',
  'Gym',
  'Hot Tub',
  'BBQ',
  'Balcony',
  'Garden',
  'Pet Friendly',
];

const AmenitiesSelector = ({ selectedAmenities, setSelectedAmenities }) => {
    const toggleAmenity = (amenity) => {
        if (selectedAmenities.includes(amenity)) {
            setSelectedAmenities(selectedAmenities.filter(a => a !== amenity));
        } else {
            setSelectedAmenities([...selectedAmenities, amenity])
        }
    };

    return (
        <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
                Amenities *
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {COMMON_AMENITIES.map((amenity) => (
                <label
                    key={amenity}
                    className={`flex items-center px-4 py-2 border rounded-lg cursor-pointer transition-colors ${
                        selectedAmenities.includes(amenity)
                            ? 'bg-pink-50 border-pink-600 text-pink-700'
                            : 'bg-white border-gray-300 hover:bg-gray-50'
                        }`}
                    >
                        <input
                            type="checkbox"
                            checked={selectedAmenities.includes(amenity)}
                            onChange={() => toggleAmenity(amenity)}
                            className="mr-2 text-pink-600 focus:ring-pink-500"
                        />
                        <span className="text-sm">{amenity}</span>
                </label>
                ))}
            </div>
        </div>
    );
}
export default AmenitiesSelector;