// populate the database with sample data for testing
// so that I can test my app with realistic-looking entries


if (process.env.NODE_ENV !== "production") {
    require('dotenv').config()
}

//imports and setup
const mongoose = require('mongoose');
const Campground = require('../models/campground');
require('../models/user');
const cities = require('./cities');
const { places, descriptors, descriptions, images } = require('./seedHelpers');

const dbUrl = process.env.DB_URL || "mongodb://127.0.0.1/yelp-camp";
mongoose.connect(dbUrl).then(() => {
    console.log("MONGO Connection Open!!")
})
    .catch(err => {
        console.log("Oh no Mongo Connection Error")
        console.log(err)
    })

//optional event logging
const db = mongoose.connection;
db.on("error", console.error.bind(console, "connection error:"));
db.once("open", () => {
    console.log("Database connected")
})

// helper function: pick a random element from an array
// generate random campground titles
const sample = array => array[Math.floor(Math.random() * array.length)]

// pick n distinct random elements from an array
const sampleMany = (array, n) => [...array].sort(() => Math.random() - 0.5).slice(0, n)

const seedDB = async () => {
    await Campground.deleteMany({}); // clears all existing campground data
    for (let i = 0; i < 50; i++) { //create 300 new campground entries so nearby points cluster on the map
        const random1000 = Math.floor(Math.random() * 1000);
        const price = Math.floor(Math.random() * 20) + 10;
        const camp = new Campground({
            author: '6a82068f68b92708a01274ff',
            location: `${cities[random1000].city}, ${cities[random1000].state}`, // randome city state
            title: `${sample(descriptors)} ${sample(places)}`, // random combo of descriptor and place
            geometry: {
                type: "Point",
                coordinates: [
                    cities[random1000].longitude,
                    cities[random1000].latitude,
                ]
            },
            images: sampleMany(images, 2),
            description: sample(descriptions),
            price
        })
        await camp.save();
    }
}

// run the seeder and close the connection
seedDB().then(() => {
    mongoose.connection.close()
});