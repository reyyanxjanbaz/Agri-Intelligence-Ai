import { crops } from '../config/constants';
import { ChevronDown } from 'lucide-react';

export default function CropSelect({ selectedCrop, setSelectedCrop, disabled = false }) {
  return (
    <div className="select-wrapper">
      <label htmlFor="crop-select" className="visually-hidden">
        Select crop type
      </label>
      <select 
        id="crop-select"
        className="dropdown enhanced-select" 
        value={selectedCrop} 
        onChange={(e) => setSelectedCrop(e.target.value)}
        disabled={disabled}
        aria-label="Select crop type for analysis"
      >
        {crops.map(crop => (
          <option key={crop.value} value={crop.value}>
            {crop.label}
          </option>
        ))}
      </select>
      <ChevronDown className="select-icon" size={16} aria-hidden="true" />
    </div>
  );
}