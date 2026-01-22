const mongoose = require('mongoose');
const cities = require('./cities');
const { places, descriptors } = require('./seedHelpers');
const Campground = require('../models/campground');

const dbUrl = process.env.DB_URL || 'mongodb://localhost:27017/yelp-camp';

mongoose.connect(dbUrl)
    .then(() => console.log('Database connected for seeding'))
    .catch(err => console.error('Database connection error:', err));

const db = mongoose.connection;

const sample = array => array[Math.floor(Math.random() * array.length)];

const seedDB = async () => {
    await Campground.deleteMany({});
    for (let i = 0; i < 50; i++) {
        const random1000 = Math.floor(Math.random() * 1000);
        const price = Math.floor(Math.random() * 20) + 10;
        const camp = new Campground({
            author: '696a392b47a23d5ba4dcf29f',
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
