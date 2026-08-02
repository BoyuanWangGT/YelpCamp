const express = require('express')
const router = express.Router()
const campgrounds = require('../controllers/campgrounds')
const catchAsync = require("../utils/catchAsync"); // go out of the routes dir
const Joi = require('joi')
const Campground = require("../models/campground"); // import model
const Review = require('../models/review')
const { isLoggedIn, isAuthor, validateCampground} = require('../middleware')

router.route('/') 
    .get(catchAsync(campgrounds.index))
    .post(isLoggedIn, 
        validateCampground, 
        catchAsync(campgrounds.createCampground))

router.get('/new', isLoggedIn, campgrounds.renderNewForm);

router.route('/:id')
    .get(catchAsync(campgrounds.showCampground))
    .put(isLoggedIn, isAuthor, validateCampground, catchAsync(campgrounds.updateCamground))
    .delete(isLoggedIn, isAuthor, catchAsync(campgrounds.deleteCampground))

router.get("/:id/edit", isLoggedIn, isAuthor, catchAsync(campgrounds.renderEdit));

module.exports = router;