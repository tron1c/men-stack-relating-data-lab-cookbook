// models/user.js
// Import Mongoose for MongoDB interaction
const mongoose = require('mongoose');

// --- Define Schema for Embedded Pantry Items ---
// This schema defines the structure for individual food items within a user's pantry.
const foodSchema = new mongoose.Schema({
  name: { type: String, required: true }, // Name of the food item
  quantity: { type: Number, required: true }, // Quantity available
  unit: { type: String, required: true }, // Unit of measurement (e.g., kg, lbs, pieces)
  category: { type: String, required: true } // Category (e.g., grains, spices, dairy)
}, {
  // Automatically adds `createdAt` and `updatedAt` timestamps to each pantry item
  timestamps: true
});

// --- Define Main User Schema ---
// This schema defines the structure for a User document.
const userSchema = new mongoose.Schema({
  // Username, must be unique and provided
  username: { type: String, required: true, unique: true },
  // Email, must be unique and provided (used for login in this setup)
  email: { type: String, required: true, unique: true },
  // Hashed password, required
  password: { type: String, required: true }
}, {
  // Automatically adds `createdAt` and `updatedAt` timestamps to the user document
  timestamps: true
});

// --- Embed the Pantry Array ---
// Add an array field named `pantry` to the user schema.
// Each element in this array will be a document structured like `foodSchema`.
// This implements the "embedded data" relationship specified in the lab.
userSchema.add({ pantry: [foodSchema] });

// --- Create and Export the Mongoose Model ---
// Compile the schema into a model named 'User'.
// This model is used to interact with the 'users' collection in MongoDB.
const User = mongoose.model('User', userSchema);
module.exports = User;