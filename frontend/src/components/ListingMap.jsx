import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

export default function ListingMap({ geometry, title }) {
  if (!geometry?.lat || !geometry?.lng) {
    return <p className="text-gray-500">Location coordinates unavailable.</p>;
  }

  return (
    <MapContainer
      center={[geometry.lat, geometry.lng]}
      zoom={13}
      style={{ height: '350px', width: '100%', borderRadius: '15px' }}
    >
      <TileLayer
        attribution='&copy; OpenStreetMap contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <Marker position={[geometry.lat, geometry.lng]}>
        <Popup>{title}</Popup>
      </Marker>
    </MapContainer>
  );
}