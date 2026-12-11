const express = require("express");
const router = express.Router();
const { Op } = require("sequelize");
const { User } = require("../../models");
const {
  BadRequestError,
  NotFoundError,
  UnauthorizedError,
} = require("../../utils/errors");
const { success, failure } = require("../../utils/responses");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
/**
 * 管理员登录
 * POST /admin/auths/sign_in
 */
router.post("/sign_in", async function (req, res) {
  try {
    const { login, password } = req.body;
    if (!login) {
      throw new BadRequestError("邮箱/用户名不能为空");
    }
    if (!password) {
      throw new BadRequestError("密码不能为空");
    }
    const condition = {
      where: {
        [Op.or]: [{ email: login }, { username: login }],
      },
    };
    const user = await User.findOne(condition);
    if (!user) {
      throw new NotFoundError("用户不存在，无法登录");
    }
    // 验证密码
    const isPasswordValid = await bcrypt.compareSync(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedError("密码错误，无法登录");
    }
    // 验证是不是管理员
    if (user.role !== 1) {
      throw new UnauthorizedError("用户不是管理员，无法登录");
    }
    // 生成JWT token
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });
    const {dataValues} = user;
    success(res, "登录成功", { ...dataValues, ...{ token } });
  } catch (error) {
    failure(res, error);
  }
});

module.exports = router;
