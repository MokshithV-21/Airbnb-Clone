
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export function HostDashboard() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    try {
      const response = await api.get('/listings/mine');
      setListings(response.data.listings || []);
    } catch (error) {
      console.error('Unable to load listings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this stay?'
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/listings/${id}`);

      setListings((previousListings) =>
        previousListings.filter((listing) => listing._id !== id)
      );

      alert('Stay deleted successfully!');
    } catch (error) {
      alert(
        error.response?.data?.message ||
        'Unable to delete this stay'
      );
    }
  };

  return (
    <main className="max-w-6xl mx-auto px-5 py-10">

      {/* Dashboard Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            Host Dashboard
          </h1>

          <p className="text-gray-500 mt-1">
            Manage your properties.
          </p>
        </div>

        <Link
          to="/listings/new"
          className="bg-brand text-white rounded-xl px-5 py-3"
        >
          Add a stay
        </Link>
      </div>

      {/* Property Count */}
      <div className="border rounded-2xl p-5 my-8">
        <p className="text-gray-500">Your properties</p>

        <p className="text-3xl font-bold mt-2">
          {listings.length}
        </p>
      </div>

      {/* Your Properties */}
      <h2 className="text-xl font-bold mb-5">
        Your properties
      </h2>

      {loading ? (
        <p className="text-gray-500">Loading your properties...</p>
      ) : listings.length === 0 ? (
        <div className="border rounded-2xl p-8 text-center">
          <p className="text-gray-500">
            You haven't added any properties yet.
          </p>

          <Link
            to="/listings/new"
            className="text-brand font-semibold mt-3 inline-block"
          >
            Add your first stay
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">

          {listings.map((listing) => (
            <div
              key={listing._id}
              className="border rounded-2xl p-4"
            >
              <div className="flex gap-4">

                <img
                  src={
                    listing.image?.url ||
                    'https://placehold.co/300x200?text=No+Image'
                  }
                  alt={listing.title}
                  className="w-28 h-28 object-cover rounded-xl"
                />

                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-lg">
                    {listing.title}
                  </h3>

                  <p className="text-gray-500 text-sm mt-1">
                    {listing.location}
                  </p>

                  <p className="font-semibold mt-2">
                    ₹{listing.price}/night
                  </p>
                </div>

              </div>

              {/* Edit and Delete Buttons */}
              <div className="flex gap-3 mt-4">

                <Link
                  to={`/listings/${listing._id}/edit`}
                  className="flex-1 text-center bg-brand text-white rounded-lg py-2"
                >
                  Edit
                </Link>

                <button
                  onClick={() => handleDelete(listing._id)}
                  className="flex-1 border border-red-500 text-red-500 rounded-lg py-2 hover:bg-red-50"
                >
                  Delete
                </button>

              </div>
            </div>
          ))}

        </div>
      )}

    </main>
  );
}


// Guest booking page remains available
export function MyBookings() {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    api.get('/bookings/mine')
      .then((response) => {
        setBookings(response.data.bookings || []);
      })
      .catch((error) => {
        console.error('Unable to load bookings:', error);
      });
  }, []);

  const cancelBooking = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      await api.patch(`/bookings/${id}/cancel`);

      setBookings((previousBookings) =>
        previousBookings.map((booking) =>
          booking._id === id
            ? { ...booking, status: 'cancelled' }
            : booking
        )
      );

      alert('Booking cancelled successfully!');
    } catch (error) {
      alert(
        error.response?.data?.message ||
        'Unable to cancel booking'
      );
    }
  };

  return (
    <main className="max-w-5xl mx-auto px-5 py-10">

      <h1 className="text-3xl font-bold mb-7">
        Your trips
      </h1>

      {bookings.length === 0 ? (
        <p className="text-gray-500">
          You haven't booked a stay yet.{' '}
          <Link to="/" className="text-brand">
            Explore places
          </Link>
        </p>
      ) : (
        bookings.map((booking) => (
          <article
            key={booking._id}
            className="border rounded-2xl p-4 mb-4 flex flex-col sm:flex-row gap-4"
          >
            <img
              src={booking.listing?.image?.url}
              alt={booking.listing?.title || 'Property'}
              className="w-full sm:w-44 h-32 object-cover rounded-xl"
            />

            <div className="flex-1">
              <h2 className="font-bold">
                {booking.listing?.title || 'Property'}
              </h2>

              <p className="text-gray-500">
                {new Date(booking.checkIn).toLocaleDateString()}
                {' – '}
                {new Date(booking.checkOut).toLocaleDateString()}
              </p>

              <p className="mt-2">
                ₹{booking.totalPrice} · {booking.guests} guest(s) · {booking.status}
              </p>

              {booking.status === 'confirmed' &&
                new Date(booking.checkIn) > new Date() && (
                  <button
                    onClick={() => cancelBooking(booking._id)}
                    className="text-sm text-red-600 mt-2"
                  >
                    Cancel booking
                  </button>
                )}
            </div>
          </article>
        ))
      )}

    </main>
  );
}
