const express = require("express");
const { Chapter, Course, User } = require("../models");
const { success, failure } = require("../utils/responses");
const router = express.Router();

/**
 * 获取章节详情
 * GET /chapters/:id
 */
router.get("/:id", async function (req, res, next) {
  try {
    const { id } = req.params;
    // const condition = {
    //   attributes: { exclude: ["CourseId"] },
    //   include: [
    //     {
    //       model: Course,
    //       as: "course",
    //       attributes: ["id", "name"],
    //       include: [
    //         {
    //           model: User,
    //           as: "user",
    //           attributes: ["id", "username", "nickname", "avatar", "company"],
    //         },
    //       ],
    //     },
    //   ],
    // };
    // 查询章节
    const chapter = await Chapter.findByPk(id, { attributes: { exclude: ["CourseId"] } });
    if (!chapter) {
      throw new NotFoundError(`ID:${id}的章节不存在`);
    }
    // 查询章节关联的课程
    const course = await chapter.getCourse({
      attributes: ["id", "name", "content"] ,
    });
    // 查询课程关联的用户
    const user = await course.getUser({
      attributes: ["id", "username", "nickname", "avatar", "company"],
    });

    success(res, "获取章节详情成功", { chapter, course, user });
  } catch (error) {
    failure(res, error);
  }
});

module.exports = router;
