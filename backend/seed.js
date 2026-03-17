const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./models/User');
const Hotel = require('./models/Hotel');
const Room = require('./models/Room');

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Hotel.deleteMany({});
    await Room.deleteMany({});

    // Create Admin
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@hotel.com',
      password: 'admin123',
      role: 'admin',
      isApproved: true
    });

    // Create Host
    const host = await User.create({
      name: 'John Host',
      email: 'host@hotel.com',
      password: 'host123',
      role: 'host',
      isApproved: true
    });

    // Create Guest
    const guest = await User.create({
      name: 'Jane Guest',
      email: 'guest@hotel.com',
      password: 'guest123',
      role: 'guest',
      isApproved: true
    });

    console.log('Users seeded');

    // Create Hotels
    const hotels = await Hotel.insertMany([
      {
        host: host._id,
        name: 'The Grand Palace',
        description: 'A luxurious 5-star hotel in the heart of Mumbai with stunning views of the Arabian Sea. Experience world-class hospitality with our premium amenities and exceptional service.',
        location: { address: '123 Marine Drive', city: 'Mumbai', state: 'Maharashtra', country: 'India' },
        images: ['https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800', 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800'],
        amenities: ['WiFi', 'Pool', 'Spa', 'Restaurant', 'Gym', 'Parking', 'Room Service', 'Bar'],
        rating: 4.8,
        totalReviews: 124,
        priceRange: { min: 5000, max: 25000 }
      },
      {
        host: host._id,
        name: 'Mountain View Resort',
        description: 'Nestled in the Himalayan foothills, this resort offers breathtaking mountain views and a peaceful retreat from city life. Perfect for families and adventure seekers.',
        location: { address: '45 Hill Road', city: 'Shimla', state: 'Himachal Pradesh', country: 'India' },
        images: ['https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800', 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800'],
        amenities: ['WiFi', 'Restaurant', 'Parking', 'Garden', 'Fireplace', 'Trekking'],
        rating: 4.5,
        totalReviews: 89,
        priceRange: { min: 3000, max: 15000 }
      },
      {
        host: host._id,
        name: 'Beachside Inn',
        description: 'Wake up to the sound of waves at our charming beachside inn. Just steps from the golden sands of Goa, we offer relaxation and fun in the sun.',
        location: { address: '78 Beach Road', city: 'Goa', state: 'Goa', country: 'India' },
        images: ['https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800', 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800'],
        amenities: ['WiFi', 'Pool', 'Beach Access', 'Restaurant', 'Bar', 'Water Sports'],
        rating: 4.3,
        totalReviews: 67,
        priceRange: { min: 2000, max: 12000 }
      },
      {
        host: host._id,
        name: 'Heritage Haveli',
        description: 'Experience royal Rajasthani hospitality in this beautifully restored heritage haveli. Every room tells a story of India\'s rich cultural heritage.',
        location: { address: '12 Palace Road', city: 'Jaipur', state: 'Rajasthan', country: 'India' },
        images: ['https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800', 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800'],
        amenities: ['WiFi', 'Restaurant', 'Heritage Tours', 'Parking', 'Cultural Shows', 'Spa'],
        rating: 4.7,
        totalReviews: 156,
        priceRange: { min: 4000, max: 20000 }
      },
      {
        host: host._id,
        name: 'Lakeside Retreat',
        description: 'A serene retreat by the Dal Lake offering houseboat-style luxury accommodation with traditional Kashmiri hospitality and cuisine.',
        location: { address: '34 Lake Boulevard', city: 'Srinagar', state: 'Jammu & Kashmir', country: 'India' },
        images: ['https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=800', 'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=800'],
        amenities: ['WiFi', 'Lake View', 'Restaurant', 'Shikara Rides', 'Garden', 'Room Service'],
        rating: 4.6,
        totalReviews: 93,
        priceRange: { min: 3500, max: 18000 }
      },
      {
        host: host._id,
        name: 'Urban Luxe Hotel',
        description: 'Modern luxury in the tech capital of India. Located in the heart of Bangalore\'s business district with easy access to all major attractions.',
        location: { address: '56 MG Road', city: 'Bangalore', state: 'Karnataka', country: 'India' },
        images: ['https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800', 'https://images.unsplash.com/photo-1596436889106-be35e843f974?w=800'],
        amenities: ['WiFi', 'Pool', 'Gym', 'Restaurant', 'Business Center', 'Spa', 'Parking'],
        rating: 4.4,
        totalReviews: 78,
        priceRange: { min: 4500, max: 22000 }
      }
    ]);

    console.log('Hotels seeded');

    // Create rooms for each hotel
    const roomTypes = [
      { type: 'single', title: 'Standard Single Room', priceMult: 1, capacity: 1 },
      { type: 'double', title: 'Deluxe Double Room', priceMult: 1.5, capacity: 2 },
      { type: 'suite', title: 'Premium Suite', priceMult: 2.5, capacity: 3 },
      { type: 'deluxe', title: 'Royal Deluxe Room', priceMult: 3, capacity: 2 },
      { type: 'presidential', title: 'Presidential Suite', priceMult: 5, capacity: 4 }
    ];

    for (const hotel of hotels) {
      const basePrice = hotel.priceRange.min;
      for (const rt of roomTypes) {
        await Room.create({
          hotel: hotel._id,
          title: rt.title,
          type: rt.type,
          description: `Enjoy our ${rt.title.toLowerCase()} at ${hotel.name}. Features premium bedding, ensuite bathroom, and all modern amenities.`,
          price: Math.round(basePrice * rt.priceMult),
          capacity: rt.capacity,
          amenities: ['AC', 'TV', 'Mini Bar', 'Safe', 'Toiletries'],
          images: hotel.images,
          isAvailable: true,
          roomNumber: `${Math.floor(Math.random() * 9) + 1}${String(Math.floor(Math.random() * 99) + 1).padStart(2, '0')}`
        });
      }
    }

    console.log('Rooms seeded');
    console.log('\n--- Seed Credentials ---');
    console.log('Admin: admin@hotel.com / admin123');
    console.log('Host:  host@hotel.com / host123');
    console.log('Guest: guest@hotel.com / guest123');
    console.log('------------------------\n');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDB();
