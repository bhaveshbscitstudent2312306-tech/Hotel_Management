cdimport { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { HiOutlineMail, HiOutlineLockClosed } from 'react-icons/hi';
import { MdHotel } from 'react-icons/md';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.name}!`);
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'host') navigate('/host');
      else navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center gradient-hero p-4 pt-20">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <MdHotel className="text-5xl text-primary mx-auto mb-3" />
          <h1 className="text-3xl font-bold text-white">Welcome Back</h1>
          <p className="text-slate-400 mt-2">Sign in to your StayEase account</p>
        </div>

        <form onSubmit={handleSubmit} className="glass rounded-2xl p-8 space-y-5">
          <div>
            <label className="block text-sm text-slate-300 mb-1.5">Email</label>
            <div className="relative">
              <HiOutlineMail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                className="w-full pl-10 pr-4 py-2.5 bg-dark-lighter rounded-lg border border-slate-600 text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/30 transition-all" placeholder="you@example.com" />
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1.5">Password</label>
            <div className="relative">
              <HiOutlineLockClosed className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
                className="w-full pl-10 pr-4 py-2.5 bg-dark-lighter rounded-lg border border-slate-600 text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/30 transition-all" placeholder="••••••••" />
            </div>
          </div>

          <button type="submit" disabled={loading}
            className="w-full py-3 rounded-lg gradient-primary text-white font-semibold hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center justify-center gap-2">
            {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : 'Sign In'}
          </button>

          <div className="text-center text-sm text-slate-400">
            Don't have an account? <Link to="/register" className="text-primary hover:text-primary-light transition-colors">Register</Link>
          </div>

          <div className="border-t border-slate-700 pt-4">
            <p className="text-xs text-slate-500 text-center mb-3">Demo Credentials</p>
            <div className="grid grid-cols-3 gap-2">
              {[{ label: 'Admin', email: 'admin@hotel.com', pass: 'admin123' }, { label: 'Host', email: 'host@hotel.com', pass: 'host123' }, { label: 'Guest', email: 'guest@hotel.com', pass: 'guest123' }].map(cred => (
                <button key={cred.label} type="button" onClick={() => { setEmail(cred.email); setPassword(cred.pass); }}
                  className="text-xs px-2 py-1.5 rounded-md bg-dark-lighter border border-slate-700 text-slate-400 hover:border-primary hover:text-primary transition-all">
                  {cred.label}
                </button>
              ))}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
