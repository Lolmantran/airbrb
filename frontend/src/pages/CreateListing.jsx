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
    <div>CreateListing</div>
  )
}

export default CreateListing