const express = require("express");
const { Article } = require("../models");
const { success, failure } = require("../utils/responses");
const { NotFoundError } = require("../utils/errors");
const router = express.Router();

/**
 * 查询文章列表
 * GET /atticles
 */
router.get("/", async function (req, res, next) {
  try {
    const query = req.query;
    const currentPage = Math.abs(Number(query.page)) || 1;
    const pageSize = Math.abs(Number(query.pageSize)) || 10;
    const offset = (currentPage - 1) * pageSize;
    const condition = {
      offset,
      limit: pageSize,
      order: [["id", "DESC"]],
    };
    const { count, rows } = await Article.findAndCountAll(condition);
    success(res, "查询文章列表成功", {
      articles: rows,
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
 * 查询文章详情
 * GET /articles/:id
 */
router.get("/:id", async function (req, res, next) {
  try {
    const { id } = req.params;
    const article = await Article.findByPk(id);
    if (!article) {
      throw new NotFoundError(`ID:${id}的文章不存在`);
    }
    success(res, "查询文章详情成功", article);
  } catch (error) {
    failure(res, error);
  }
});

module.exports = router;
