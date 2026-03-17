import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Hotels from './pages/Hotels';
import HotelDetails from './pages/HotelDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import BookingPage from './pages/BookingPage';
import BookingHistory from './pages/BookingHistory';
import Favorites from './pages/Favorites';
import Profile from './pages/Profile';
import HostDashboard from './pages/HostDashboard';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="flex flex-col min-h-screen">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/hotels" element={<Hotels />} />
              <Route path="/hotels/:id" element={<HotelDetails />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Guest Routes */}
              <Route path="/book/:roomId" element={<ProtectedRoute roles={['guest']}><BookingPage /></ProtectedRoute>} />
              <Route path="/bookings" element={<ProtectedRoute roles={['guest']}><BookingHistory /></ProtectedRoute>} />
              <Route path="/favorites" element={<ProtectedRoute roles={['guest']}><Favorites /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

              {/* Host Routes */}
              <Route path="/host" element={<ProtectedRoute roles={['host']}><HostDashboard /></ProtectedRoute>} />
              <Route path="/host/*" element={<ProtectedRoute roles={['host']}><HostDashboard /></ProtectedRoute>} />

              {/* Admin Routes */}
              <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
              <Route path="/admin/*" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
            </Routes>
          </main>
          <Footer />
        </div>
        <ToastContainer position="top-right" autoClose={3000} theme="dark" toastClassName="glass" />
      </Router>
    </AuthProvider>
  );
}

export default App;
