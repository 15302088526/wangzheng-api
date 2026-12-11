const express = require("express");
const router = express.Router();
const { User, Course, Like } = require("../models");
const { NotFoundError } = require("../utils/errors");
const { success, failure } = require("../utils/responses");

/**
 * 点赞、取消点赞
 * POST /likes
 */
router.post("/", async function (req, res, next) {
  try {
    const userId = req.userId
    const { courseId } = req.body
    const course = await Course.findByPk(courseId);
    if (!course) {
      throw new NotFoundError('课程不存在')
    }
    // 检查课程之前是否已经点赞
    const like = await Like.findOne({
      where: {
        courseId, userId
      }
    })
    if (!like) {
      await Like.create({ courseId, userId })
      await course.increment('likesCount')
      success(res, '点赞成功')
    } else {
      await like.destroy()
      await course.decrement('likesCount')
      success(res, '取消点赞成功')
    }
  }
  catch (error) {
    failure(res, error);
  }
});

/**
 * 查询用户点赞的课程
 * GET /likes
 */
router.get('/', async function (req, res, next) {
  try {
    const query = req.query
    const currentPage = Math.abs(Number(query.currentPage)) || 1
    const pageSize = Math.abs(Number(query.pageSize)) || 10
    const offset = (currentPage - 1) * pageSize

    // 查询当前用户
    const user = await User.findByPk(req.userId)

    // 查询当前用户点赞的课程
    const courses = await user.getLikeCourses({
      joinTableAttributes: [], // 不查询中间表中的数据
      attributes: { exclude: ['categoryId', 'userId', 'content'] },
      order: [['id', 'DESC']],
      limit: pageSize,
      offset
    })
    // 查询当前用户点赞过的课程总数
    const count = await user.countLikeCourses()
    success(res, '查询用户点赞课程列表成功', {
      courses: courses,
      pagination: {
        total: count,
        pageSize,
        currentPage,
      }
    })
  }
  catch (error) {
    failure(res, error);
  }
})
module.exports = router