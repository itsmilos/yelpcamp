if (process.env.NODE_ENV !== 'production') {
    require('dotenv').config();
}

const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const ejsMate = require('ejs-mate');
const session = require("express-session");
const flash = require('connect-flash');
const ExpressError = require('./utils/ExpressError');
const methodOverride = require('method-override');
const passport = require('passport');
const LocalStrategy = require('passport-local');
const User = require('./models/user');
const helmet = require('helmet');
const MongoStore = require('connect-mongo');

const catchAsync = require('./utils/catchAsync');
const Campground = require('./models/campground');

// Routes
const userRoutes = require('./routes/users');
const campgroundRoutes = require('./routes/campgrounds');
const reviewRoutes = require('./routes/reviews');

// ==== DEBUG ENVIRONMENT ====
console.log('====== ENVIRONMENT CHECK ======');
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('DB_URL exists:', !!process.env.DB_URL);
console.log('CLOUDINARY_CLOUD_NAME exists:', !!process.env.CLOUDINARY_CLOUD_NAME);
console.log('===============================');

// ==== MONGODB CONNECTION ====
const dbUrl = process.env.DB_URL || 'mongodb://localhost:27017/yelp-camp';
console.log('Attempting to connect to MongoDB at:', dbUrl);

mongoose.connect(dbUrl)
    .then(() => console.log('Database connected'))
    .catch(err => console.error('Database connection error:', err));

// ==== SESSION STORE ====
const store = MongoStore.default.create({
    mongoUrl: dbUrl,
    crypto: {
        secret: process.env.SECRET || 'thisshouldbeabettersecret'
    },
    touchAfter: 24 * 60 * 60 // 24h
});

store.on('error', e => console.log('SESSION STORE ERROR', e));

const sessionConfig = {
    store,
    name: 'session',
    secret: process.env.SECRET || 'thisshouldbeabettersecret',
    resave: false,
    saveUninitialized: true,
    cookie: {
        httpOnly: true,
        expires: Date.now() + 1000 * 60 * 60 * 24 * 7,
        maxAge: 1000 * 60 * 60 * 24 * 7
    }
};

// ==== EXPRESS APP SETUP ====
const app = express();

app.engine('ejs', ejsMate);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

const cors = require("cors");

app.use(cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
}));

app.options("*", cors());
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session(sessionConfig));
app.use(flash());
app.use(helmet());

// ==== CSP FOR CLOUDINARY & MAPTILER ====
const scriptSrcUrls = [
    "https://stackpath.bootstrapcdn.com/",
    "https://kit.fontawesome.com/",
    "https://cdnjs.cloudflare.com/",
    "https://cdn.jsdelivr.net",
    "https://cdn.maptiler.com/"
];
const styleSrcUrls = [
    "https://kit-free.fontawesome.com/",
    "https://stackpath.bootstrapcdn.com/",
    "https://fonts.googleapis.com/",
    "https://use.fontawesome.com/",
    "https://cdn.jsdelivr.net",
    "https://cdn.maptiler.com/"
];
const connectSrcUrls = ["https://api.maptiler.com/"];
const fontSrcUrls = [];

app.use(
    helmet.contentSecurityPolicy({
        directives: {
            defaultSrc: [],
            connectSrc: ["'self'", ...connectSrcUrls],
            scriptSrc: ["'self'", "'unsafe-inline'", ...scriptSrcUrls],
            styleSrc: ["'self'", "'unsafe-inline'", ...styleSrcUrls],
            workerSrc: ["'self'", "blob:"],
            objectSrc: [],
            imgSrc: [
                "'self'",
                "blob:",
                "data:",
                `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/`,
                "https://images.unsplash.com/"
            ],
            fontSrc: ["'self'", ...fontSrcUrls]
        }
    })
);

app.use((req, res, next) => {
    console.log("HIT:", req.method, req.url);
    next();
});

app.use(express.json());

// ==== PASSPORT AUTH ====
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// ==== FLASH & CURRENT USER MIDDLEWARE ====
app.use((req, res, next) => {
    res.locals.currentUser = req.user;
    res.locals.success = req.flash('success');
    res.locals.error = req.flash('error');
    next();
});

// ==== ROUTES ====
app.get('/', (req, res) => res.render('home'));
app.use('/', userRoutes);
app.use('/campgrounds', campgroundRoutes);
app.use('/campgrounds/:id/reviews', reviewRoutes);

function isLoggedIn(req, res, next) {
    if (!req.isAuthenticated()) {
        return res.status(401).json({ message: 'You must be logged in.' });
    }
    next();
}

async function isAuthor(req, res, next) {
    const camp = await Campground.findById(req.params.id);

    if (!camp) {
        return res.status(404).json({ message: 'Not found' });
    }

    if (!req.user) {
        return res.status(401).json({ message: 'Not logged in' });
    }

    if (!camp.author.equals(req.user._id)) {
        return res.status(403).json({ message: 'Forbidden' });
    }

    next();
}


// API rute - vrati JSON
// app.get('/api/me', (req, res) => {
//     if (!req.user) {
//         return res.json({ user: null });
//     }
//     res.json({ user: req.user });
// });

app.get('/api/campgrounds', catchAsync(async (req, res) => {
    const campgrounds = await Campground.find({});
    res.json(campgrounds);
}))

app.post('/api/campgrounds', isLoggedIn, async (req, res) => {
    try {
        console.log("REQ BODY:", req.body);

        const campground = new Campground({
            ...req.body,
            author: req.user._id
        });

        await campground.save();
        res.status(201).json(campground);

    } catch (err) {
        console.error("POST ERROR:", err);
        res.status(500).json({
            message: err.message,
            error: err
        });
    }
});
app.put('/api/campgrounds/:id', isLoggedIn, isAuthor, async (req, res) => {
    try {
        const { title, description, price, location } = req.body;

        const campground = await Campground.findByIdAndUpdate(
            req.params.id,
            { title, description, price, location },
            { new: true, runValidators: true }
        );
        res.json(campground);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.get('/api/campgrounds/:id', catchAsync(async (req, res) => {
    const campground = await Campground.findById(req.params.id).populate({
        path: 'reviews',
        populate: { path: 'author' }
    }).populate('author');
    res.json(campground);
}))

app.delete('/api/campgrounds/:id', isLoggedIn, isAuthor, async (req, res) => {
    try {
        await Campground.findByIdAndDelete(req.params.id);
        res.json({ message: 'Campground deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
})

// ==== 404 HANDLER ====
app.all('*', (req, res, next) => {
    next(new ExpressError('Page Not Found', 404));
});

// ==== ERROR HANDLER ====
app.use((err, req, res, next) => {
    const { statusCode = 500 } = err;
    if (!err.message) err.message = 'Oh no, something went wrong!';
    res.status(statusCode).render('error', { err });
});

// ==== START SERVER ====
const port = process.env.PORT || 4000;
app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
