const jwt = require('jsonwebtoken');

// Protect routes - Verify JWT token
const protect = (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Inject email and role (Spring Boot JwtUtil puts role inside token and subject is email)
      req.user = {
        email: decoded.sub, // 'sub' field holds email (subject in JWT claims)
        role: decoded.role
      };

      next();
    } catch (error) {
      console.error('🔴 Token verification failed:', error.message);
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

// Check if user is ADMIN
const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'ADMIN') {
    next();
  } else {
    return res.status(403).json({ message: 'Access denied: Admin role required' });
  }
};

// Check if user is STUDENT
const isStudent = (req, res, next) => {
  if (req.user && req.user.role === 'STUDENT') {
    next();
  } else {
    return res.status(403).json({ message: 'Access denied: Student role required' });
  }
};

// Check if user is STUDENT or ADMIN
const isStudentOrAdmin = (req, res, next) => {
  if (req.user && (req.user.role === 'STUDENT' || req.user.role === 'ADMIN')) {
    next();
  } else {
    return res.status(403).json({ message: 'Access denied: Student or Admin role required' });
  }
};

module.exports = { protect, isAdmin, isStudent, isStudentOrAdmin };
