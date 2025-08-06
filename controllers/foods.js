// controllers/foods.js
// Import necessary modules
const express = require('express');
// Create an Express router to define routes for pantry items
const router = express.Router();
// Import the User model to interact with the database
const User = require('../models/user.js');

// --- Middleware Note ---
// The `is-signed-in.js` middleware is applied in `server.js` before this controller,
// so all routes here are protected and assume `req.session.user` exists.

// --- RESTful Routes for Pantry Items (Embedded in User) ---

// --- Index: GET /users/:userId/foods ---
// Displays a list of all pantry items for a specific user.
router.get('/', async (req, res) => {
  try {
    // --- 1. Find the Target User ---
    // Use the `userId` from the URL parameter to find the user whose pantry to display.
    // This allows viewing your own pantry or, potentially, another's (though edit/delete will be restricted).
    const targetUser = await User.findById(req.params.userId);
    if (!targetUser) {
       // If the user is not found, log an error and redirect.
       console.log("❌ Target user for pantry not found");
       return res.redirect('/');
    }
    // --- 2. Render the Index View ---
    // Render the `foods/index.ejs` template.
    // Pass the found user's pantry items and the `targetUser` object itself (for username display).
    res.render('foods/index.ejs', {
      pantryItems: targetUser.pantry, // Array of embedded food documents
      targetUser: targetUser // The user whose pantry is being viewed
    });
  } catch (error) {
    // --- Handle Errors ---
    console.error('❌ Error fetching pantry items:', error);
    res.redirect('/'); // Redirect on error
  }
});

// --- New: GET /users/:userId/foods/new ---
// Displays a form to add a new pantry item.
router.get('/new', (req, res) => {
  // --- Security Check ---
  // Ensure the user is only trying to add items to their *own* pantry.
  // `req.params.userId` comes from the URL. `req.session.user._id` is the logged-in user's ID.
  if (req.params.userId !== req.session.user._id.toString()) {
     console.log("⚠️ Unauthorized access to new food form for another user");
     // Redirect them to their own pantry if they try to access another's new form.
     return res.redirect(`/users/${req.session.user._id}/foods`);
  }
  // Render the form view.
  res.render('foods/new.ejs');
});

// --- Create: POST /users/:userId/foods ---
// Handles the submission of the new pantry item form.
router.post('/', async (req, res) => {
  try {
    // --- Security Check ---
    // Ensure the user is only trying to add items to their *own* pantry.
    if (req.params.userId !== req.session.user._id.toString()) {
       console.log("⚠️ Unauthorized attempt to add food for another user");
       return res.redirect(`/users/${req.session.user._id}/foods`);
    }
    // --- Add Item to Pantry ---
    // Use `findByIdAndUpdate` with `$push` to add the `req.body` (form data)
    // as a new document to the `pantry` array of the specified user.
    await User.findByIdAndUpdate(req.params.userId, {
      $push: { pantry: req.body } // req.body should match the foodSchema structure
    });
    console.log("✅ New pantry item added for user:", req.params.userId);
    // Redirect back to the user's pantry index page.
    res.redirect(`/users/${req.params.userId}/foods`);
  } catch (error) {
    // --- Handle Errors ---
    console.error('❌ Error creating pantry item:', error);
    // Redirect back to the form on error.
    res.redirect(`/users/${req.params.userId}/foods/new`);
  }
});

// --- Show: GET /users/:userId/foods/:itemId ---
// Displays details of a single pantry item. (Optional but good practice)
router.get('/:itemId', async (req, res) => {
  try {
    // --- 1. Find the User ---
    const user = await User.findById(req.params.userId);
    if (!user) {
       console.log("❌ User not found for show item");
       return res.redirect('/');
    }
    // --- 2. Find the Specific Item ---
    // Use Mongoose's `id()` method on the embedded `pantry` array
    // to find the subdocument with the matching `_id`.
    const item = user.pantry.id(req.params.itemId);
    if (!item) {
       console.log("❌ Pantry item not found for show");
       return res.redirect(`/users/${req.params.userId}/foods`);
    }
    // --- 3. Render the Show View ---
    res.render('foods/show.ejs', { item }); // Pass the single item to the view
  } catch (error) {
    console.error('❌ Error fetching pantry item:', error);
    res.redirect(`/users/${req.params.userId}/foods`);
  }
});

// --- Edit: GET /users/:userId/foods/:itemId/edit ---
// Displays a form to edit an existing pantry item.
router.get('/:itemId/edit', async (req, res) => {
  try {
    // --- Security Check ---
    if (req.params.userId !== req.session.user._id.toString()) {
       console.log("⚠️ Unauthorized access to edit food for another user");
       return res.redirect(`/users/${req.session.user._id}/foods`);
    }
    // --- 1. Find the User ---
    const user = await User.findById(req.params.userId);
    if (!user) {
      console.log("❌ User not found for edit");
      return res.redirect(`/users/${req.params.userId}/foods`);
    }
    // --- 2. Find the Specific Item ---
    const item = user.pantry.id(req.params.itemId);
    if (!item) {
      console.log("❌ Pantry item not found for edit");
      return res.redirect(`/users/${req.params.userId}/foods`);
    }
    // --- 3. Render the Edit View ---
    // Pass the item to the view so the form can be pre-filled.
    res.render('foods/edit.ejs', { item });
  } catch (error) {
    console.error('❌ Error loading edit pantry item form:', error);
    res.redirect(`/users/${req.params.userId}/foods`);
  }
});

// --- Update: PUT /users/:userId/foods/:itemId ---
// Handles the submission of the edit pantry item form.
// Requires `method-override` middleware to interpret POST with ?_method=PUT.
router.put('/:itemId', async (req, res) => {
  try {
    // --- Security Check ---
    if (req.params.userId !== req.session.user._id.toString()) {
       console.log("⚠️ Unauthorized attempt to update food for another user");
       return res.redirect(`/users/${req.session.user._id}/foods`);
    }
    // --- Update the Item ---
    // Use `updateOne` with the positional `$` operator.
    // The filter `{ _id: ..., "pantry._id": ... }` finds the user AND the specific item within their pantry.
    // `$set: { "pantry.$": req.body }` updates the matched item (`$` refers to the matched item's position).
    await User.updateOne(
      { _id: req.params.userId, "pantry._id": req.params.itemId },
      { $set: { "pantry.$": req.body } } // req.body should match the foodSchema structure
    );
    console.log("✅ Pantry item updated for user:", req.params.userId);
    // Redirect back to the index page.
    res.redirect(`/users/${req.params.userId}/foods`);
  } catch (error) {
    console.error('❌ Error updating pantry item:', error);
    // Redirect back to the index page on error.
    res.redirect(`/users/${req.params.userId}/foods`);
  }
});

// --- Delete: DELETE /users/:userId/foods/:itemId ---
// Handles the deletion of a pantry item.
// Requires `method-override` middleware to interpret POST with ?_method=DELETE.
router.delete('/:itemId', async (req, res) => {
  try {
    // --- Security Check ---
    if (req.params.userId !== req.session.user._id.toString()) {
       console.log("⚠️ Unauthorized attempt to delete food for another user");
       return res.redirect(`/users/${req.session.user._id}/foods`);
    }
    // --- Delete the Item ---
    // Use `findByIdAndUpdate` with `$pull`.
    // `$pull: { pantry: { _id: ... } }` removes the element from the `pantry` array
    // where the `_id` matches the one provided.
    await User.findByIdAndUpdate(req.params.userId, {
      $pull: { pantry: { _id: req.params.itemId } }
    });
    console.log("✅ Pantry item deleted for user:", req.params.userId);
    // Redirect back to the index page.
    res.redirect(`/users/${req.params.userId}/foods`);
  } catch (error) {
    console.error('❌ Error deleting pantry item:', error);
    res.redirect(`/users/${req.params.userId}/foods`);
  }
});

// Export the router for use in `server.js`.
module.exports = router;