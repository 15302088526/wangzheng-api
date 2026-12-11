const express = require("express");
const router = express.Router();
const { Course, Category, User, Chapter } = require("../../models");
const { Op } = require("sequelize");
const { NotFoundError, BadRequestError } = require("../../utils/errors");
const { success, failure } = require("../../utils/responses");

/**
 * 获取课程列表
 * GET /admin/courses
 */
router.get("/", async function (req, res) {
  try {
    const query = req.query;
    const currentPage = Math.abs(Number(query.currentPage)) || 1;
    const pageSize = Math.abs(Number(query.pageSize)) || 10;
    const offset = (currentPage - 1) * pageSize;

    const condition = {
      ...getCondition(),
      order: [["id", "DESC"]],
      offset,
      limit: pageSize,
    };

    if (query.name) {
      condition.where.name = {
        [Op.like]: `%${query.name}%`,
      };
    }
    if (query.content) {
      condition.where.content = {
        [Op.like]: `%${query.content}%`,
      };
    }
    if (query.recommended) {
      condition.where.recommended = {
        [Op.eq]: query.recommended === "true",
      };
    }
    if (query.introductory) {
      condition.where.introductory = {
        [Op.eq]: query.introductory === "true",
      };
    }

    const { count, rows } = await Course.findAndCountAll(condition);
    success(res, "查询课程列表成功", {
      courses: rows,
      pagination: {
        total: count,
        pageSize,
        currentPage,
      },
    });
  } catch (error) {
    failure(res, error);
  }
});

/**
 * 查询课程详情
 * GET /admin/courses/:id
 */
router.get("/:id", async function (req, res) {
  try {
    const course = await getCourse(req);
    success(res, "查询课程详情成功", course);
  } catch (error) {
    failure(res, error);
  }
});

/**
 * 创建课程
 * POST /admin/courses
 */
router.post("/", async function (req, res) {
  try {
    const body = filterBody(req);
    body.userId = req.user.id;
    const course = await Course.create(body);
    success(res, "创建课程成功", course, 201);
  } catch (error) {
    failure(res, error);
  }
});

/**
 * 删除课程
 * DELETE /admin/courses/:id
 */
router.delete("/:id", async function (req, res) {
  try {
    const course = await getCourse(req);
    const count = await Chapter.count({ where: { courseId: req.params.id } });
    if (count > 0) {
      throw new BadRequestError("课程下有章节，不能删除");
    }
    await course.destroy();
    success(res, "删除课程成功");
  } catch (error) {
    failure(res, error);
  }
});

/**
 * 更新课程
 * PUT /admin/courses/:id
 */
router.put("/:id", async function (req, res) {
  try {
    const course = await getCourse(req);
    const body = filterBody(req);
    body.userId = req.user.id;
    await course.update(body);
    success(res, "更新课程成功", course);
  } catch (error) {
    failure(res, error);
  }
});

/**
 * 公共方法：查询当前课程，不存在则抛出 NotFoundError
 * @param {*} req
 * @returns {Promise<Course>}
 */
async function getCourse(req) {
  const { id } = req.params;
  const condition = getCondition();
  const course = await Course.findByPk(id, condition);
  if (!course) {
    throw new NotFoundError(`ID为${id}的课程未找到`);
  }
  return course;
}

/**
 * 过滤请求体中的数据
 * @param {*} req
 * @returns {{ categoryId: number, userId: number, name: string, image: string, recommended: boolean, introductory: boolean, content: string }}
 */
function filterBody(req) {
  return {
    categoryId: req.body.categoryId,
    name: req.body.name,
    image: req.body.image,
    recommended: req.body.recommended,
    introductory: req.body.introductory,
    content: req.body.content,
    likesCount: req.body.likesCount,
    chaptersCount: req.body.chaptersCount,
  };
}

/**
 * 关联数据查询
 * @returns {Object}
 */

function getCondition() {
  const condition = {
    // 需要过滤掉不显示的字段
    attributes: { exclude: ["CategoryId", "UserId"] },
    // 关联查询的字段
    include: [
      {
        model: Category,
        as: "category",
        attributes: ["id", "name"],
      },
      {
        model: User,
        as: "user",
        attributes: ["id", "username", "avatar"],
      },
    ],
  };
  return condition;
}

module.exports = router;
