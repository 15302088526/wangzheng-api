const express = require("express");
const { User } = require("../models");
const { BadRequestError, NotFoundError, UnauthorizedError } = require("../utils/errors");
const { success, failure } = require("../utils/responses");
const { Op } = require("sequelize");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const router = express.Router();

/**
 * 用户注册
 * POST /auth/sign_up
 */
router.post("/sign_up", async function (req, res, next) {
  try {
    const { username, email, password, nickname, sex, role, avatar } = req.body;
    const user = await User.findOne({ where: { username } });
    if (user) {
      throw new Error("用户名已存在");
    }
    const registeredUser = await User.create({
      username,
      email,
      password,
      nickname,
      sex,
      role,
      avatar,
    });
    delete registeredUser.dataValues.password;
    success(res, "用户注册成功", registeredUser);
  } catch (error) {
    failure(res, error);
  }
});

/**
 * 用户登录
 * POST /auth/sign_in 
 */
router.post("/sign_in", async function (req, res, next) {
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
