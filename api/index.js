const { handleApi } = require('../src/api-handler');

module.exports = async (req, res) => {
  return handleApi(req, res);
};
