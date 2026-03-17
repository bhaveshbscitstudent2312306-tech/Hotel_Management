import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import API from '../api/axios';
import { HiOutlineSearch, HiOutlineLocationMarker, HiOutlineStar, HiOutlineFilter, HiOutlineX } from 'react-icons/hi';

const Hotels = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    city: searchParams.get('city') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    rating: searchParams.get('rating') || '',
    sort: searchParams.get('sort') || 'newest'
  });

  useEffect(() => {
    loadHotels();
  }, [searchParams]);

  const loadHotels = async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(searchParams.entries());
      const { data } = await API.get('/hotels', { params });
      setHotels(data.hotels || []);
      setPagination(data.pagination || { total: 0, page: 1, pages: 1 });
    } catch { setHotels([]); }
    setLoading(false);
  };

  const handleFilter = (e) => {
    e?.preventDefault();
    const params = {};
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params[key] = value;
    });
    setSearchParams(params);
  };

  const clearFilters = () => {
    setFilters({ search: '', city: '', minPrice: '', maxPrice: '', rating: '', sort: 'newest' });
    setSearchParams({});
  };

  return (
    <div className="min-h-screen bg-dark pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header & Search */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-6">Explore Hotels</h1>
          <form onSubmit={handleFilter} className="flex gap-3">
            <div className="flex-1 relative">
              <HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="text" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                placeholder="Search hotels, cities..." className="w-full pl-12 pr-4 py-3 bg-dark-light rounded-xl border border-slate-700 text-white focus:border-primary focus:outline-none transition-all" />
            </div>
            <button type="submit" className="px-6 py-3 rounded-xl gradient-primary text-white font-medium hover:opacity-90 transition-opacity">Search</button>
            <button type="button" onClick={() => setShowFilters(!showFilters)}
              className="px-4 py-3 rounded-xl glass border border-slate-700 text-slate-300 hover:border-primary transition-all flex items-center gap-2">
              <HiOutlineFilter /> Filters
            </button>
          </form>

          {/* Expanded Filters */}
          {showFilters && (
            <div className="mt-4 glass rounded-xl p-6 grid grid-cols-1 md:grid-cols-5 gap-4">
              <div>
                <label className="text-xs text-slate-400 mb-1 block">City</label>
                <input type="text" value={filters.city} onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                  className="w-full px-3 py-2 bg-dark-lighter rounded-lg border border-slate-600 text-white text-sm focus:border-primary focus:outline-none" placeholder="City" />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Min Price</label>
                <input type="number" value={filters.minPrice} onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                  className="w-full px-3 py-2 bg-dark-lighter rounded-lg border border-slate-600 text-white text-sm focus:border-primary focus:outline-none" placeholder="₹0" />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Max Price</label>
                <input type="number" value={filters.maxPrice} onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                  className="w-full px-3 py-2 bg-dark-lighter rounded-lg border border-slate-600 text-white text-sm focus:border-primary focus:outline-none" placeholder="₹50000" />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Min Rating</label>
                <select value={filters.rating} onChange={(e) => setFilters({ ...filters, rating: e.target.value })}
                  className="w-full px-3 py-2 bg-dark-lighter rounded-lg border border-slate-600 text-white text-sm focus:border-primary focus:outline-none">
                  <option value="">Any</option>
                  <option value="3">3+ Stars</option>
                  <option value="4">4+ Stars</option>
                  <option value="4.5">4.5+ Stars</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Sort By</label>
                <select value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
                  className="w-full px-3 py-2 bg-dark-lighter rounded-lg border border-slate-600 text-white text-sm focus:border-primary focus:outline-none">
                  <option value="newest">Newest</option>
                  <option value="price_low">Price: Low to High</option>
                  <option value="price_high">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>
              <div className="md:col-span-5 flex gap-3 justify-end">
                <button onClick={clearFilters} className="px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors flex items-center gap-1">
                  <HiOutlineX /> Clear
                </button>
                <button onClick={handleFilter} className="px-6 py-2 rounded-lg gradient-primary text-white text-sm font-medium">Apply Filters</button>
              </div>
            </div>
          )}
        </div>

        {/* Results */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : hotels.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🏨</div>
            <h3 className="text-xl text-white mb-2">No hotels found</h3>
            <p className="text-slate-400">Try adjusting your search or filters</p>
          </div>
        ) : (
          <>
            <p className="text-sm text-slate-400 mb-6">{pagination.total} hotels found</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {hotels.map(hotel => (
                <Link key={hotel._id} to={`/hotels/${hotel._id}`}
                  className="group gradient-card rounded-xl overflow-hidden border border-slate-800 hover:border-primary/30 transition-all duration-300 hover:transform hover:-translate-y-1">
                  <div className="relative h-52 overflow-hidden">
                    <img src={hotel.images?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800'} alt={hotel.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    <div className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-lg glass text-xs text-white">
                      <HiOutlineStar className="text-yellow-400" /> {hotel.rating?.toFixed(1)}
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-black/60 to-transparent"></div>
                  </div>
                  <div className="p-5">
                    <h3 className="text-lg font-semibold text-white mb-1 group-hover:text-primary transition-colors">{hotel.name}</h3>
                    <div className="flex items-center gap-1 text-sm text-slate-400 mb-2">
                      <HiOutlineLocationMarker className="text-primary shrink-0" />
                      {hotel.location?.city}, {hotel.location?.country}
                    </div>
                    <p className="text-sm text-slate-500 line-clamp-2 mb-3">{hotel.description}</p>
                    <div className="flex flex-wrap gap-1 mb-3">
                      {hotel.amenities?.slice(0, 4).map((a, i) => (
                        <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-dark-lighter text-slate-400 border border-slate-700">{a}</span>
                      ))}
                      {hotel.amenities?.length > 4 && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-dark-lighter text-slate-400 border border-slate-700">+{hotel.amenities.length - 4}</span>
                      )}
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                      <div>
                        <span className="text-xl font-bold text-primary">₹{hotel.priceRange?.min?.toLocaleString()}</span>
                        <span className="text-sm text-slate-500"> /night</span>
                      </div>
                      <span className="text-xs text-slate-500">{hotel.totalReviews} reviews</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex justify-center gap-2 mt-10">
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
                  <button key={p} onClick={() => {
                    const params = Object.fromEntries(searchParams.entries());
                    params.page = p;
                    setSearchParams(params);
                  }}
                    className={`w-10 h-10 rounded-lg text-sm font-medium transition-all ${p === pagination.page ? 'gradient-primary text-white' : 'glass text-slate-400 hover:border-primary'}`}>
                    {p}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Hotels;
