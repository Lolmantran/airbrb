import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { listings } from '../services/api';
import Toast from '../components/common/Toast';
import BedroomInput from '../components/listings/BedroomInput';
import AmenitiesSelector from '../components/listings/AmenitiesSelector';
import ThumbnailUpload from '../components/listings/ThumbnailUpload';

const PROPERTY_TYPES = ['House', 'Apartment', 'Villa', 'Cottage', 'Studio', 'Other'];

const DEFAULT_THUMBNAIL = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23ddd" width="400" height="300"/%3E%3Ctext fill="%23999" x="50%25" y="50%25" text-anchor="middle" dominant-baseline="middle" font-size="24"%3ENo Image%3C/text%3E%3C/svg%3E';


const CreateListing = () => {
  const [title, setTitle] = useState('');
  const [address, setAddress] = useState('');
  const [price, setPrice] = useState('');
  const [thumbnail, setThumbnail] = useState('');
  const [propertyType, setPropertyType] = useState('House');
  const [bathrooms, setBathrooms] = useState('');
  const [bedrooms, setBedrooms] = useState([]);
  const [amenities, setAmenities] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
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
        thumbnail: thumbnail || DEFAULT_THUMBNAIL,
        metadata: {
          propertyType,
          bathrooms: parseInt(bathrooms),
          bedrooms: bedrooms,
          amenities: amenities,
        }
      };
      await listings.create(listingData);
      setSuccess('Listing created successfully!');
      setTimeout(() => {
        navigate('/hosted-listings');
      }, 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };
  const totalBeds = bedrooms.reduce((total, bedroom) => {
    return total + bedroom.beds.reduce((sum, bed) => sum + bed.count, 0);
  }, 0);

  return (
    <div className='max-w-3xl mx-auto'>
      {error && <Toast message={error} type="error" onClose={() => setError('')} />}
      {success && <Toast message={success} type="success" onClose={() => setSuccess('')} />}
        <div className='mb-6'>
          <h1 className='text-3xl font-bold text-gray-900'>Create New Listing</h1>
          <p className='text-gray-600 mt-2'>Fill in the details to create your property listing</p>
        </div>
        <form onSubmit={handleSubmit} className='bg-white rounded-lg shadow-md p-6 space-y-6'>
          {/* title */}
          <div>
            <label htmlFor='title' className='block text-sm font-medium text-gray-700 mb-2'>
              Listing Title *
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
              placeholder="2BR apartment in the central"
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
          <BedroomInput bedrooms={bedrooms} setBedrooms={setBedrooms}/>
          {totalBeds > 0 && (
            <p className='text-sm text-gray-600 bg-gray-50 p-3 rounded-lg'>
              Total beds: <strong>{totalBeds}</strong>
            </p>
          )}
          {/* Amenities */}
          <AmenitiesSelector selectedAmenities={amenities} setSelectedAmenities={setAmenities} />
          {/* Thumbnail */}
          <ThumbnailUpload thumbnail={thumbnail} setThumbnail={setThumbnail} />
          {/* Submit Button */}
          <div className='flex gap-4 pt-4'>
            <button
            type="button"
            onClick={()=>navigate('/hosted-listings')}
            className='flex-1 px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50'
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className='flex-1 px-6 py-3 bg-pink-600 text-white font-medium rounded-lg hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors'>
                {isLoading ? 'Creating...' : 'Create Listing'}
              </button>
          </div>
        </form>
    </div>
  )
}

export default CreateListing