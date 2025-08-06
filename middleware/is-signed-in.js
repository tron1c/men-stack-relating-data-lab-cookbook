// middleware/is-signed-in.js
// --- Middleware to Restrict Access ---
// This function acts as middleware to protect routes that require a user to be logged in.

/**
 * Checks if a user is signed in by looking for `req.session.user`.
 * @param {Object} req - The Express request object.
 * @param {Object} res - The Express response object.
 * @param {Function} next - The next middleware function in the chain.
 */
const isSignedIn = (req, res, next) => {
  // If the user object exists in the session, they are logged in.
  if (req.session.user) {
    // Call `next()` to allow the request to proceed to the next handler/route.
    return next();
  }
  // If no user is found in the session, redirect them to the sign-in page.
  // This enforces the requirement that a user must be logged in.
  res.redirect('/auth/sign-in');
};

// Export the middleware function so it can be used in `server.js`.
module.exports = isSignedIn;