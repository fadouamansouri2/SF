module.exports = (req, res, next) => {
    if (req.user && (req.user.role === 'admin' || req.user.isAdmin)) {
        next();
    } else {
        res.status(403).json({ message: "Accès refusé. Admin uniquement." });
    }
};