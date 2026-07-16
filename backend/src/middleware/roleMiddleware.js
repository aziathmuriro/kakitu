const supplierOnly = (req, res, next) => {
  if (req.user.accountType !== 'supplier') {
    return res.status(403).json({ error: '🚫 Only suppliers can access this resource' });
  }
  next();
};

const consumerOnly = (req, res, next) => {
  if (req.user.accountType !== 'consumer') {
    return res.status(403).json({ error: '🚫 Only consumers can access this resource' });
  }
  next();
};

module.exports = { supplierOnly, consumerOnly };
