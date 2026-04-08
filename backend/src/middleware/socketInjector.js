/**
 * Socket.io Injection Middleware
 *
 * Attaches the Socket.io instance to every Express request object as `req.io`.
 * This allows controllers to emit real-time events WITHOUT being directly coupled
 * to the socket setup code — keeping concerns cleanly separated.
 *
 * Usage in server.js:
 *   app.use(socketInjector(io));
 *
 * Usage in any controller:
 *   req.io.emit('event_name', payload);
 */
const socketInjector = (io) => (req, _res, next) => {
  req.io = io;
  next();
};

module.exports = socketInjector;
