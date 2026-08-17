# YelpCamp

A full-stack campground review app. Users can browse campgrounds on an interactive cluster map, sign up, add their own campgrounds with photos, and leave reviews on others.

**Live:** https://yelpcamp-five-phi.vercel.app

## Features

- User authentication (register/login/logout) via Passport local strategy, with hashed passwords
- Full CRUD on campgrounds — create, edit, delete — restricted to the campground's author
- Multi-image upload per campground via Cloudinary
- Geocoding on campground creation/edit (MapTiler), with an interactive clustered map on the campgrounds index and a location map on each campground's show page
- Reviews with star ratings, restricted to logged-in users; delete restricted to the review's author
- Flash messages for user feedback (success/error) on key actions
- Server-side input validation (Joi) and sanitization against NoSQL injection
- Paginated campground listing (12 per page)

## Tech stack

- **Backend:** Node.js, Express 5
- **Database:** MongoDB (Mongoose ODM), sessions stored via `connect-mongo`
- **Views:** EJS with `ejs-mate` layouts, Bootstrap 5
- **Auth:** Passport.js (`passport-local`, `passport-local-mongoose`)
- **Image uploads:** Multer + Cloudinary
- **Maps/geocoding:** MapTiler
- **Deployment:** Vercel

## Getting started

### Prerequisites

- Node.js
- A MongoDB connection string (local `mongod` or a MongoDB Atlas cluster)
- A [Cloudinary](https://cloudinary.com) account (cloud name, API key, API secret)
- A [MapTiler](https://www.maptiler.com) API key

### Setup

```bash
npm install
```

Create a `.env` file in the project root:

```
DB_URL=your-mongodb-connection-string
SECRET=your-session-secret
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_KEY=your-api-key
CLOUDINARY_SECRET=your-api-secret
MAPTILER_API_KEY=your-maptiler-key
```

### Seed the database (optional)

Populates the database with 50 sample campgrounds (random titles, varied descriptions/images, and geocoded locations across the US):

```bash
node seeds/index.js
```

This clears existing campground data first — don't run it against a database you want to keep.

### Run locally

```bash
node app.js
```

The app runs on `http://localhost:3000` by default (`PORT` env var overrides this).

## Deployment

Deployed on Vercel. Production reads its environment variables from the Vercel project settings (same keys as `.env` above), and requires the MongoDB Atlas cluster's Network Access list to allow connections from anywhere (`0.0.0.0/0`), since serverless functions don't have a fixed IP.
