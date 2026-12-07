
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import {
  MapContainer,
  TileLayer,
  Marker,
  CircleMarker,
  Popup
} from 'react-leaflet';

import 'leaflet/dist/leaflet.css';

import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import NearbyPlaces from '../components/NearbyPlaces';

export default function ListingDetails() {
  const { id } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();

  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);

  const [busy, setBusy] = useState(false);

  const [comment, setComment] = useState('');
  const [rating, setRating] = useState(5);
  const [reviewBusy, setReviewBusy] = useState(false);

  const [mapExpanded, setMapExpanded] = useState(false);

  // Nearby places state
  const [nearbyPlaces, setNearbyPlaces] = useState([]);

  const isHost =
    user?.role === 'host' || user?.role === 'admin';

  const isGuest = user?.role === 'guest';

  // Load listing details
  useEffect(() => {
    const loadListing = async () => {
      try {
        setData(null);

        const response = await api.get(`/listings/${id}`);

        setData(response.data);
        setError('');

      } catch (e) {
        setError(
          e.response?.data?.message || 'Listing not found'
        );
      }
    };

    loadListing();
  }, [id]);

  if (error) {
    return (
      <p className="max-w-5xl mx-auto p-10 text-red-600">
        {error}
      </p>
    );
  }

  if (!data) {
    return (
      <p className="p-16 text-center">
        Loading stay...
      </p>
    );
  }

  const { listing, reviews = [] } = data;

  // Check listing owner
  const ownerId = listing.host?._id || listing.host;
  const currentUserId = user?._id || user?.id;

  const isOwner =
    user &&
    ownerId &&
    currentUserId &&
    String(ownerId) === String(currentUserId);

  // Validate coordinates
  const hasCoordinates =
    listing.geometry?.lat != null &&
    listing.geometry?.lng != null &&
    Number.isFinite(Number(listing.geometry.lat)) &&
    Number.isFinite(Number(listing.geometry.lng)) &&
    Number(listing.geometry.lat) >= -90 &&
    Number(listing.geometry.lat) <= 90 &&
    Number(listing.geometry.lng) >= -180 &&
    Number(listing.geometry.lng) <= 180;

  // Booking function
  const book = async () => {
    if (!user) {
      return nav('/login');
    }

    if (isOwner || isHost) {
      alert('Hosts cannot book their own properties.');
      return;
    }

    if (!checkIn || !checkOut || checkOut <= checkIn) {
      alert('Please select valid booking dates.');
      return;
    }

    if (guests < 1 || guests > 20) {
      alert('Please select between 1 and 20 guests.');
      return;
    }

    setBusy(true);

    try {
      await api.post('/bookings', {
        listingId: id,
        checkIn,
        checkOut,
        guests
      });

      alert('Booking confirmed!');
      nav('/bookings');

    } catch (e) {
      alert(
        e.response?.data?.message || 'Booking failed'
      );

    } finally {
      setBusy(false);
    }
  };

  // Guest review function
  const addReview = async (e) => {
    e.preventDefault();

    if (!user) {
      return nav('/login');
    }

    if (!isGuest) {
      alert('Only guest accounts can submit reviews.');
      return;
    }

    if (!comment.trim()) {
      alert('Please enter your review.');
      return;
    }

    setReviewBusy(true);

    try {
      await api.post('/reviews', {
        listingId: id,
        comment: comment.trim(),
        rating
      });

      alert('Review posted successfully!');

      setComment('');
      setRating(5);

      await loadListing();

    } catch (e) {
      alert(
        e.response?.data?.message || 'Could not add review'
      );

    } finally {
      setReviewBusy(false);
    }
  };

  // Reload listing after submitting a review
  const loadListing = async () => {
    try {
      const response = await api.get(`/listings/${id}`);

      setData(response.data);
      setError('');

    } catch (e) {
      setError(
        e.response?.data?.message || 'Could not reload listing'
      );
    }
  };

  return (
    <main className="max-w-5xl mx-auto px-5 py-8">

      {/* Property details */}

      <h1 className="text-3xl font-bold">
        {listing.title}
      </h1>

      <p className="text-gray-600 mt-2">
        {listing.location}
        {listing.country ? `, ${listing.country}` : ''}
      </p>

      <img
        src={
          listing.image?.url ||
          'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200'
        }
        alt={listing.title}
        className="w-full h-[420px] object-cover rounded-2xl mt-6"
      />

      <div className="grid md:grid-cols-[1fr_340px] gap-10 mt-8">

        <section>

          <h2 className="text-xl font-semibold">
            Hosted by {listing.host?.name || 'a local host'}
          </h2>

          <p className="text-gray-600 mt-4 leading-7">
            {listing.description}
          </p>

          {/* Property map */}

          <div className="mt-8">

            <div className="flex justify-between items-center mb-4">

              <h3 className="font-bold text-xl">
                Where you'll be
              </h3>

              {hasCoordinates && (
                <button
                  type="button"
                  onClick={() => setMapExpanded(!mapExpanded)}
                  className="text-sm text-brand font-semibold"
                >
                  {mapExpanded ? 'Show smaller map' : 'Expand map'}
                </button>
              )}

            </div>

            {hasCoordinates ? (

              <div
                className="overflow-hidden rounded-xl border"
                style={{
                  height: mapExpanded ? '500px' : '350px'
                }}
              >

                <MapContainer
                  key={`${listing.geometry.lat}-${listing.geometry.lng}`}
                  center={[
                    Number(listing.geometry.lat),
                    Number(listing.geometry.lng)
                  ]}
                  zoom={13}
                  scrollWheelZoom={false}
                  style={{
                    height: '100%',
                    width: '100%'
                  }}
                >

                  {/* OpenStreetMap tiles */}

                  <TileLayer
                    attribution='&copy; OpenStreetMap contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />

                  {/* Main property marker */}

                  <Marker
                    position={[
                      Number(listing.geometry.lat),
                      Number(listing.geometry.lng)
                    ]}
                  >

                    <Popup>
                      <strong>{listing.title}</strong>
                      <br />
                      {listing.location}
                    </Popup>

                  </Marker>

                  {/* Nearby places markers */}

                  {nearbyPlaces.map(place => (

                    <CircleMarker
                      key={place.id}
                      center={[
                        place.lat,
                        place.lng
                      ]}
                      radius={8}
                      pathOptions={{
                        color: '#FF5364',
                        fillColor: '#FF5364',
                        fillOpacity: 0.9
                      }}
                    >

                      <Popup>

                        <strong>{place.name}</strong>

                        <br />

                        <span className="capitalize">
                          {place.type}
                        </span>

                        <br />

                        <span>
                          {place.distance < 1
                            ? `${Math.round(place.distance * 1000)} m away`
                            : `${place.distance.toFixed(2)} km away`}
                        </span>

                      </Popup>

                    </CircleMarker>

                  ))}

                </MapContainer>

              </div>

            ) : (

              <div className="bg-gray-100 rounded-xl p-8 text-center">

                <p className="text-gray-600">
                  Map coordinates have not been added for this property.
                </p>

              </div>

            )}

            <p className="text-sm text-gray-500 mt-3">
              <strong>Location:</strong>{' '}
              {listing.location}
              {listing.country ? `, ${listing.country}` : ''}
            </p>

            {/* Map legend */}

            {hasCoordinates && (

              <div className="flex flex-wrap gap-5 mt-4 text-sm">

                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-blue-600"></span>
                  Property location
                </div>

                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-brand"></span>
                  Nearby places
                </div>

              </div>

            )}

          </div>

          {/* Nearby places */}

          {hasCoordinates && (

            <NearbyPlaces
              geometry={listing.geometry}
              onPlacesLoaded={setNearbyPlaces}
            />

          )}

          {/* Guest reviews */}

          <div className="mt-9">

            <h3 className="font-bold text-xl mb-4">
              Guest reviews ({reviews.length})
            </h3>

            {reviews.length === 0 ? (

              <p className="text-gray-500">
                No reviews yet. Be the first to share your experience!
              </p>

            ) : (

              <div className="space-y-4">

                {reviews.map((review) => (

                  <article
                    key={review._id}
                    className="border-b py-4"
                  >

                    <div className="flex justify-between items-center gap-3">

                      <b>
                        {review.author?.name || 'Guest'}
                      </b>

                      <span className="text-yellow-500">
                        {'★'.repeat(review.rating)}
                        {'☆'.repeat(5 - review.rating)}
                      </span>

                    </div>

                    <p className="text-gray-600 mt-2">
                      {review.comment}
                    </p>

                  </article>

                ))}

              </div>

            )}

            {/* Guest review form */}

            {isGuest && (

              <form
                onSubmit={addReview}
                className="mt-6 space-y-3"
              >

                <h4 className="font-semibold text-lg">
                  Write a review
                </h4>

                <label className="block text-sm font-medium">
                  Your rating

                  <select
                    value={rating}
                    onChange={(e) =>
                      setRating(Number(e.target.value))
                    }
                    className="field"
                  >
                    <option value="5">5 stars</option>
                    <option value="4">4 stars</option>
                    <option value="3">3 stars</option>
                    <option value="2">2 stars</option>
                    <option value="1">1 star</option>
                  </select>

                </label>

                <textarea
                  required
                  value={comment}
                  onChange={(e) =>
                    setComment(e.target.value)
                  }
                  className="field min-h-24"
                  placeholder="Write your review..."
                />

                <button
                  type="submit"
                  disabled={reviewBusy || !comment.trim()}
                  className="bg-gray-900 text-white px-5 py-2 rounded-lg disabled:opacity-50"
                >
                  {reviewBusy ? 'Posting...' : 'Post review'}
                </button>

              </form>

            )}

            {!user && (

              <p className="text-gray-500 mt-5">

                <button
                  onClick={() => nav('/login')}
                  className="text-brand font-semibold"
                >
                  Log in as a guest
                </button>

                {' '}to write a review.

              </p>

            )}

            {isHost && (

              <p className="text-gray-500 mt-5">
                Hosts can read guest reviews but cannot submit reviews.
              </p>

            )}

          </div>

        </section>

        {/* Booking card */}

        {!isHost && !isOwner && (

          <aside className="border rounded-2xl p-6 h-fit shadow-sm">

            <p className="text-2xl font-bold">
              ₹{Number(listing.price).toLocaleString('en-IN')}

              <span className="text-sm font-normal">
                {' '}/ night
              </span>
            </p>

            <label className="block text-sm mt-5">
              Check-in

              <input
                className="field"
                type="date"
                min={new Date().toISOString().slice(0, 10)}
                value={checkIn}
                onChange={(e) => {

                  setCheckIn(e.target.value);

                  if (checkOut && e.target.value >= checkOut) {
                    setCheckOut('');
                  }

                }}
              />

            </label>

            <label className="block text-sm mt-3">
              Check-out

              <input
                className="field"
                type="date"
                min={
                  checkIn ||
                  new Date().toISOString().slice(0, 10)
                }
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
              />

            </label>

            <label className="block text-sm mt-3">
              Guests

              <input
                className="field"
                type="number"
                min="1"
                max="20"
                value={guests}
                onChange={(e) =>
                  setGuests(
                    Math.max(
                      1,
                      Math.min(20, Number(e.target.value))
                    )
                  )
                }
              />

            </label>

            <button
              disabled={
                !checkIn ||
                !checkOut ||
                checkOut <= checkIn ||
                busy
              }
              onClick={book}
              className="w-full mt-5 bg-brand text-white rounded-xl py-3 font-semibold disabled:opacity-40"
            >
              {busy ? 'Booking...' : 'Reserve'}
            </button>

            <p className="text-xs text-gray-500 text-center mt-3">
              You won't be charged in this demo.
            </p>

          </aside>

        )}

        {/* Property owner controls */}

        {isOwner && (

          <aside className="border rounded-2xl p-6 h-fit">

            <h3 className="font-bold text-lg">
              Your property
            </h3>

            <p className="text-gray-500 text-sm mt-2">
              You are viewing your own listing. Guests can make reservations here.
            </p>

            <button
              onClick={() => nav(`/listings/${id}/edit`)}
              className="w-full mt-4 bg-brand text-white rounded-xl py-3 font-semibold"
            >
              Edit your stay
            </button>

          </aside>

        )}

      </div>
    </main>
  );
}
