const mongoose = require('mongoose');
const cities = require('./cities');
const { places, descriptors } = require('./seedHelpers');
const Campground = require('../models/campground');
const User = require('../models/user');

const dbUrl = process.env.DB_URL || 'mongodb://localhost:27017/yelp-camp';

mongoose.connect(dbUrl)
    .then(() => console.log('Database connected for seeding'))
    .catch(err => console.error('Database connection error:', err));

const db = mongoose.connection;

const sample = array => array[Math.floor(Math.random() * array.length)];

const seedDB = async () => {
    await Campground.deleteMany({});
    
    // Lista seed korisnika
    const seedUsers = [
        { username: 'SKEM', email: 'skem@yelpcamp.com' },
        { username: 'TravellerMike', email: 'mike@yelpcamp.com' },
        { username: 'NatureLover', email: 'nature@yelpcamp.com' },
        { username: 'CampingQueen', email: 'queen@yelpcamp.com' },
        { username: 'AdventureSeeker', email: 'adventure@yelpcamp.com' }
    ];
    
    // Napravi ili pronađi sve seed korisnike
    const userIds = [];
    
    for (let userData of seedUsers) {
        let user = await User.findOne({ email: userData.email });
        
        if (!user) {
            console.log(`Creating user: ${userData.username}`);
            user = new User({
                email: userData.email,
                username: userData.username
            });
            try {
                await User.register(user, 'password123');
            } catch (err) {
                console.log(`User ${userData.username} already exists, finding...`);
                user = await User.findOne({ username: userData.username });
            }
        }
        userIds.push(user._id);
    }
    
    console.log(`Created/found ${userIds.length} users`);
    console.log('Seeding campgrounds...');
    
    for (let i = 0; i < 50; i++) {
        const random1000 = Math.floor(Math.random() * 1000);
        const price = Math.floor(Math.random() * 20) + 10;
        
        // Random korisnik za svaki campground
        const randomAuthor = sample(userIds);
        
        const camp = new Campground({
<<<<<<< HEAD
            author: 'SKEM',
=======
            author: randomAuthor, // ← Random autor!
>>>>>>> 535d2f87be31a85bfbddbf5b4c0ea22f3ea3e8c3
            location: `${cities[random1000].city}, ${cities[random1000].state}`,
            geometry: {
                type: "Point",
                coordinates: [
                    cities[random1000].longitude,
                    cities[random1000].latitude,
                ]
            },
            title: `${sample(descriptors)} ${sample(places)}`,
            description: 'Lorem ipsum dolor sit amet consectetur, adipisicing elit. Veniam ipsam quo repellat commodi corrupti voluptatem adipisci dolore quod. Dolor tempore illo beatae quibusdam ut, pariatur enim velit eos ad repellat.',
            price,
            images: [
                {
                    url: 'https://res.cloudinary.com/du7k07lio/image/upload/v1768656266/YelpCamp/uokbtcm9nbvltglwvjne.jpg',
                    filename: 'YelpCamp/uokbtcm9nbvltglwvjne',
                },
                {
                    url: 'https://res.cloudinary.com/du7k07lio/image/upload/v1768656267/YelpCamp/bx51xn6suohb7ilimx4l.jpg',
                    filename: 'YelpCamp/bx51xn6suohb7ilimx4l',
                }
            ]
        });
        await camp.save();
    }
};

seedDB().then(() => {
    console.log('Seeding finished!');
    mongoose.connection.close();
});
<<<<<<< HEAD

=======
>>>>>>> 535d2f87be31a85bfbddbf5b4c0ea22f3ea3e8c3
