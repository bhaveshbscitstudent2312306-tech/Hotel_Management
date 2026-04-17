import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";
import {
  HiOutlineMail,
  HiOutlineLockClosed,
  HiOutlineUser,
} from "react-icons/hi";
import { MdHotel } from "react-icons/md";

const Register = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "guest",
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (/[0-9]/.test(form.name)) {
      toast.error("Name cannot contain numbers");
      return;
    }
    if (form.email !== form.email.toLowerCase()) {
      toast.error("Email must be in lowercase");
      return;
    }
    setLoading(true);
    try {
      const user = await register(
        form.name,
        form.email,
        form.password,
        form.role,
      );
      toast.success(`Welcome, ${user.name}!`);
      if (user.role === "host") {
        toast.info("Your host account is pending approval");
        navigate("/");
      } else {
        navigate("/");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center gradient-hero p-4 pt-20">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <MdHotel className="text-5xl text-primary mx-auto mb-3" />
          <h1 className="text-3xl font-bold text-white">Create Account</h1>
          <p className="text-slate-400 mt-2">Join StayEase today</p>
        </div>

        <form
          onSubmit={handleSubmit}
          autoComplete="off"
          className="glass rounded-2xl p-8 space-y-4"
        >
          <div>
            <label className="block text-sm text-slate-300 mb-1.5">
              Name *
            </label>
            <div className="relative">
              <HiOutlineUser className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                className="w-full pl-10 pr-4 py-2.5 bg-dark-lighter rounded-lg border border-slate-600 text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/30 transition-all"
                placeholder="Your name"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1.5">
              Email *
            </label>
            <div className="relative">
              <HiOutlineMail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                name="email"
                autoComplete="off"
                value={form.email}
                onChange={handleChange}
                required
                className="w-full pl-10 pr-4 py-2.5 bg-dark-lighter rounded-lg border border-slate-600 text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/30 transition-all"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1.5">
              Password *
            </label>
            <div className="relative">
              <HiOutlineLockClosed className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                name="password"
                autoComplete="new-password"
                value={form.password}
                onChange={handleChange}
                required
                minLength={6}
                className="w-full pl-10 pr-4 py-2.5 bg-dark-lighter rounded-lg border border-slate-600 text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/30 transition-all"
                placeholder="Min 6 characters"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1.5">
              Confirm Password *
            </label>
            <div className="relative">
              <HiOutlineLockClosed className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                name="confirmPassword"
                autoComplete="new-password"
                value={form.confirmPassword}
                onChange={handleChange}
                required
                className="w-full pl-10 pr-4 py-2.5 bg-dark-lighter rounded-lg border border-slate-600 text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/30 transition-all"
                placeholder="Repeat password"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1.5">
              Register as *
            </label>
            <div className="grid grid-cols-3 gap-3">
              {["guest", "host", "admin"].map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setForm({ ...form, role })}
                  className={`py-2.5 rounded-lg border text-sm font-medium transition-all ${form.role === role ? "gradient-primary border-transparent text-white" : "border-slate-600 text-slate-400 hover:border-primary"}`}
                >
                  {role === "guest"
                    ? "🧳 Guest"
                    : role === "host"
                      ? "🏨 Host"
                      : "🛡️ Admin"}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg gradient-primary text-white font-semibold hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              "Create Account"
            )}
          </button>

          <div className="text-center text-sm text-slate-400">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-primary hover:text-primary-light transition-colors"
            >
              Sign In
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
