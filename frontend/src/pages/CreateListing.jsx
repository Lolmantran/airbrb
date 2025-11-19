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