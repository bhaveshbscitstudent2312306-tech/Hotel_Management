import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import { toast } from 'react-toastify';
import { HiOutlineHeart, HiOutlineLocationMarker, HiOutlineStar } from 'react-icons/hi';

const Favorites = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadFavorites(); }, []);

  const loadFavorites = async () => {
    try { const { data } = await API.get('/favorites/my'); setFavorites(data.favorites || []); } catch {}
    setLoading(false);
  };

  const removeFav = async (hotelId) => {
    try { await API.post('/favorites/toggle', { hotel: hotelId }); toast.success('Removed from favorites'); loadFavorites(); } catch {}
  };

  if (loading) return <div className="min-h-screen bg-dark flex items-center justify-center pt-20"><div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-dark pt-20">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-white mb-6 flex items-center gap-2"><HiOutlineHeart className="text-red-400" /> My Favorites</h1>
        {favorites.length === 0 ? (
          <div className="text-center py-20 glass rounded-xl"><p className="text-6xl mb-4">💖</p><p className="text-slate-400">No favorites yet</p><Link to="/hotels" className="text-primary text-sm mt-2 inline-block">Browse Hotels</Link></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favorites.map(f => f.hotel && (
              <div key={f._id} className="gradient-card rounded-xl overflow-hidden border border-slate-800 hover:border-primary/30 transition-all">
                <Link to={`/hotels/${f.hotel._id}`}>
                  <div className="relative h-48 overflow-hidden">
                    <img src={f.hotel.images?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800'} alt={f.hotel.name} className="w-full h-full object-cover hover:scale-110 transition-transform duration-500" />
                    <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-1 rounded-lg glass text-xs text-white"><HiOutlineStar className="text-yellow-400" /> {f.hotel.rating?.toFixed(1)}</div>
                  </div>
                </Link>
                <div className="p-5">
                  <Link to={`/hotels/${f.hotel._id}`}><h3 className="text-lg font-semibold text-white hover:text-primary transition-colors">{f.hotel.name}</h3></Link>
                  <p className="text-sm text-slate-400 flex items-center gap-1 mt-1"><HiOutlineLocationMarker className="text-primary" /> {f.hotel.location?.city}, {f.hotel.location?.country}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-primary font-bold">₹{f.hotel.priceRange?.min?.toLocaleString()}<span className="text-sm text-slate-500 font-normal"> /night</span></span>
                    <button onClick={() => removeFav(f.hotel._id)} className="text-red-400 hover:text-red-300 text-sm">Remove</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Favorites;
