const express = require("express");
const router = express.Router();
const { Setting } = require("../../models");
const { NotFoundError } = require("../../utils/errors");
const { success, failure } = require("../../utils/responses");

/**
 * 查询系统配置详情
 * GET /admin/settings
 */
router.get("/", async function (req, res) {
  try {
    const setting = await getSetting();
    success(res, "查询系统配置详情成功", setting);
  } catch (error) {
    failure(res, error);
  }
});

/**
 * 更新系统配置
 * PUT /admin/settings
 */
router.put("/", async function (req, res) {
  try {
    const setting = await getSetting();
    const body = filterBody(req);
    await setting.update(body);
    success(res, "更新系统配置成功", setting);
  } catch (error) {
    failure(res, error);
  }
});

/**
 * 公共方法：查询当前系统配置，不存在则抛出 NotFoundError
 * @returns {Promise<Setting>}
 */
async function getSetting() {
  const setting = await Setting.findOne();
  if (!setting) {
    throw new NotFoundError(`系统配置未找到`);
  }
  return setting;
}

/**
 * 过滤请求体中的数据
 * @param {*} req
 * @returns {{ name: string, icp: string, copyright: string }}
 */
function filterBody(req) {
  return {
    name: req.body.name,
    icp: req.body.icp,
    copyright: req.body.copyright,
  };
}

module.exports = router;
