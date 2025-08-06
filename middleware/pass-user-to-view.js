// middleware/pass-user-to-view.js
// --- Middleware to Make User Data Available in Views ---
// This function makes the logged-in user's data easily accessible in EJS templates.

/**
 * Makes the user object from the session available in all views via `res.locals`.
 * @param {Object} req - The Express request object.
 * @param {Object} res - The Express response object.
 * @param {Function} next - The next middleware function in the chain.
 */
const passUserToView = (req, res, next) => {
  // Check if a user exists in the session.
  // If yes, assign it to `res.locals.user`.
  // If no, assign `null` to `res.locals.user`.
  // `res.locals` properties are available as variables in EJS templates.
  res.locals.user = req.session.user ? req.session.user : null;
  // Call `next()` to allow the request to proceed.
  next();
};

// Export the middleware function so it can be used in `server.js`.
module.exports = passUserToView;