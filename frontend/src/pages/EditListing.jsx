
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';

export default function EditListing() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    description: '',
    location: '',
    country: '',
    price: '',
    category: 'Amazing views'
  });

  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/listings/${id}`)
      .then(response => {
        const listing = response.data.listing;

        setForm({
          title: listing.title || '',
          description: listing.description || '',
          location: listing.location || '',
          country: listing.country || '',
          price: listing.price || '',
          category: listing.category || 'Amazing views'
        });
      })
      .catch(error => {
        setError(
          error.response?.data?.message || 'Unable to load stay'
        );
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError('');

    try {
      const data = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        data.append(key, value);
      });

      if (image) {
        data.append('image', image);
      }

      await api.put(`/listings/${id}`, data);

      alert('Stay updated successfully!');
      navigate('/host');

    } catch (error) {
      setError(
        error.response?.data?.message || 'Unable to update stay'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <p className="p-16 text-center">
        Loading stay details...
      </p>
    );
  }

  return (
    <main className="max-w-2xl mx-auto px-5 py-12">

      <h1 className="text-3xl font-bold">
        Edit your stay
      </h1>

      <p className="text-gray-500 mt-2">
        Update your property details.
      </p>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 mt-8"
      >

        <label className="block font-medium">
          Property title
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            required
            className="field"
          />
        </label>

        <label className="block font-medium">
          Description
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            required
            className="field min-h-28"
          />
        </label>

        <label className="block font-medium">
          Location
          <input
            name="location"
            value={form.location}
            onChange={handleChange}
            required
            className="field"
          />
        </label>

        <label className="block font-medium">
          Country
          <input
            name="country"
            value={form.country}
            onChange={handleChange}
            className="field"
          />
        </label>

        <label className="block font-medium">
          Price per night (₹)
          <input
            type="number"
            name="price"
            min="1"
            value={form.price}
            onChange={handleChange}
            required
            className="field"
          />
        </label>

        <label className="block font-medium">
          Category
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            className="field"
          >
            {[
              'Amazing views',
              'Beachfront',
              'Cabins',
              'Countryside',
              'Design',
              'City stays'
            ].map(category => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>

        <label className="block font-medium">
          Change property image (optional)
          <input
            type="file"
            accept="image/*"
            onChange={e => setImage(e.target.files[0])}
            className="field"
          />
        </label>

        {error && (
          <p className="text-red-600">
            {error}
          </p>
        )}

        <div className="flex gap-3">

          <button
            type="submit"
            disabled={saving}
            className="bg-brand text-white rounded-xl px-6 py-3 font-semibold"
          >
            {saving ? 'Saving...' : 'Save changes'}
          </button>

          <button
            type="button"
            onClick={() => navigate('/host')}
            className="border rounded-xl px-6 py-3"
          >
            Cancel
          </button>

        </div>

      </form>

    </main>
  );
}
