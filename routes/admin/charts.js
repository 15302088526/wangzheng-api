const express = require("express");
const router = express.Router();
const { User, sequelize } = require("../../models");
const { Op } = require("sequelize");
const { NotFoundError } = require("../../utils/errors");
const { success, failure } = require("../../utils/responses");
/**
 * 获取用户性别分布
 * GET /admin/charts/sex
 */
router.get("/sex", async function (req, res) {
  try {
    const male = await User.count({ where: { sex: 0 } });
    const female = await User.count({ where: { sex: 1 } });
    const unknown = await User.count({ where: { sex: 2 } });
    const data = [
      { value: male, name: "男" },
      { value: female, name: "女" },
      { value: unknown, name: "未知" },
    ];
    success(res, "获取用户性别分布成功", data);
  } catch (error) {
    failure(res, error);
  }
});

/**
 * 获取用户按月分布
 * GET /admin/charts/userByMonth
 */
router.get("/userByMonth", async function (req, res) {
  try {
    const [results] = await sequelize.query(
      `SELECT DATE_FORMAT(createdAt, '%Y-%m') AS month, COUNT(*) AS count FROM Users GROUP BY month ORDER BY month ASC`,
    );
    const data = {
      months: [],
      values: [],
    };
    results.forEach((item) => {
      data.months.push(item.month);
      data.values.push(item.count);
    });
    success(res, "获取用户按月分布成功", data);
  } catch (error) {
    failure(res, error);
  }
});
module.exports = router;
