const express = require('express')
const router = express.Router()
const catchAsync = require("../utils/catchAsync"); // go out of the routes dir
const Joi = require('joi')
const Campground = require("../models/campground"); // import model
const Review = require('../models/review')
const { isLoggedIn, isAuthor, validateCampground} = require('../middleware')

router.get("/", catchAsync(async (req, res) => {
    const campgrounds = await Campground.find({});
    res.render("campgrounds/index", { campgrounds }); //passes campgrounds data to the template
}));

router.get('/new', isLoggedIn, (req, res) => {
    res.render(`campgrounds/new`)
});

router.post("/", isLoggedIn, validateCampground, catchAsync(async (req, res, next) => {
    // if (!req.body.campground) throw new ExpressError('Invalid Campground Data', 400)
    const campground = new Campground(req.body.campground);
    campground.author = req.user._id;
    await campground.save()
    req.flash('success', 'succesfully made a new playground')
    res.redirect(`/campgrounds/${campground._id}`);
})
);

router.get("/:id", catchAsync(async (req, res) => {
    const campground = await Campground.findById(req.params.id).populate({
        path:'reviews',
        populate: {
            path: 'author'
        }
    }).populate('author');
    console.log(campground)
    if (!campground) {
        req.flash('error', 'Cannot find that campground')
        return res.redirect(`/campgrounds`)
    }
    res.render("campgrounds/show", { campground });
}));

// set up edit page
router.get("/:id/edit", isLoggedIn, isAuthor, catchAsync(async (req, res) => {
    const campground = await Campground.findById(req.params.id);
    if (!campground) {
        req.flash('error', 'Cannot find that campground')
        return res.redirect(`/campgrounds`)
    }
    res.render("campgrounds/edit", { campground });
}));

// update
router.put("/:id", isLoggedIn, isAuthor, validateCampground, catchAsync(async (req, res) => {
    const {id} = req.params;
    const campground = await Campground.findByIdAndUpdate(id, {...req.body.campground});
    req.flash('success', 'Successfully updated campground')
    res.redirect(`/campgrounds/${campground._id}`);
}));

// delete
router.delete("/:id", isLoggedIn, isAuthor, catchAsync(async (req, res) => {
    const {id} = req.params;
    await Campground.findByIdAndDelete(id);
    req.flash('success', 'Successfully deleted campground');
    res.redirect('/campgrounds');
}));

module.exports = router;