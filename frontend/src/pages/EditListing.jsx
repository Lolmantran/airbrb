import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { listings } from '../services/api';
import Toast from '../components/common/Toast';
import BedroomInput from '../components/listings/BedroomInput';
import AmenitiesSelector from '../components/listings/AmenitiesSelector';
import ThumbnailUpload from '../components/listings/ThumbnailUpload';

const PROPERTY_TYPES = ['House', 'Apartment', 'Condo', 'Villa', 'Cottage', 'Studio', 'Other'];

const EditListing = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [address, setAddress] = useState('');
  const [price, setPrice] = useState('');
  const [thumbnail, setThumbnail] = useState('');
  const [propertyType, setPropertyType] = useState('House');
  const [bathrooms, setBathrooms] = useState('');
  const [bedrooms, setBedrooms] = useState([]);
  const [amenities, setAmenities] = useState([]);
  const [propertyImages, setPropertyImages] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  useEffect(() => {
    fetchListing();
  }, [id])
  const fetchListing = async () => {
    setIsFetching(true);
    try {
        const response = await listings.getById(id);
        const listing = response.listing;
        setTitle(listing.title || '');
        setAddress(listing.address || '');
        setPrice(listing.price || '');
        setThumbnail(listing.thumbnail || '');
        setPropertyType(listing.metadata?.propertyType || 'House');
        setBathrooms(listing.metadata?.bathrooms || '');
        setBedrooms(listing.metadata?.bedrooms || []);
        setAmenities(listing.metadata?.amenities || []);
        setPropertyImages(listing.metadata?.propertyImages || []);
    } catch (err) {
        setError(err.message);
    } finally {
        setIsFetching(false);
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    // Validation
    if (!title || !address || !price || !bathrooms || bedrooms.length === 0 || amenities.length === 0) {
      setError('Please fill in all required fields');
      return;
    }

    if (parseFloat(price) <= 0) {
      setError('Price must be greater than 0');
      return;
    }

    if (parseInt(bathrooms) <= 0) {
      setError('Number of bathrooms must be at least 1');
      return;
    }
    setIsLoading(true);
    try {
        const listingData = {
            title,
            address,
            price: parseFloat(price),
            thumbnail,
            metadata: {
                propertyType,
                bathrooms: parseInt(bathrooms),
                bedrooms, 
                amenities,
                propertyImages,
            }
        };
        await listings.update(id, listingData);
        setSuccess('Listing updated successfully!');
        setTimeout(() => {
            navigate('/hosted-listings');
        }, 1500);
    } catch (err) {
        setError(err.message);
    } finally {
        setIsLoading(false);
    }
  };
  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    const newImages = [];

    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        newImages.push(reader.result);
        if (newImages.length === files.length) {
          setPropertyImages([...propertyImages, ...newImages]);
        }
      };
      reader.readAsDataURL(file);
    });
  };
  // Calculate total beds
  const totalBeds = bedrooms.reduce((total, bedroom) => {
    return total + bedroom.beds.reduce((sum, bed) => sum + bed.count, 0);
  }, 0);

  const removeImage = (index) => {
    setPropertyImages(propertyImages.filter((_, i) => i !== index));
  };

  if (isFetching) {
    return (
      <div className="max-w-3xl mx-auto text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600"></div>
        <p className="text-gray-600 mt-4">Loading listing...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      {error && <Toast message={error} type="error" onClose={() => setError('')} />}
      {success && <Toast message={success} type="success" onClose={() => setSuccess('')} />}

      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Edit Listing</h1>
        <p className="text-gray-600 mt-2">Update your property listing details</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 space-y-6">
        {/* Title */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
            Listing Title *
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
            placeholder="Beautiful 2BR apartment in the city center"
            required
          />
        </div>

        {/* Address */}
        <div>
          <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-2">
            Address *
          </label>
          <input
            id="address"
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
            placeholder="123 Main Street, Sydney, NSW 2000"
            required
          />
        </div>

        {/* Price and Property Type Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-2">
              Price (per night) *
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2 text-gray-500">$</span>
              <input
                id="price"
                type="number"
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                placeholder="100.00"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="propertyType" className="block text-sm font-medium text-gray-700 mb-2">
              Property Type *
            </label>
            <select
              id="propertyType"
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
            >
              {PROPERTY_TYPES.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Bathrooms */}
        <div>
          <label htmlFor="bathrooms" className="block text-sm font-medium text-gray-700 mb-2">
            Number of Bathrooms *
          </label>
          <input
            id="bathrooms"
            type="number"
            min="1"
            value={bathrooms}
            onChange={(e) => setBathrooms(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
            placeholder="2"
            required
          />
        </div>

        {/* Bedrooms */}
        <BedroomInput bedrooms={bedrooms} setBedrooms={setBedrooms} />

        {totalBeds > 0 && (
          <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
            Total beds: <strong>{totalBeds}</strong>
          </p>
        )}

        {/* Amenities */}
        <AmenitiesSelector selectedAmenities={amenities} setSelectedAmenities={setAmenities} />

        {/* Thumbnail */}
        <ThumbnailUpload thumbnail={thumbnail} setThumbnail={setThumbnail} />

        {/* Property Images */}
        <div className="space-y-3">
          <label className="block text-sm font-medium text-gray-700">
            Property Images (Additional Photos)
          </label>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleImageUpload}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-pink-50 file:text-pink-700 hover:file:bg-pink-100"
          />
          
          {/* Display uploaded images */}
          {propertyImages.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-3">
              {propertyImages.map((image, index) => (
                <div key={index} className="relative group">
                  <img
                    src={image}
                    alt={`Property ${index + 1}`}
                    className="w-full h-32 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit Button */}
        <div className="flex gap-4 pt-4">
          <button
            type="button"
            onClick={() => navigate('/hosted-listings')}
            className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="flex-1 px-6 py-3 bg-pink-600 text-white font-medium rounded-lg hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditListing;