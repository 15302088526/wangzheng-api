const express = require("express");
const { Course, Category, User, Chapter } = require("../models");
const { NotFoundError } = require("../utils/errors");
const { success, failure } = require("../utils/responses");
const router = express.Router();

/**
 * 查询课程列表
 * GET /courses
 */
router.get("/", async function (req, res, next) {
  try {
    const query = req.query;
    const currentPage = Math.abs(Number(query.page)) || 1;
    const pageSize = Math.abs(Number(query.pageSize)) || 10;
    const offset = (currentPage - 1) * pageSize;
    if (!query.categoryId) {
      throw new Error("获取课程列表失败，分类ID不能为空");
    }
    const condition = {
      attributes: { exclude: ["CategoryId", "UserId", "content"] },
      where: { categoryId: query.categoryId },
      order: [["id", "DESC"]],
      limit: pageSize,
      offset,
    };
    const { count, rows } = await Course.findAndCountAll(condition);
    success(res, "查询课程列表成功", {
      courses: rows,
      pagination: {
        currentPage,
        pageSize,
        total: count,
      },
    });
  } catch (error) {
    failure(res, error);
  }
});

/**
 * 查询课程详情
 * GET /courses/:id
 */
router.get("/:id", async function (req, res, next) {
  try {
    const { id } = req.params;
    const condition = {
      attributes: { exclude: ["CategoryId", "UserId"] },
      include: [
        {
          model: Category,
          as: "category",
          attributes: ["id", "name"],
        },
        {
          model: User,
          as: "user",
          attributes: ["id", "username", "nickname", "avatar", "company"],
        },
        {
          model: Chapter,
          as: "chapters",
          attributes: ["id", "title", "rank", "createdAt"],
          order: [
            ["rank", "ASC"],
            ["id", "DESC"],
          ],
        },
      ],
    };
    const course = await Course.findByPk(id, condition);
    if (!course) {
      throw new NotFoundError(`ID:${id}的课程不存在`);
    }
    success(res, "查询课程详情成功", course);
  } catch (error) {
    failure(res, error);
  }
});
module.exports = router;
