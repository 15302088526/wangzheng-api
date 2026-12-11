const express = require("express");
const { Setting } = require("../models");
const { success, failure } = require("../utils/responses");
const { NotFoundError } = require("../utils/errors");
const router = express.Router();

/**
 * 获取系统详情
 * GET /settings
 */
router.get("/", async function (req, res, next) {
  try {
    const setting = await Setting.findOne();
    if (!setting) {
      throw new NotFoundError("系统详情不存在");
    }
    success(res, "获取系统详情成功", setting);
  } catch (error) {
    failure(res, error);
  }
});

module.exports = router;
