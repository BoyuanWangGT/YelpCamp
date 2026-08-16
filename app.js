if (process.env.NODE_ENV !== "production") {
    require('dotenv').config()
}

// require('dotenv').config();

const sanitizeV5 = require('./utils/mongoSanitizeV5.js');

// set up express
const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const ejsMate = require('ejs-mate');
const session = require('express-session')
const { MongoStore } = require('connect-mongo');

const ExpressError = require('./utils/ExpressError');
const methodOverride = require("method-override")
const flash = require('connect-flash')
const passport = require('passport')
const LocalStrategy = require('passport-local')
const User = require('./models/user')

const app = express();
app.set('query parser', 'extended');

const userRoutes = require('./routes/users')
const campgroundRoutes = require('./routes/campgrounds')
const reviewRoutes = require('./routes/reviews')

const dbUrl = process.env.DB_URL || "mongodb://127.0.0.1/yelp-camp";
mongoose.connect(dbUrl)

const store = MongoStore.create({
    mongoUrl: dbUrl,
    touchAfter: 24 * 60 * 60,
    crypto: {
        secret: 'thisshouldbeabettersecret!'
    }
});

const db = mongoose.connection;
db.on("error", console.error.bind(console, "connection error:"));
db.once("open", () => {
    console.log("Database connected");
});

app.engine("ejs", ejsMate); // set up ejs-mate
app.set("view engine", "ejs"); // set up view engine
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, 'public')))
app.use(sanitizeV5({ replaceWith: '_' }));

const sessionConfig = {
    store,
    name: 'session',
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
        httpOnly: true,
        // secure: true,
        expires: Date.now() + 1000 * 60 * 60 * 24 * 7,
        maxAge: 1000 * 60 * 60 * 24 * 7
    }
}
app.use(session(sessionConfig))
app.use(flash())

app.use(passport.initialize())
app.use(passport.session())
passport.use(new LocalStrategy(User.authenticate()))

passport.serializeUser(User.serializeUser())
passport.deserializeUser(User.deserializeUser())

app.use((req, res, next) => {
    res.locals.currentUser = req.user;
    res.locals.success = req.flash('success');
    res.locals.error = req.flash('error');
    next()
})

app.use('/',userRoutes)
app.use('/campgrounds', campgroundRoutes)
app.use('/campgrounds/:id/reviews', reviewRoutes)

// render home view
// for initial testing/set-up, use res.send('Hello YelpCamp')
app.get("/", (req, res) => {
    res.render("home");
});

// 404 for request url that we don't recognize
// this will only run if nothing else matched first
app.all(/(.*)/, (req, res, next) => {
    next(new ExpressError('Page not found', 404));
})

app.use((err, req, res, next) => {
    const { statusCode = 500 } = err;
    if (!err.message) err.message = 'Oh no, something went wrong'
    if (process.env.NODE_ENV === 'production' && statusCode >= 500) {
        err.message = 'Oh no, something went wrong'
    }
    res.status(statusCode).render('error', { err });
});

// set up listening portal at 3000
const port = process.env.PORT || 3000 ;  // PORT will be handled by Vercel
app.listen(port, () => {
    console.log(`Serving on port ${port}`);
});

