import { MdHotel } from "react-icons/md";
import { Link } from "react-router-dom";
import {
  HiOutlineMail,
  HiOutlinePhone,
  HiOutlineLocationMarker,
} from "react-icons/hi";

const Footer = () => {
  return (
    <footer className="bg-dark-light border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <MdHotel className="text-2xl text-primary" />
              <span className="text-xl font-bold bg-gradient-to-r from-primary to-primary-light bg-clip-text text-transparent">
                StayEase
              </span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed max-w-md">
              Discover extraordinary stays at the most exquisite hotels
              worldwide. Your perfect getaway starts here with premium
              accommodations and unparalleled hospitality.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <div className="space-y-2">
              <Link
                to="/"
                className="block text-sm text-slate-400 hover:text-primary transition-colors"
              >
                Home
              </Link>
              <Link
                to="/hotels"
                className="block text-sm text-slate-400 hover:text-primary transition-colors"
              >
                Browse Hotels
              </Link>
              <Link
                to="/register"
                className="block text-sm text-slate-400 hover:text-primary transition-colors"
              >
                Become a Host
              </Link>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4">Contact</h4>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <HiOutlineMail className="text-primary" /> support@stayease.com
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <HiOutlinePhone className="text-primary" /> +91 9117829806
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <HiOutlineLocationMarker className="text-primary" /> Patna,
                India
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800 text-center">
          <p className="text-slate-500 text-sm">
            © {new Date().getFullYear()} StayEase. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
