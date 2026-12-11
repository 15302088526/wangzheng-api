/**
 * 自定义成功响应方法
 * @param {*} res
 * @param {*} message
 * @param {*} data
 * @param {*} code
 * @returns
 */
function success(res, message, data, code = 200) {
  res.status(code).json({
    status: true,
    message,
    data,
  });
}
/**
 * 自定义错误响应方法
 * @param {*} res
 * @param {*} error
 * @returns
 */
function failure(res, error) {
  if (error.name == "SequelizeValidationError") {
    return res.status(400).json({
      status: false,
      message: "请求参数错误",
      errors: error.errors.map((e) => e.message),
    });
  }
  if (error.name == "BadRequestError") {
    return res.status(400).json({
      status: false,
      message: "请求错误",
      error: [error.message],
    });
  }
  if (error.name == "UnauthorizedError") {
    return res.status(401).json({
      status: false,
      message: "认证失败",
      error: [error.message],
    });
  }
  if (error.name == "NotFoundError") {
    return res.status(404).json({
      status: false,
      message: "资源不存在",
      error: [error.message],
    });
  }
  if (error.name == "JsonWebTokenError") {
    return res.status(401).json({
      status: false,
      message: "认证失败",
      error: ["您提交的token错误"],
    });
  }
  if (error.name == "TokenExpiredError") {
    return res.status(401).json({
      status: false,
      message: "认证失败",
      error: ["您的token已过期"],
    });
  }
  return res.status(500).json({
    status: false,
    message: "服务器错误",
    error: [error.message],
  });
}
module.exports = {
  success,
  failure,
};
