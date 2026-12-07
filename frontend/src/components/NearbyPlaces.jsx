
import { useEffect, useState } from 'react';

const CATEGORIES = [
  {
    key: 'restaurant',
    label: 'Restaurants',
    icon: '🍽️',
    query: 'amenity=restaurant'
  },
  {
    key: 'tourism',
    label: 'Tourist attractions',
    icon: '📍',
    query: 'tourism=attraction'
  },
  {
    key: 'hospital',
    label: 'Hospitals',
    icon: '🏥',
    query: 'amenity=hospital'
  },
  {
    key: 'shopping',
    label: 'Shopping',
    icon: '🛍️',
    query: 'shop=mall'
  }
];

// Calculate distance using the Haversine formula
function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;

  const toRadians = (value) => value * Math.PI / 180;

  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
    Math.cos(toRadians(lat2)) *
    Math.sin(dLng / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

function formatDistance(distance) {
  if (distance < 1) {
    return `${Math.round(distance * 1000)} m away`;
  }

  return `${distance.toFixed(2)} km away`;
}

export default function NearbyPlaces({
  geometry,
  onPlacesLoaded
}) {
  const [places, setPlaces] = useState([]);
  const [category, setCategory] = useState('restaurant');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const lat = Number(geometry?.lat);
    const lng = Number(geometry?.lng);

    const validCoordinates =
      geometry?.lat != null &&
      geometry?.lng != null &&
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180;

    if (!validCoordinates) {
      setPlaces([]);
      setLoading(false);
      onPlacesLoaded?.([]);
      return;
    }

    const controller = new AbortController();

    const loadPlaces = async () => {
      setLoading(true);
      setError('');

      const selected = CATEGORIES.find(
        item => item.key === category
      );

      const query = `
        [out:json][timeout:20];
        (
          node(around:5000,${lat},${lng})[${selected.query}];
          way(around:5000,${lat},${lng})[${selected.query}];
          relation(around:5000,${lat},${lng})[${selected.query}];
        );
        out center tags;
      `;

      try {
        const response = await fetch(
          'https://overpass-api.de/api/interpreter',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: `data=${encodeURIComponent(query)}`,
            signal: controller.signal
          }
        );

        if (!response.ok) {
          throw new Error('Nearby places service unavailable');
        }

        const result = await response.json();

        const mapped = (result.elements || [])
          .map(place => {
            const placeLat = Number(
              place.lat ?? place.center?.lat
            );

            const placeLng = Number(
              place.lon ?? place.center?.lon
            );

            const distance = calculateDistance(
              lat,
              lng,
              placeLat,
              placeLng
            );

            return {
              id: `${place.type}-${place.id}`,
              name: place.tags?.name || 'Unnamed place',
              lat: placeLat,
              lng: placeLng,
              distance,
              type:
                place.tags?.amenity ||
                place.tags?.tourism ||
                place.tags?.shop ||
                category
            };
          })
          .filter(place =>
            Number.isFinite(place.lat) &&
            Number.isFinite(place.lng) &&
            place.lat >= -90 &&
            place.lat <= 90 &&
            place.lng >= -180 &&
            place.lng <= 180
          )
          .sort((a, b) => a.distance - b.distance)
          .slice(0, 30);

        if (!controller.signal.aborted) {
          setPlaces(mapped);
          onPlacesLoaded?.(mapped);
        }

      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(
            'Unable to load nearby places. Please try again.'
          );

          setPlaces([]);
          onPlacesLoaded?.([]);
        }

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadPlaces();

    return () => controller.abort();

  }, [
    geometry?.lat,
    geometry?.lng,
    category,
    onPlacesLoaded
  ]);

  return (
    <section className="mt-10">

      <h2 className="text-2xl font-bold mb-2">
        What's nearby?
      </h2>

      <p className="text-sm text-gray-500 mb-5">
        Discover useful places within 5 km of this property.
      </p>

      {/* Category filters */}
      <div className="flex flex-wrap gap-2 mb-5">
        {CATEGORIES.map(item => (
          <button
            key={item.key}
            type="button"
            onClick={() => setCategory(item.key)}
            className={`px-4 py-2 rounded-full border text-sm transition ${
              category === item.key
                ? 'bg-dark text-white border-dark'
                : 'bg-white text-gray-700 hover:border-dark'
            }`}
          >
            {item.icon} {item.label}
          </button>
        ))}
      </div>

      {loading && (
        <p className="text-gray-500 py-4">
          Finding nearby places...
        </p>
      )}

      {error && (
        <p className="text-red-600 py-4">
          {error}
        </p>
      )}

      {!loading && !error && places.length === 0 && (
        <p className="text-gray-500 py-4">
          No nearby places found in this category.
        </p>
      )}

      {/* Nearby places list */}
      <div className="grid sm:grid-cols-2 gap-3">

        {places.map(place => (
          <a
            key={place.id}
            href={`https://www.openstreetmap.org/?mlat=${place.lat}&mlon=${place.lng}#map=17/${place.lat}/${place.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="border rounded-xl p-4 hover:shadow-md transition bg-white"
          >

            <div className="flex items-start justify-between gap-2">

              <p className="font-semibold">
                {place.name}
              </p>

              <span className="text-brand text-lg">
                📍
              </span>

            </div>

            <p className="text-xs text-gray-500 mt-1 capitalize">
              {place.type}
            </p>

            <p className="text-sm font-medium text-brand mt-2">
              {formatDistance(place.distance)}
            </p>

            <p className="text-xs text-gray-500 mt-1">
              View on OpenStreetMap ↗
            </p>

          </a>
        ))}

      </div>

    </section>
  );
}
