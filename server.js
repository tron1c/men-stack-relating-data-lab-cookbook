// server.js
// --- Load Environment Variables ---
// Explicitly load variables from `.env` at the very beginning.
require('dotenv').config();

// --- Import Core Modules and Dependencies ---
const express = require('express'); // Web framework
const session = require('express-session'); // Session management
const mongoose = require('mongoose'); // MongoDB ODM
const methodOverride = require('method-override'); // For PUT/DELETE in forms
const morgan = require('morgan'); // HTTP request logger

// --- Import Controllers ---
// These handle the logic for different parts of the application.
const authController = require('./controllers/auth.js'); // Handles /auth routes
const foodsController = require('./controllers/foods.js'); // Handles /users/:userId/foods routes
const usersController = require('./controllers/users.js'); // Handles /users routes

// --- Import Middleware ---
// Custom middleware functions defined in separate files.
const isSignedIn = require('./middleware/is-signed-in.js'); // Restricts access
const passUserToView = require('./middleware/pass-user-to-view.js'); // Passes user to views

// --- Initialize Express App ---
const app = express();
// Get the port from environment variables or default to 3000.
const PORT = process.env.PORT || 3000;

// --- Configure Middleware (Order Matters!) ---
// 1. Set the view engine to EJS for rendering templates.
app.set('view engine', 'ejs');

// 2. Use Morgan for logging HTTP requests to the console (useful for debugging).
app.use(morgan('dev'));

// 3. Serve static files (like CSS, JS, images) from a 'public' directory (if it exists).
app.use(express.static('public'));

// 4. Parse incoming requests with URL-encoded payloads (from HTML forms).
// `extended: true` allows for rich objects and arrays to be encoded into the URL-encoded format.
app.use(express.urlencoded({ extended: true }));

// 5. Enable Method Override.
// This allows forms to specify methods like PUT or DELETE using a query parameter (e.g., ?_method=PUT).
app.use(methodOverride('_method'));

// 6. Configure Session Management.
// This stores user login state securely.
app.use(session({
  // Secret used to sign the session ID cookie.
  secret: process.env.SESSION_SECRET,
  // Forces the session to be saved back to the session store, even if it wasn't modified.
  resave: false,
  // Forces a session that is "uninitialized" to be saved to the store.
  // A session is uninitialized when it is new but not modified.
  // Setting to `false` is useful for implementing login sessions, reducing server storage usage.
  saveUninitialized: false
}));

// 7. Use Custom Middleware.
// Make user data available in all views.
app.use(passUserToView);

// --- Define Routes (Order Matters!) ---
// 8. Public Routes (No login required).
// Mount the authentication controller at `/auth`.
// This handles sign-up, sign-in, and sign-out.
app.use('/auth', authController);

// 9. Protected Routes Middleware.
// Apply the `isSignedIn` middleware to all subsequent routes.
// This ensures a user must be logged in to access pantry or community features.
app.use(isSignedIn);

// 10. Mount the Foods Controller.
// This handles all routes related to a user's pantry items.
// The route structure `/users/:userId/foods/...` reflects the embedded data model.
app.use('/users/:userId/foods', foodsController);

// 11. Mount the Users Controller.
// This handles community features like viewing the list of users and other users' pantries.
app.use('/users', usersController);

// 12. Default Homepage Route.
// A simple route for the main page.
app.get('/', (req, res) => {
  res.render('index.ejs'); // Render the main index page
});

// --- Connect to MongoDB ---
// Use the connection string from the environment variables.
mongoose.connect(process.env.MONGODB_URI)
.then(() => {
    // Log successful connection
    console.log(`✅ Connected to MongoDB Atlas database.`);
})
.catch(err => {
    // Log connection errors and exit the process if connection fails.
    console.error('❌ MongoDB connection error:', err);
    process.exit(1); // Exit with a failure code
});

// --- Start the Server ---
// Listen on the specified port and log a startup message.
app.listen(PORT, () => {
  console.log(`🚀 Server is running and ready on http://localhost:${PORT}`);
});

