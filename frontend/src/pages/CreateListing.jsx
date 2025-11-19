import { useState, useRef } from 'react';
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
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  // Validate JSON structure
  const validateListingJSON = (data) => {
    const errors = [];

    // Required fields
    if (!data.title || typeof data.title !== 'string') {
      errors.push('Invalid or missing "title"');
    }
    if (!data.address || typeof data.address !== 'string') {
      errors.push('Invalid or missing "address"');
    }
    if (typeof data.price !== 'number' || data.price <= 0) {
      errors.push('Invalid "price" (must be a positive number)');
    }

    // Metadata validation
    if (!data.metadata || typeof data.metadata !== 'object') {
      errors.push('Missing or invalid "metadata" object');
    } else {
      const { metadata } = data;

      // Property type
      if (!metadata.propertyType || !PROPERTY_TYPES.includes(metadata.propertyType)) {
        errors.push(`Invalid "propertyType" (must be one of: ${PROPERTY_TYPES.join(', ')})`);
      }

      // Bathrooms
      if (typeof metadata.bathrooms !== 'number' || metadata.bathrooms < 1) {
        errors.push('Invalid "bathrooms" (must be a number >= 1)');
      }

      // Bedrooms
      if (!Array.isArray(metadata.bedrooms) || metadata.bedrooms.length === 0) {
        errors.push('Invalid "bedrooms" (must be a non-empty array)');
      } else {
        metadata.bedrooms.forEach((bedroom, index) => {
          if (!bedroom.beds || !Array.isArray(bedroom.beds) || bedroom.beds.length === 0) {
            errors.push(`Bedroom ${index + 1}: missing or invalid "beds" array`);
          } else {
            bedroom.beds.forEach((bed, bedIndex) => {
              if (!bed.type || typeof bed.type !== 'string') {
                errors.push(`Bedroom ${index + 1}, Bed ${bedIndex + 1}: missing or invalid "type"`);
              }
              if (typeof bed.count !== 'number' || bed.count < 1) {
                errors.push(`Bedroom ${index + 1}, Bed ${bedIndex + 1}: invalid "count" (must be >= 1)`);
              }
            });
          }
        });
      }

      // Amenities
      if (!Array.isArray(metadata.amenities) || metadata.amenities.length === 0) {
        errors.push('Invalid "amenities" (must be a non-empty array)');
      }
    }

    return errors;
  };

  // Handle JSON file upload
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check file type
    if (!file.name.endsWith('.json')) {
      setError('Please upload a valid JSON file');
      return;
    }

    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const jsonData = JSON.parse(event.target.result);
        console.log('📄 Uploaded JSON:', jsonData);

        // Validate JSON structure
        const validationErrors = validateListingJSON(jsonData);
        
        if (validationErrors.length > 0) {
          setError(`JSON validation failed:\n${validationErrors.join('\n')}`);
          console.error(' Validation errors:', validationErrors);
          return;
        }

        // Populate form fields
        setTitle(jsonData.title);
        setAddress(jsonData.address);
        setPrice(jsonData.price.toString());
        setThumbnail(jsonData.thumbnail || '');
        setPropertyType(jsonData.metadata.propertyType);
        setBathrooms(jsonData.metadata.bathrooms.toString());
        setBedrooms(jsonData.metadata.bedrooms);
        setAmenities(jsonData.metadata.amenities);

        setSuccess('Listing data loaded from JSON successfully! Review and submit.');
        console.log(' JSON loaded successfully');
      } catch (err) {
        setError('Invalid JSON file format. Please check the file structure.');
        console.error(' JSON parse error:', err);
      }
    };

    reader.onerror = () => {
      setError('Failed to read file');
    };

    reader.readAsText(file);
    
    // Reset file input
    e.target.value = '';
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

      {/* JSON Upload Section */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg shadow-md p-6 mb-6 border border-blue-200">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">
            <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Quick Import from JSON</h3>
            <p className="text-sm text-gray-600 mb-4">
              Upload a JSON file to auto-fill all listing details. The file will be validated before importing.
            </p>
            <div className="flex items-center gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileUpload}
                className="hidden"
                id="json-upload"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current.click()}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                Upload JSON File
              </button>
              <a
                href="/2.6.json"
                download="2.6.json"
                className="px-4 py-2 bg-white border border-blue-300 text-blue-700 rounded-lg hover:bg-blue-50 transition-colors font-medium text-sm flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Download Example
              </a>
            </div>
            <p className="text-xs text-gray-500 mt-3">
              💡 <strong>Tip:</strong> Download the example JSON file to see the correct format
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className='bg-white rounded-lg shadow-md p-6 space-y-6'>
        {/* Title */}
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
            onClick={() => navigate('/hosted-listings')}
            className='flex-1 px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50'
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className='flex-1 px-6 py-3 bg-pink-600 text-white font-medium rounded-lg hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors'
          >
            {isLoading ? 'Creating...' : 'Create Listing'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateListing;