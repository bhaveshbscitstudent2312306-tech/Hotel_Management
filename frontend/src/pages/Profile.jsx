import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";
import { toast } from "react-toastify";
import {
  HiOutlineUser,
  HiOutlineMail,
  HiOutlinePhone,
  HiOutlineLockClosed,
} from "react-icons/hi";

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
  });
  const [passForm, setPassForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [saving, setSaving] = useState(false);
  const [changingPass, setChangingPass] = useState(false);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await API.put("/auth/profile", form);
      updateUser(data.user);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Error");
    }
    setSaving(false);
  };

  const handlePassword = async (e) => {
    e.preventDefault();
    if (passForm.newPassword !== passForm.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setChangingPass(true);
    try {
      await API.put("/auth/password", passForm);
      toast.success("Password changed");
      setPassForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      toast.error(err.response?.data?.message || "Error");
    }
    setChangingPass(false);
  };

  return (
    <div className="min-h-screen bg-dark pt-20">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-white mb-6">My Profile</h1>
        {/* Avatar */}
        <div className="glass rounded-xl p-6 mb-6 flex items-center gap-4">
          <div className="w-16 h-16 rounded-full gradient-primary flex items-center justify-center text-white text-2xl font-bold">
            {user?.name?.charAt(0)}
          </div>
          <div>
            <p className="text-lg font-semibold text-white">{user?.name}</p>
            <p className="text-sm text-slate-400">{user?.email}</p>
            <span className="text-xs px-2 py-0.5 rounded-full gradient-primary text-white capitalize">
              {user?.role}
            </span>
          </div>
        </div>
        {/* Edit Profile */}
        <form
          onSubmit={handleUpdate}
          className="glass rounded-xl p-6 mb-6 space-y-4"
        >
          <h2 className="text-lg font-semibold text-white">Edit Profile</h2>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">
              Name <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <HiOutlineUser className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 bg-dark-lighter rounded-lg border border-slate-600 text-white focus:border-primary focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">
              Phone <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <HiOutlinePhone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 bg-dark-lighter rounded-lg border border-slate-600 text-white focus:border-primary focus:outline-none"
                placeholder="+91 98765 43210"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-lg gradient-primary text-white font-medium hover:opacity-90 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
        {/* Change Password */}
        <form
          onSubmit={handlePassword}
          className="glass rounded-xl p-6 space-y-4"
        >
          <h2 className="text-lg font-semibold text-white">Change Password</h2>
          {["currentPassword", "newPassword", "confirmPassword"].map(
            (field) => (
              <div key={field}>
                <label className="text-xs text-slate-400 mb-1 block capitalize">
                  {field.replace(/([A-Z])/g, " $1")}{" "}
                  <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <HiOutlineLockClosed className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    value={passForm[field]}
                    onChange={(e) =>
                      setPassForm({ ...passForm, [field]: e.target.value })
                    }
                    required
                    minLength={6}
                    className="w-full pl-10 pr-4 py-2.5 bg-dark-lighter rounded-lg border border-slate-600 text-white focus:border-primary focus:outline-none"
                  />
                </div>
              </div>
            ),
          )}
          <button
            type="submit"
            disabled={changingPass}
            className="px-6 py-2.5 rounded-lg gradient-primary text-white font-medium hover:opacity-90 disabled:opacity-60"
          >
            {changingPass ? "Changing..." : "Change Password"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
