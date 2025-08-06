// controllers/auth.js
// Import necessary modules
const express = require('express');
// Create an Express router to define routes
const router = express.Router();
// Import bcrypt for password hashing
const bcrypt = require('bcrypt');
// Import the User model to interact with the database
const User = require('../models/user.js');

// --- Route: GET /auth/sign-up ---
// Displays the user registration form.
router.get('/sign-up', (req, res) => {
  res.render('auth/sign-up.ejs'); // Render the sign-up view
});

// --- Route: GET /auth/sign-in ---
// Displays the user login form.
router.get('/sign-in', (req, res) => {
  res.render('auth/sign-in.ejs'); // Render the sign-in view
});

// --- Route: GET /auth/sign-out ---
// Handles user logout by destroying the session.
router.get('/sign-out', (req, res) => {
  // Destroy the session
  req.session.destroy((err) => {
    if (err) {
      // Log any errors that occur during session destruction
      console.error("❌ Error destroying session:", err);
      // Redirect home even if there's an error (graceful degradation)
    }
    // Log successful sign-out
    console.log("✅ User signed out.");
    // Redirect to the homepage after logout
    res.redirect('/');
  });
});

// --- Route: POST /auth/sign-up ---
// Handles the submission of the registration form.
router.post('/sign-up', async (req, res) => {
  try {
    // --- 1. Check for existing user ---
    // Look for a user with the same username OR email to prevent duplicates.
    const existingUser = await User.findOne({
      $or: [{ username: req.body.username }, { email: req.body.email }]
    });
    if (existingUser) {
      // If a user is found, prevent signup and redirect back.
      console.log("⚠️ Sign-up failed: Username or Email already taken.");
      return res.redirect('/auth/sign-up');
    }

    // --- 2. Validate Password Confirmation ---
    // Check if the password and confirm password fields match.
    if (req.body.password !== req.body.confirmPassword) {
      console.log("⚠️ Sign-up failed: Passwords do not match.");
      return res.redirect('/auth/sign-up');
    }

    // --- 3. Hash the Password ---
    // Use bcrypt to hash the user's password before storing it.
    // The number 10 is the salt rounds (a measure of complexity).
    const hashedPassword = bcrypt.hashSync(req.body.password, 10);

    // --- 4. Prepare User Data ---
    // Create an object with the user's data, using the hashed password.
    const userData = {
      username: req.body.username,
      email: req.body.email, // Include the email field
      password: hashedPassword // Use the hashed password
    };

    // --- 5. Create the New User ---
    // Save the new user document to the MongoDB collection.
    const newUser = await User.create(userData);

    // Log successful creation
    console.log(`✅ New user created: ${newUser.username} (${newUser.email})`);
    // Redirect to the sign-in page so the user can log in.
    res.redirect('/auth/sign-in');
  } catch (error) {
    // --- Handle Errors ---
    // Catch any errors that occur during the signup process.
    console.error("❌ Error during sign-up:", error);
    // Redirect back to the sign-up form on error.
    res.redirect('/auth/sign-up');
  }
});

// --- Route: POST /auth/sign-in ---
// Handles the submission of the login form.
router.post('/sign-in', async (req, res) => {
  try {
    // --- 1. Find User by Email ---
    // Look up the user in the database using the email provided in the form.
    const userInDatabase = await User.findOne({ email: req.body.email });
    if (!userInDatabase) {
      // If no user is found with that email, deny login.
      console.log("⚠️ Sign-in failed: User not found for email.");
      return res.redirect('/auth/sign-in');
    }

    // --- 2. Verify Password ---
    // Use bcrypt to compare the plaintext password from the form
    // with the hashed password stored in the database.
    const validPassword = bcrypt.compareSync(
      req.body.password, // Plaintext password from form
      userInDatabase.password // Hashed password from database
    );
    if (!validPassword) {
      // If the passwords don't match, deny login.
      console.log("⚠️ Sign-in failed: Invalid password.");
      return res.redirect('/auth/sign-in');
    }

    // --- 3. Successful Login ---
    // If both email exists and password is correct, login is successful.
    // Create a session for the user by storing their data (excluding password).
    req.session.user = {
      username: userInDatabase.username,
      _id: userInDatabase._id.toString(), // Ensure _id is a string for easy comparison
      email: userInDatabase.email // Optionally include email if needed in views/controllers
    };

    // Log successful sign-in
    console.log(`✅ User signed in: ${userInDatabase.username}`);
    // --- Redirect to User's Pantry ---
    // As per the lab instructions, redirect to the user's specific pantry page.
    res.redirect(`/users/${req.session.user._id}/foods`);
  } catch (error) {
    // --- Handle Errors ---
    // Catch any errors that occur during the sign-in process.
    console.error("❌ Error during sign-in:", error);
    // Redirect back to the sign-in form on error.
    res.redirect('/auth/sign-in');
  }
});

// Export the router so it can be used in `server.js`.
module.exports = router;