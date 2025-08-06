// controllers/users.js
// Import necessary modules
const express = require('express');
// Create an Express router for community/user-related routes
const router = express.Router();
// Import the User model
const User = require('../models/user.js');

// --- Index: GET /users (Community Page) ---
// Displays a list of all users for the community feature.
router.get('/', async (req, res) => {
  try {
    // --- Fetch All Users ---
    // Find all users in the database.
    // Select only the `username` and `_id` fields to minimize data transfer.
    const users = await User.find({}, 'username _id');
    // --- Render Community View ---
    // Render the `users/index.ejs` template, passing the list of users.
    res.render('users/index.ejs', { users });
  } catch (error) {
    // --- Handle Errors ---
    console.error('❌ Error fetching users for community page:', error);
    // Redirect to homepage on error.
    res.redirect('/');
  }
});

// --- Show: GET /users/:userId (View Another User's Pantry) ---
// Displays the pantry of a specific user (read-only).
router.get('/:userId', async (req, res) => {
  try {
    // --- Find the Target User ---
    // Use the `userId` from the URL parameter to find the user.
    const targetUser = await User.findById(req.params.userId);
    if (!targetUser) {
       // If user not found, log and redirect back to the community list.
       console.log("❌ Target user for pantry view not found");
       return res.redirect('/users');
    }
    // --- Render Read-Only Pantry View ---
    // Render the `users/show.ejs` template.
    // Pass the target user's pantry items and the user object itself.
    // This view will be read-only (no edit/delete links).
    res.render('users/show.ejs', {
      pantryItems: targetUser.pantry,
      targetUser: targetUser
    });
  } catch (error) {
    // --- Handle Errors ---
    console.error('❌ Error fetching user pantry for view:', error);
    res.redirect('/users'); // Redirect back to community list on error.
  }
});

// Export the router for use in `server.js`.
module.exports = router;