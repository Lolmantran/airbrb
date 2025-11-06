import React from 'react'
import { useState } from 'react';
const BedroomInput = ({ bedrooms, setBedrooms }) => {
  const addBedroom = () => {
    setBedrooms([
      ...bedrooms,
      { beds: [{type: 'Single', count: 1}]}
    ]);
  };
  const removeBedroom = (bedroomIndex) => {
    setBedrooms(bedrooms.filter((_, index) => index !== bedroomIndex));
  };
  const addBed = (bedroomIndex) => {
    const updated = [...bedrooms];
    updated[bedroomIndex].beds.push({ type: 'Single', count: 1});
    setBedrooms(updated);
  }
  const removeBed = (bedroomIndex, bedIndex) => {
    const updated = [...bedrooms];
    updated[bedroomIndex].beds = updated[bedroomIndex].beds.filter((_, index) => index !== bedIndex);
    setBedrooms(updated);
  };

  const updateBed = (bedroomIndex, bedIndex, field, value) => {
    const updated = [...bedrooms];
    updated[bedroomIndex].beds[bedIndex][field] = value;
    setBedrooms(updated);
  };
  return (
    <div className='space-y-4'>
      <div className='flex justify-between items-center'>
        <label className='block text-sm font-medium text-gray-700'>
          Bedrooms *
        </label>
        <button
          type="button"
          onClick={addBedroom}
          className="px-3 py-1 bg-pink-600 text-white text-sm rounded-lg hover:bg-pink-700 transition-colors"
        >
          + Add Bedroom
        </button>
      </div>

      {bedrooms.length === 0 && (
        <p className="text-sm text-gray-500 italic">No bedrooms added yet. Click "Add Bedroom" to start.</p>
      )}

      {bedrooms.map((bedroom, bedroomIndex) => (
        <div key={bedroomIndex} className='border border-gray-300 rounded-lg p-4 bg-gray-50'>
          <div className='flex justify-between items-center mb-3'>
            <h4 className="font-medium text-gray-900">Bedroom {bedroomIndex + 1}</h4>
            <button
              type="button"
              onClick={() => removeBedroom(bedroomIndex)}
              className='text-red-600 hover:text-red-800 text-sm font-medium'
            >
              Remove Bedroom
            </button>
          </div>
          <div className='space-y-3'>
            {bedroom.beds.map((bed, bedIndex) => (
              <div key={bedIndex} className='flex gap-3 items-center'>
                <select
                  value={bed.type}
                  onChange={(e) => updateBed(bedroomIndex, bedIndex, 'type', e.target.value)}
                  className='flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500'
                  >
                    <option value="Single">Single</option>
                    <option value="Double">Double</option>
                    <option value="Queen">Queen</option>
                    <option value="King">King</option>
                  </select>
                  <input
                    type="number"
                    min="1"
                    value={bed.count}
                    onChange={(e) => updateBed(bedroomIndex, bedIndex, 'count', parseInt(e.target.value) || 1)}
                    className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                    placeholder="Count"
                  />
                  {bedroom.beds.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeBed(bedroomIndex, bedIndex)}
                      className='text-red-600 hover:text-red-800 text-sm'
                    >
                      ✕
                    </button>
                  )}
              </div>
            ))}
            <button
              type="button"
              onClick={() => addBed(bedroomIndex)}
              className="text-pink-600 hover:text-pink-700 text-sm font-medium"
            >
              + Add Bed to this Bedroom
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

export default BedroomInput