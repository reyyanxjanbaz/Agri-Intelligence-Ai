export default function CropSelect({ selectedCrop, setSelectedCrop }) {
    return (
      <select className="dropdown" value={selectedCrop} onChange={(e) => setSelectedCrop(e.target.value)}>
        <option value="rice">Rice</option>
        <option value="wheat">Wheat</option>
        <option value="corn">Corn</option>
        <option value="sugarcane">Sugarcane</option>
      </select>
    );
  }