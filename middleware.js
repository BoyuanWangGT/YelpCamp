module.exports.isLoggedIn = (req, res, next) => {
    if(!req.isAuthenticated()) {
        req.session.returnTo = req.originalUrl;
        //store the url they are requesting!
        req.flash('error', 'you must be signed in');
        return res.redirect('/login');
    }
    next();
}

module.exports.storeReturnTo = (req,res,next) => {
    if (req.session.returnTo) {
        res.locals.returnTo = req.session.returnTo; 
    }
    next();
}