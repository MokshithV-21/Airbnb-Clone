
import { useEffect, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import api from '../services/api';
import ListingCard from '../components/ListingCard';

const categories = [
  'All',
  'Amazing views',
  'Beachfront',
  'City stays',
  'Countryside',
  'Cabins',
  'Design'
];

export default function Home() {
  const [listings, setListings] = useState([]);
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');

    api.get('/listings', {
      params: {
        q: search,
        category: category === 'All' ? '' : category
      }
    })
      .then(r => setListings(r.data.listings))
      .catch(() => {
        setError('Could not load stays. Check that the backend and MongoDB are running.');
      })
      .finally(() => setLoading(false));

  }, [search, category]);

  return (
    <main className="max-w-7xl mx-auto px-5">

      {/* Search Bar */}
      <section className="py-8">
        <div className="max-w-2xl mx-auto flex items-center border rounded-full shadow-sm hover:shadow-md p-2 pl-5">

          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && setSearch(q)}
            placeholder="Search destinations or stays"
            className="flex-1 min-w-0 outline-none text-sm"
          />

          <button
            onClick={() => setSearch(q)}
            className="bg-brand text-white rounded-full p-3"
          >
            <Search size={18} />
          </button>

        </div>
      </section>

      {/* Categories */}
      <div className="flex gap-3 overflow-x-auto pb-5">

        {categories.map(c => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`whitespace-nowrap px-4 py-2 rounded-full border text-sm ${
              category === c
                ? 'bg-gray-900 text-white'
                : 'hover:border-gray-700'
            }`}
          >
            {c}
          </button>
        ))}

      </div>

      {/* Error Message */}
      {error && (
        <p className="text-red-600 py-8">
          {error}
        </p>
      )}

      {/* Loading */}
      {loading ? (
        <p className="py-16 text-center text-gray-500">
          Finding lovely places…
        </p>
      ) : listings.length ? (

        /* Listing Cards */
        <section className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-9 pb-16">

          {listings.map(item => (
            <ListingCard
              key={item._id}
              listing={item}
            />
          ))}

        </section>

      ) : !error && (

        /* No Results */
        <div className="py-20 text-center">

          <SlidersHorizontal className="mx-auto mb-3" />

          <h2 className="text-xl font-bold">
            No stays found
          </h2>

          <p className="text-gray-500 mt-2">
            Try another destination or category.
          </p>

        </div>

      )}

    </main>
  );
}
