const express = require("express");
const { Course } = require("../models");
const { NotFoundError } = require("../utils/errors");
const { success, failure } = require("../utils/responses");
const router = express.Router();

/**
 * 查询课程列表
 * GET /search
 */
router.get("/", async function (req, res, next) {
  try {
    const query = req.query;
    const currentPage = Math.abs(Number(query.page)) || 1;
    const pageSize = Math.abs(Number(query.pageSize)) || 10;
    const offset = (currentPage - 1) * pageSize;
    const condition = {
      attributes: { exclude: ["CategoryId", "UserId", "content"] },
      offset,
      limit: pageSize,
      order: [["id", "DESC"]],
    };
    if (query.name) {
      condition.where.name = { [Op.like]: `%${query.name}%` };
    }
    const { count, rows } = await Course.findAndCountAll(condition);
    success(res, "查询课程列表成功", {
      courses: rows,
      pagination: {
        currentPage,
        pageSize,
        total: count,
      },
    });
  } catch (error) {}
});

module.exports = router;
