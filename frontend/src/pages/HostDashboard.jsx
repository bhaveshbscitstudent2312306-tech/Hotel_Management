import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";
import { toast } from "react-toastify";
import {
  HiOutlinePlus,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineLocationMarker,
  HiOutlineStar,
} from "react-icons/hi";
import {
  MdHotel,
  MdMeetingRoom,
  MdBookOnline,
  MdAttachMoney,
} from "react-icons/md";

const HostDashboard = () => {
  const [hotels, setHotels] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("overview");
  const [editHotel, setEditHotel] = useState(null);
  const [hotelForm, setHotelForm] = useState({
    name: "",
    description: "",
    address: "",
    city: "",
    state: "",
    country: "India",
    amenities: "",
    images: [],
  });
  const [selectedImages, setSelectedImages] = useState([]);
  const [roomForm, setRoomForm] = useState({
    hotel: "",
    title: "",
    type: "double",
    price: "",
    capacity: 2,
    description: "",
    amenities: "",
  });
  const [showHotelForm, setShowHotelForm] = useState(false);
  const [showRoomForm, setShowRoomForm] = useState(false);
  const [bookingSearch, setBookingSearch] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [h, b] = await Promise.all([
        API.get("/hotels/host/my"),
        API.get("/bookings/host"),
      ]);
      setHotels(h.data.hotels || []);
      setBookings(b.data.bookings || []);
    } catch {}
    setLoading(false);
  };

  const totalRooms = hotels.reduce((acc, h) => acc + (h.rooms?.length || 0), 0);
  const totalEarnings = bookings
    .filter((b) => b.status === "confirmed" || b.status === "completed")
    .reduce((acc, b) => acc + b.totalPrice, 0);

  const filteredBookings = bookings.filter((b) => {
    const query = bookingSearch.toLowerCase();
    return (
      b.guest?.name?.toLowerCase().includes(query) ||
      b.guest?.email?.toLowerCase().includes(query) ||
      b.hotel?.name?.toLowerCase().includes(query) ||
      b.room?.title?.toLowerCase().includes(query) ||
      b.room?.type?.toLowerCase().includes(query) ||
      b.status?.toLowerCase().includes(query)
    );
  });

  const handleHotelSubmit = async (e) => {
    e.preventDefault();

    const requiredFields = [
      { key: "name", label: "Hotel Name" },
      { key: "description", label: "Description" },
      { key: "address", label: "Address" },
      { key: "city", label: "City" },
      { key: "state", label: "State" },
      { key: "country", label: "Country" },
      { key: "amenities", label: "Amenities" },
    ];

    for (const field of requiredFields) {
      if (!hotelForm[field.key] || !hotelForm[field.key].toString().trim()) {
        toast.error(`${field.label} is required`);
        return;
      }
    }

    if (!editHotel && selectedImages.length === 0) {
      toast.error("Please upload at least one hotel image");
      return;
    }

    if (selectedImages.length > 5) {
      toast.error("Maximum 5 images allowed");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("name", hotelForm.name.trim());
      formData.append("description", hotelForm.description.trim());
      formData.append("location[address]", hotelForm.address.trim());
      formData.append("location[city]", hotelForm.city.trim());
      formData.append("location[state]", hotelForm.state.trim());
      formData.append("location[country]", hotelForm.country.trim());
      if (hotelForm.amenities) {
        hotelForm.amenities
          .split(",")
          .map((a) => a.trim())
          .filter(Boolean)
          .forEach((amenity) => {
            formData.append("amenities[]", amenity);
          });
      }

      selectedImages.forEach((image) => {
        formData.append("images", image);
      });

      const config = {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      };

      if (editHotel) {
        await API.put(`/hotels/${editHotel}`, formData, config);
        toast.success("Hotel updated");
      } else {
        await API.post("/hotels", formData, config);
        toast.success("Hotel created");
      }
      setShowHotelForm(false);
      setEditHotel(null);
      setHotelForm({
        name: "",
        description: "",
        address: "",
        city: "",
        state: "",
        country: "India",
        amenities: "",
        images: [],
      });
      setSelectedImages([]);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Error");
    }
  };

  const handleRoomSubmit = async (e) => {
    e.preventDefault();
    const title =
      roomForm.title?.trim() ||
      `${roomForm.type.charAt(0).toUpperCase() + roomForm.type.slice(1)} Room`;
    try {
      await API.post("/rooms", {
        ...roomForm,
        title,
        price: Number(roomForm.price),
        capacity: Number(roomForm.capacity),
        amenities: roomForm.amenities
          .split(",")
          .map((a) => a.trim())
          .filter(Boolean),
      });
      toast.success("Room added");
      setShowRoomForm(false);
      setRoomForm({
        hotel: "",
        title: "",
        type: "double",
        price: "",
        capacity: 2,
        description: "",
        amenities: "",
      });
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Error");
    }
  };

  const deleteHotel = async (id) => {
    if (!window.confirm("Delete this hotel and all its rooms?")) return;
    try {
      await API.delete(`/hotels/${id}`);
      toast.success("Hotel deleted");
      loadData();
    } catch (err) {
      toast.error("Error");
    }
  };

  const updateBookingStatus = async (id, status) => {
    try {
      await API.put(`/bookings/${id}/status`, { status });
      toast.success(`Booking ${status}`);
      loadData();
    } catch (err) {
      toast.error("Error");
    }
  };

  const editHotelClick = (h) => {
    setEditHotel(h._id);
    setHotelForm({
      name: h.name,
      description: h.description,
      address: h.location?.address || "",
      city: h.location?.city || "",
      state: h.location?.state || "",
      country: h.location?.country || "India",
      amenities: h.amenities?.join(", ") || "",
      images: h.images || [],
    });
    setSelectedImages([]);
    setShowHotelForm(true);
    setTab("hotels");
  };

  if (loading)
    return (
      <div className="min-h-screen bg-dark flex items-center justify-center pt-20">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );

  const tabs = ["overview", "hotels", "rooms", "bookings"];
  const statusColors = {
    pending: "text-yellow-400 bg-yellow-500/10",
    confirmed: "text-green-400 bg-green-500/10",
    cancelled: "text-red-400 bg-red-500/10",
    completed: "text-blue-400 bg-blue-500/10",
  };

  return (
    <div className="min-h-screen bg-dark pt-20">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-white">Host Dashboard</h1>
          <button
            onClick={() => {
              setShowHotelForm(true);
              setEditHotel(null);
              setHotelForm({
                name: "",
                description: "",
                address: "",
                city: "",
                state: "",
                country: "India",
                amenities: "",
                images: [],
              });
              setSelectedImages([]);
              setTab("hotels");
            }}
            className="px-4 py-2 rounded-lg gradient-primary text-white text-sm font-medium flex items-center gap-1"
          >
            <HiOutlinePlus /> Add Hotel
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-slate-800 pb-2">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-lg text-sm capitalize transition-all ${tab === t ? "gradient-primary text-white" : "text-slate-400 hover:text-white"}`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Overview */}
        {tab === "overview" && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              {
                icon: <MdHotel />,
                label: "Hotels",
                value: hotels.length,
                color: "from-indigo-500 to-purple-600",
              },
              {
                icon: <MdMeetingRoom />,
                label: "Total Rooms",
                value: totalRooms || hotels.length * 5,
                color: "from-emerald-500 to-teal-600",
              },
              {
                icon: <MdBookOnline />,
                label: "Bookings",
                value: bookings.length,
                color: "from-amber-500 to-orange-600",
              },
              {
                icon: <MdAttachMoney />,
                label: "Earnings",
                value: `₹${totalEarnings.toLocaleString()}`,
                color: "from-pink-500 to-rose-600",
              },
            ].map((s, i) => (
              <div key={i} className="glass rounded-xl p-6">
                <div
                  className={`w-12 h-12 rounded-xl bg-linear-to-r ${s.color} flex items-center justify-center text-white text-xl mb-3`}
                >
                  {s.icon}
                </div>
                <p className="text-sm text-slate-400">{s.label}</p>
                <p className="text-2xl font-bold text-white mt-1">{s.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Hotels Tab */}
        {tab === "hotels" && (
          <div>
            {showHotelForm && (
              <form
                onSubmit={handleHotelSubmit}
                className="glass rounded-xl p-6 mb-6 grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                <h3 className="md:col-span-2 text-lg font-semibold text-white">
                  {editHotel ? "Edit Hotel" : "Add New Hotel"}
                </h3>
                {[
                  ["name", "Hotel Name *"],
                  ["description", "Description *"],
                  ["address", "Address *"],
                  ["city", "City *"],
                  ["state", "State *"],
                  ["country", "Country *"],
                  ["amenities", "Amenities (comma separated) *"],
                ].map(([k, l]) => (
                  <div
                    key={k}
                    className={
                      k === "description" || k === "amenities"
                        ? "md:col-span-2"
                        : ""
                    }
                  >
                    <label className="text-xs text-slate-400 mb-1 block">
                      {l}
                    </label>
                    {k === "description" ? (
                      <textarea
                        value={hotelForm[k]}
                        onChange={(e) =>
                          setHotelForm({ ...hotelForm, [k]: e.target.value })
                        }
                        required
                        rows={3}
                        className="w-full px-4 py-2 bg-dark-lighter rounded-lg border border-slate-600 text-white text-sm focus:border-primary focus:outline-none resize-none"
                      />
                    ) : (
                      <input
                        type="text"
                        value={hotelForm[k]}
                        onChange={(e) =>
                          setHotelForm({ ...hotelForm, [k]: e.target.value })
                        }
                        required
                        className="w-full px-4 py-2 bg-dark-lighter rounded-lg border border-slate-600 text-white text-sm focus:border-primary focus:outline-none"
                      />
                    )}
                  </div>
                ))}
                <div className="md:col-span-2">
                  <label className="text-xs text-slate-400 mb-1 block">
                    Hotel Images (Max 5) *
                  </label>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => {
                      const files = Array.from(e.target.files);
                      if (files.length > 5) {
                        toast.error("Maximum 5 images allowed");
                        e.target.value = "";
                        return;
                      }
                      setSelectedImages(files);
                    }}
                    className="w-full px-4 py-2 bg-dark-lighter rounded-lg border border-slate-600 text-white text-sm focus:border-primary focus:outline-none file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary file:text-white hover:file:bg-primary/80"
                  />
                  {selectedImages.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {selectedImages.map((file, index) => (
                        <div key={index} className="relative">
                          <img
                            src={URL.createObjectURL(file)}
                            alt={`Preview ${index + 1}`}
                            className="w-16 h-16 object-cover rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const newImages = selectedImages.filter(
                                (_, i) => i !== index,
                              );
                              setSelectedImages(newImages);
                            }}
                            className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center hover:bg-red-600"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="md:col-span-2 flex gap-3">
                  <button
                    type="submit"
                    className="px-6 py-2 rounded-lg gradient-primary text-white text-sm font-medium"
                  >
                    {editHotel ? "Update" : "Create"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowHotelForm(false);
                      setEditHotel(null);
                      setHotelForm({
                        name: "",
                        description: "",
                        address: "",
                        city: "",
                        state: "",
                        country: "India",
                        amenities: "",
                        images: [],
                      });
                      setSelectedImages([]);
                    }}
                    className="px-6 py-2 rounded-lg border border-slate-600 text-slate-400 text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
            <div className="space-y-4">
              {hotels.map((h) => (
                <div
                  key={h._id}
                  className="glass rounded-xl p-5 flex flex-col md:flex-row gap-4 items-start"
                >
                  {h.images?.[0] && (
                    <img
                      src={h.images[0]}
                      alt=""
                      className="w-full md:w-36 h-24 rounded-lg object-cover shrink-0"
                    />
                  )}
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-white">
                      {h.name}
                    </h3>
                    <p className="text-sm text-slate-400 flex items-center gap-1">
                      <HiOutlineLocationMarker className="text-primary" />{" "}
                      {h.location?.city}, {h.location?.country}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <HiOutlineStar className="text-yellow-400 text-sm" />
                      <span className="text-sm text-slate-400">
                        {h.rating?.toFixed(1)}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => editHotelClick(h)}
                      className="p-2 rounded-lg border border-slate-600 text-slate-400 hover:text-primary hover:border-primary transition-all"
                    >
                      <HiOutlinePencil />
                    </button>
                    <button
                      onClick={() => deleteHotel(h._id)}
                      className="p-2 rounded-lg border border-slate-600 text-slate-400 hover:text-red-400 hover:border-red-400 transition-all"
                    >
                      <HiOutlineTrash />
                    </button>
                  </div>
                </div>
              ))}
              {hotels.length === 0 && (
                <p className="text-slate-400 text-center py-10">
                  No hotels yet. Create your first hotel!
                </p>
              )}
            </div>
          </div>
        )}

        {/* Rooms Tab */}
        {tab === "rooms" && (
          <div>
            <button
              onClick={() => setShowRoomForm(!showRoomForm)}
              className="mb-4 px-4 py-2 rounded-lg gradient-primary text-white text-sm font-medium flex items-center gap-1"
            >
              <HiOutlinePlus /> Add Room
            </button>
            {showRoomForm && (
              <form
                onSubmit={handleRoomSubmit}
                className="glass rounded-xl p-6 mb-6 grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">
                    Hotel *
                  </label>
                  <select
                    value={roomForm.hotel}
                    onChange={(e) =>
                      setRoomForm({ ...roomForm, hotel: e.target.value })
                    }
                    required
                    className="w-full px-4 py-2 bg-dark-lighter rounded-lg border border-slate-600 text-white text-sm focus:border-primary focus:outline-none"
                  >
                    <option value="">Select hotel</option>
                    {hotels.map((h) => (
                      <option key={h._id} value={h._id}>
                        {h.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">
                    Type *
                  </label>
                  <select
                    value={roomForm.type}
                    onChange={(e) =>
                      setRoomForm({ ...roomForm, type: e.target.value })
                    }
                    required
                    className="w-full px-4 py-2 bg-dark-lighter rounded-lg border border-slate-600 text-white text-sm focus:border-primary focus:outline-none"
                  >
                    {[
                      "single",
                      "double",
                      "suite",
                      "deluxe",
                      "presidential",
                    ].map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">
                    Price/Night (₹) *
                  </label>
                  <input
                    type="number"
                    value={roomForm.price}
                    onChange={(e) =>
                      setRoomForm({ ...roomForm, price: e.target.value })
                    }
                    required
                    className="w-full px-4 py-2 bg-dark-lighter rounded-lg border border-slate-600 text-white text-sm focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">
                    Capacity *
                  </label>
                  <input
                    type="number"
                    value={roomForm.capacity}
                    onChange={(e) =>
                      setRoomForm({ ...roomForm, capacity: e.target.value })
                    }
                    min={1}
                    required
                    className="w-full px-4 py-2 bg-dark-lighter rounded-lg border border-slate-600 text-white text-sm focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">
                    Amenities (comma separated) *
                  </label>
                  <input
                    type="text"
                    value={roomForm.amenities}
                    onChange={(e) =>
                      setRoomForm({ ...roomForm, amenities: e.target.value })
                    }
                    required
                    className="w-full px-4 py-2 bg-dark-lighter rounded-lg border border-slate-600 text-white text-sm focus:border-primary focus:outline-none"
                    placeholder="AC, TV, Mini Bar"
                  />
                </div>
                <div className="md:col-span-2 flex gap-3">
                  <button
                    type="submit"
                    className="px-6 py-2 rounded-lg gradient-primary text-white text-sm font-medium"
                  >
                    Add Room
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowRoomForm(false)}
                    className="px-6 py-2 rounded-lg border border-slate-600 text-slate-400 text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Bookings Tab */}
        {tab === "bookings" && (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white">Bookings</h2>
                <p className="text-slate-400 text-sm">
                  Search bookings by guest, hotel, room or status.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                  placeholder="Search bookings..."
                  className="w-full md:w-80 px-4 py-3 bg-slate-900 border border-slate-700 text-white rounded-xl focus:border-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setBookingSearch("")}
                  className="px-4 py-3 rounded-xl border border-slate-700 text-slate-400 hover:text-white hover:border-primary transition-colors"
                >
                  Clear
                </button>
              </div>
            </div>
            {filteredBookings.length === 0 ? (
              <p className="text-slate-400 text-center py-10">
                {bookingSearch
                  ? "No bookings match your search."
                  : "No bookings yet."}
              </p>
            ) : (
              filteredBookings.map((b) => (
                <div key={b._id} className="glass rounded-xl p-5">
                  <div className="flex flex-col md:flex-row justify-between gap-3">
                    <div>
                      <p className="text-white font-medium">
                        {b.guest?.name}{" "}
                        <span className="text-slate-500 text-sm">
                          ({b.guest?.email})
                        </span>
                      </p>
                      <p className="text-sm text-slate-400">
                        {b.hotel?.name} — {b.room?.title}
                      </p>
                      <p className="text-sm text-slate-500">
                        {new Date(b.checkIn).toLocaleDateString()} →{" "}
                        {new Date(b.checkOut).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-primary font-bold">
                        ₹{b.totalPrice?.toLocaleString()}
                      </span>
                      <span
                        className={`text-xs px-3 py-1 rounded-full capitalize ${statusColors[b.status]}`}
                      >
                        {b.status}
                      </span>
                      {b.status === "pending" && (
                        <div className="flex gap-2">
                          <button
                            onClick={() =>
                              updateBookingStatus(b._id, "confirmed")
                            }
                            className="px-3 py-1 rounded-lg bg-green-500/10 text-green-400 text-xs hover:bg-green-500/20"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() =>
                              updateBookingStatus(b._id, "cancelled")
                            }
                            className="px-3 py-1 rounded-lg bg-red-500/10 text-red-400 text-xs hover:bg-red-500/20"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default HostDashboard;
