module.exports = (roles) => {
  return (req, res, next) => {
    // Vérifier si req.user existe (injecté par authMiddleware)
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: "Accès interdit. Privilèges insuffisants pour cette action." 
      });
    }
    next();
  };
};