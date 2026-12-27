// Use after protect. Example: authorize("admin")
const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ success: false, message: "You do not have permission to do this" });
  }
  next();
};

export default authorize;
