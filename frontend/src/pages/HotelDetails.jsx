import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { HiOutlineLocationMarker, HiOutlineStar, HiOutlineHeart, HiHeart, HiOutlineUsers } from 'react-icons/hi';

const HotelDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [hotel, setHotel] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [isFav, setIsFav] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });

  useEffect(() => { loadHotel(); }, [id]);

  const loadHotel = async () => {
    try {
      const { data } = await API.get(`/hotels/${id}`);
      setHotel(data.hotel); setRooms(data.rooms || []);
      const revRes = await API.get(`/reviews/hotel/${id}`);
      setReviews(revRes.data.reviews || []);
      if (user) { try { const f = await API.get(`/favorites/check/${id}`); setIsFav(f.data.isFavorited); } catch {} }
    } catch { toast.error('Hotel not found'); navigate('/hotels'); }
    setLoading(false);
  };

  const toggleFav = async () => {
    if (!user) { navigate('/login'); return; }
    try { const { data } = await API.post('/favorites/toggle', { hotel: id }); setIsFav(data.isFavorited); toast.success(data.message); } catch (e) { toast.error(e.response?.data?.message || 'Error'); }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    try { await API.post('/reviews', { hotel: id, ...reviewForm }); toast.success('Review added!'); setReviewForm({ rating: 5, comment: '' }); loadHotel(); } catch (e) { toast.error(e.response?.data?.message || 'Error'); }
  };

  if (loading) return <div className="min-h-screen bg-dark flex items-center justify-center pt-20"><div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  if (!hotel) return null;

  return (
    <div className="min-h-screen bg-dark pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Images */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8">
          <div className="rounded-xl overflow-hidden h-80 lg:h-96">
            <img src={hotel.images?.[activeImg] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800'} alt={hotel.name} className="w-full h-full object-cover" />
          </div>
          {hotel.images?.length > 1 && (
            <div className="grid grid-cols-2 gap-4">
              {hotel.images.slice(0, 4).map((img, i) => (
                <div key={i} onClick={() => setActiveImg(i)} className={`rounded-xl overflow-hidden cursor-pointer h-40 lg:h-44 border-2 transition-all ${activeImg === i ? 'border-primary' : 'border-transparent'}`}>
                  <img src={img} alt="" className="w-full h-full object-cover hover:scale-105 transition-transform" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Hotel Info */}
            <div>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h1 className="text-3xl font-bold text-white mb-2">{hotel.name}</h1>
                  <p className="flex items-center gap-1 text-slate-400 text-sm"><HiOutlineLocationMarker className="text-primary" /> {hotel.location?.city}, {hotel.location?.country}</p>
                </div>
                <button onClick={toggleFav} className="p-2 rounded-lg glass hover:border-primary/30 transition-all">
                  {isFav ? <HiHeart className="text-2xl text-red-500" /> : <HiOutlineHeart className="text-2xl text-slate-400" />}
                </button>
              </div>
              <div className="flex items-center gap-1 px-3 py-1 rounded-lg bg-yellow-500/10 text-yellow-400 text-sm w-fit mb-4">
                <HiOutlineStar /> {hotel.rating?.toFixed(1)} <span className="text-slate-500">({hotel.totalReviews} reviews)</span>
              </div>
              <p className="text-slate-300 leading-relaxed">{hotel.description}</p>
            </div>

            {/* Amenities */}
            <div>
              <h2 className="text-xl font-semibold text-white mb-4">Amenities</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {hotel.amenities?.map((a, i) => (
                  <div key={i} className="flex items-center gap-2 px-4 py-3 rounded-lg glass-light text-sm text-slate-300">
                    <span className="text-primary">✓</span> {a}
                  </div>
                ))}
              </div>
            </div>

            {/* Rooms */}
            <div>
              <h2 className="text-xl font-semibold text-white mb-4">Available Rooms</h2>
              <div className="space-y-4">
                {rooms.length === 0 ? <p className="text-slate-400">No rooms available.</p> : rooms.map(room => (
                  <div key={room._id} className="glass rounded-xl p-5 flex flex-col md:flex-row gap-5 hover:border-primary/20 transition-all">
                    {room.images?.[0] && <div className="w-full md:w-48 h-32 rounded-lg overflow-hidden shrink-0"><img src={room.images[0]} alt={room.title} className="w-full h-full object-cover" /></div>}
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div><h3 className="text-lg font-semibold text-white">{room.title}</h3><span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary-light capitalize">{room.type}</span></div>
                        <div className="text-right"><div className="text-2xl font-bold text-primary">₹{room.price?.toLocaleString()}</div><span className="text-xs text-slate-500">per night</span></div>
                      </div>
                      <p className="text-sm text-slate-400 mt-2 line-clamp-2">{room.description}</p>
                      <div className="flex items-center justify-between mt-3">
                        <span className="flex items-center gap-1 text-sm text-slate-400"><HiOutlineUsers /> {room.capacity} guests</span>
                        <Link to={user ? `/book/${room._id}` : '/login'} className="px-5 py-2 rounded-lg gradient-primary text-white text-sm font-medium hover:opacity-90 transition-opacity">Book Now</Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Reviews */}
            <div>
              <h2 className="text-xl font-semibold text-white mb-4">Reviews ({reviews.length})</h2>
              {user?.role === 'guest' && (
                <form onSubmit={submitReview} className="glass rounded-xl p-5 mb-6">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-sm text-slate-400">Rating:</span>
                    {[1,2,3,4,5].map(s => <button key={s} type="button" onClick={() => setReviewForm({...reviewForm, rating: s})} className={`text-xl ${s <= reviewForm.rating ? 'text-yellow-400' : 'text-slate-600'}`}>★</button>)}
                  </div>
                  <textarea value={reviewForm.comment} onChange={(e) => setReviewForm({...reviewForm, comment: e.target.value})} required rows={3} placeholder="Share your experience..."
                    className="w-full px-4 py-2.5 bg-dark-lighter rounded-lg border border-slate-600 text-white text-sm focus:border-primary focus:outline-none resize-none mb-3" />
                  <button type="submit" className="px-6 py-2 rounded-lg gradient-primary text-white text-sm font-medium">Submit Review</button>
                </form>
              )}
              {reviews.map(r => (
                <div key={r._id} className="glass-light rounded-xl p-5 mb-3">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center text-white text-sm font-semibold">{r.user?.name?.charAt(0) || '?'}</div>
                    <div><p className="text-sm font-medium text-white">{r.user?.name}</p><div className="flex gap-0.5">{Array.from({length:5}).map((_,i) => <span key={i} className={`text-xs ${i < r.rating ? 'text-yellow-400' : 'text-slate-600'}`}>★</span>)}</div></div>
                  </div>
                  <p className="text-sm text-slate-300">{r.comment}</p>
                </div>
              ))}
              {reviews.length === 0 && <p className="text-slate-400 text-sm">No reviews yet.</p>}
            </div>
          </div>

          {/* Sidebar */}
          <div>
            <div className="glass rounded-xl p-6 sticky top-24 space-y-3">
              <h3 className="text-lg font-semibold text-white mb-2">Hotel Info</h3>
              {[['Price Range', `₹${hotel.priceRange?.min?.toLocaleString()} - ₹${hotel.priceRange?.max?.toLocaleString()}`], ['Rating', hotel.rating?.toFixed(1)], ['Reviews', hotel.totalReviews], ['Available Rooms', rooms.length]].map(([k,v]) => (
                <div key={k} className="flex justify-between text-sm"><span className="text-slate-400">{k}</span><span className="text-white">{v}</span></div>
              ))}
              {hotel.host && (
                <div className="pt-4 mt-4 border-t border-slate-700">
                  <p className="text-xs text-slate-500 mb-2">Hosted by</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-white text-sm">{hotel.host.name?.charAt(0)}</div>
                    <div><p className="text-sm text-white">{hotel.host.name}</p><p className="text-xs text-slate-400">{hotel.host.email}</p></div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HotelDetails;
