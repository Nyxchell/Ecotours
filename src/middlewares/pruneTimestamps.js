export const PruneTimestampsMiddleware = (req, res, next) => {
  if (!req.body) return next();
  delete req.body.createdAt;
  delete req.body.updatedAt;
  delete req.body.deletedAt;
  next();
};
