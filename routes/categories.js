const express = require("express");
const { Category } = require("../models");
const { success, failure } = require("../utils/responses");
const router = express.Router();

/**
 * 查询分类列表
 * GET /categories
 */
router.get("/", async function (req, res, next) {
  try {
    const categories = await Category.findAll({
      order: [
        ["id", "ASC"],
        ["id", "DESC"],
      ],
    });
    success(res, "查询分类列表成功", categories);
  } catch (error) {
    failure(res, error);
  }
});

module.exports = router;
