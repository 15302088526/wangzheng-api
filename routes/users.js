const express = require("express");
const router = express.Router();
const { User } = require("../models");
const { NotFoundError, BadRequestError } = require("../utils/errors");
const { success, failure } = require("../utils/responses");
const bcrypt = require("bcryptjs");
/**
 * 查询当前登录用户信息
 * GET /users/me
 */
router.get("/me", async function (req, res, next) {
  try {
    const user = await getUser(req);
    success(res, "查询当前登录用户信息成功", user);
  } catch (error) {
    failure(res, error);
  }
});

/**
 * 公共方法查询当前用户
 */
async function getUser(req, showPassword = false) {
  const id = req.userId;
  if (!id) {
    throw new NotFoundError("用户不存在");
  }
  let condition = {}
  if (!showPassword) {
    condition = {
      attributes: { exclude: ["password"] }
    }
  }
  const user = await User.findByPk(id, condition);
  if (!user) {
    throw new NotFoundError("用户不存在");
  }
  return user;
}

/**
 * 更新用户信息
 * PUT /users/info
 */
router.put("/info", async function (req, res, next) {
  try {
    const body = {
      nickname: req.body.nickname,
      sex: req.body.sex,
      company: req.body.company,
      introduce: req.body.introduce,
      avatar: req.body.avatar
    }
    const user = await getUser(req, true);
    await user.update(body);
    success(res, "更新用户信息成功", user);

  } catch (error) {
    failure(res, error);
  }
});
/**
 * 更新账户信息
 * PUT /users/account
 */
router.put("/account", async function (req, res, next) {
  try {
    const body = {
      email: req.body.email,
      username: req.body.username,
      currentPassword: req.body.currentPassword,
      password: req.body.password,
      passwordConfirmation: req.body.passwordConfirmation,
    }
    if (!body.currentPassword) {
      throw new BadRequestError('当前密码必须填写')
    }
    if (body.password !== body.passwordConfirmation) {
      throw new BadRequestError('新密码与确认密码不一致')
    }
    const user = await getUser(req, true);
    const isPasswordValid = bcrypt.compareSync(body.currentPassword, user.password);
    if (!isPasswordValid) {
      throw new BadRequestError('当前密码不正确')
    }
    await user.update(body);
    delete user.dataValues.password;
    success(res, "更新账户信息成功", user);
  }
  catch (error) {
    failure(res, error);
  }
});
module.exports = router;
