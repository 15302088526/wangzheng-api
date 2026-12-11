const express = require("express");
const { Course, Category, User } = require("../models");
const { success, failure } = require("../utils/responses");
const router = express.Router();

/**
 * 查询首页数据
 * GET /
 */
router.get("/", async function (req, res, next) {
  try {
    // 推荐课程
    const recommendedCourses = await Course.findAll({
      attributes: { exclude: ["CategoryId", "UserId", "content"] },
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
      ],
      where: {
        recommended: true,
      },
      order: [["id", "ASC"]],
      limit: 10,
    });
    // 人气课程
    const likesCourses = await Course.findAll({
      attributes: { exclude: ["CategoryId", "UserId", "content"] },
      order: [
        ["likesCount", "DESC"],
        ["id", "ASC"],
      ],
      limit: 10,
    });
    // 入门课程
    const introductoryCourses = await Course.findAll({
      attributes: { exclude: ["CategoryId", "UserId", "content"] },
      where: {
        introductory: true,
      },
      order: [["id", "ASC"]],
      limit: 10,
    });
    success(res, "查询首页数据成功", {
      recommendedCourses,
      likesCourses,
      introductoryCourses,
    });
  } catch (error) {
    failure(res, error);
  }
});

module.exports = router;
