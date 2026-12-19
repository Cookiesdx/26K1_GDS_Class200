module.exports = (err, req, res, _next) => {
  console.error(err);
  res.status(500).send('Lỗi máy chủ: ' + err.message);
};
