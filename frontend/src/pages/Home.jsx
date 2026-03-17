import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { HiOutlineSearch, HiOutlineLocationMarker, HiOutlineStar, HiOutlineArrowRight } from 'react-icons/hi';
import { MdHotel, MdPool, MdRestaurant, MdSpa } from 'react-icons/md';

const Home = () => {
  const [search, setSearch] = useState('');
  const [featured, setFeatured] = useState([]);
  const [stats, setStats] = useState({ hotels: 0, cities: 0, guests: 0 });
  const navigate = useNavigate();

  useEffect(() => {
    loadFeatured();
  }, []);

  const loadFeatured = async () => {
    try {
      const { data } = await API.get('/hotels?sort=rating&limit=6');
      setFeatured(data.hotels || []);
      setStats({
        hotels: data.pagination?.total || data.hotels?.length || 0,
        cities: new Set(data.hotels?.map(h => h.location?.city)).size || 0,
        guests: 5000
      });
    } catch { setFeatured([]); }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/hotels?search=${search}`);
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative gradient-hero min-h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-float"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '3s' }}></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-600/5 rounded-full blur-3xl"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 w-full">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-light text-sm text-primary-light mb-6">
              <MdHotel /> Premium Hotel Booking Platform
            </div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white leading-tight mb-6">
              Find Your Perfect <br />
              <span className="bg-gradient-to-r from-primary via-purple-400 to-primary-light bg-clip-text text-transparent">Stay</span>
            </h1>
            <p className="text-lg text-slate-400 mb-10 max-w-xl mx-auto">
              Discover extraordinary hotels and resorts worldwide. Book your dream stay with StayEase and create unforgettable memories.
            </p>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
              <div className="glass rounded-2xl p-2 flex items-center gap-2">
                <div className="flex-1 flex items-center gap-2 px-4">
                  <HiOutlineSearch className="text-xl text-slate-400" />
                  <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by city, hotel name, or country..."
                    className="w-full py-3 bg-transparent text-white placeholder-slate-500 focus:outline-none" />
                </div>
                <button type="submit" className="px-8 py-3 rounded-xl gradient-primary text-white font-semibold hover:opacity-90 transition-opacity shrink-0">
                  Search
                </button>
              </div>
            </form>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto mt-16">
            {[
              { num: `${stats.hotels}+`, label: 'Hotels' },
              { num: `${stats.cities}+`, label: 'Cities' },
              { num: '5K+', label: 'Happy Guests' }
            ].map((s, i) => (
              <div key={i} className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-white">{s.num}</div>
                <div className="text-sm text-slate-400">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Why Choose StayEase</h2>
            <p className="text-slate-400 max-w-xl mx-auto">Premium features for an exceptional booking experience</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { icon: <MdHotel className="text-3xl" />, title: 'Premium Hotels', desc: 'Handpicked luxury accommodations worldwide' },
              { icon: <MdPool className="text-3xl" />, title: 'Top Amenities', desc: 'Pools, spas, gyms and more at your fingertips' },
              { icon: <MdRestaurant className="text-3xl" />, title: 'Fine Dining', desc: 'World-class restaurants and cuisine options' },
              { icon: <MdSpa className="text-3xl" />, title: 'Spa & Wellness', desc: 'Rejuvenating spa treatments and wellness centers' }
            ].map((f, i) => (
              <div key={i} className="glass rounded-xl p-6 text-center hover:border-primary/30 transition-all hover:transform hover:-translate-y-1 duration-300">
                <div className="w-14 h-14 rounded-xl gradient-primary flex items-center justify-center text-white mx-auto mb-4">{f.icon}</div>
                <h3 className="text-lg font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-slate-400">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Hotels */}
      {featured.length > 0 && (
        <section className="py-20 bg-dark-light">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="text-3xl font-bold text-white">Featured Hotels</h2>
                <p className="text-slate-400 mt-2">Top-rated stays loved by our guests</p>
              </div>
              <Link to="/hotels" className="flex items-center gap-1 text-primary hover:text-primary-light transition-colors text-sm font-medium">
                View All <HiOutlineArrowRight />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featured.map(hotel => (
                <Link key={hotel._id} to={`/hotels/${hotel._id}`}
                  className="group gradient-card rounded-xl overflow-hidden border border-slate-800 hover:border-primary/30 transition-all duration-300 hover:transform hover:-translate-y-1">
                  <div className="relative h-52 overflow-hidden">
                    <img src={hotel.images?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800'} alt={hotel.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg glass text-xs text-white flex items-center gap-1">
                      <HiOutlineStar className="text-yellow-400" /> {hotel.rating?.toFixed(1) || '0.0'}
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="text-lg font-semibold text-white mb-1 group-hover:text-primary transition-colors">{hotel.name}</h3>
                    <div className="flex items-center gap-1 text-sm text-slate-400 mb-3">
                      <HiOutlineLocationMarker className="text-primary shrink-0" />
                      {hotel.location?.city}, {hotel.location?.country}
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-xl font-bold text-primary">₹{hotel.priceRange?.min?.toLocaleString()}</span>
                        <span className="text-sm text-slate-500"> /night</span>
                      </div>
                      <div className="flex gap-1">
                        {hotel.amenities?.slice(0, 3).map((a, i) => (
                          <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-dark-lighter text-slate-400 border border-slate-700">{a}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-20 bg-dark">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="glass rounded-2xl p-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Ready to Host Your Property?</h2>
            <p className="text-slate-400 mb-8 max-w-lg mx-auto">
              Join StayEase as a host and start earning from your property. Reach thousands of travelers worldwide.
            </p>
            <Link to="/register" className="inline-flex px-8 py-3 rounded-xl gradient-primary text-white font-semibold hover:opacity-90 transition-opacity">
              Become a Host
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
