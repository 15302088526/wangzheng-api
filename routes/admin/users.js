const express = require("express");
const router = express.Router();
const { User } = require("../../models");
const { Op } = require("sequelize");
const { NotFoundError } = require("../../utils/errors");
const { success, failure } = require("../../utils/responses");

/**
 * 获取用户列表
 * GET /admin/users
 */
router.get("/", async function (req, res) {
  try {
    const query = req.query;
    const currentPage = Math.abs(Number(query.currentPage)) || 1;
    const pageSize = Math.abs(Number(query.pageSize)) || 10;
    const offset = (currentPage - 1) * pageSize;

    const condition = {
      where: {},
      order: [["id", "ASC"]],
      offset,
      limit: pageSize,
    };

    if (query.email) {
      condition.where.email = {
        [Op.like]: `%${query.email}%`,
      };
    }
    if (query.username) {
      condition.where.username = {
        [Op.like]: `%${query.username}%`,
      };
    }
    if (query.nickname) {
      condition.where.nickname = {
        [Op.like]: `%${query.nickname}%`,
      };
    }
    if (query.role) {
      condition.where.role = {
        [Op.eq]: Math.abs(Number(query.role)) || 0,
      };
    }

    const { count, rows } = await User.findAndCountAll(condition);
    success(res, "查询用户列表成功", {
      users: rows,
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
 * 查询用户详情
 * GET /admin/users/:id
 */
router.get("/:id", async function (req, res) {
  try {
    const user = await getUser(req);
    success(res, "查询用户详情成功", user);
  } catch (error) {
    failure(res, error);
  }
});

/**
 * 创建用户
 * POST /admin/users
 */
router.post("/", async function (req, res) {
  try {
    const body = filterBody(req);
    const user = await User.create(body);
    success(res, "创建用户成功", user, 201);
  } catch (error) {
    failure(res, error);
  }
});

/**
 * 删除用户
 * DELETE /admin/users/:id
 */
router.delete("/:id", async function (req, res) {
  try {
    const user = await getUser(req);
    await user.destroy();
    success(res, "删除用户成功");
  } catch (error) {
    failure(res, error);
  }
});

/**
 * 更新用户
 * PUT /admin/users/:id
 */
router.put("/:id", async function (req, res) {
  try {
    const user = await getUser(req);
    const body = filterBody(req);
    await user.update(body);
    success(res, "更新用户成功", user);
  } catch (error) {
    failure(res, error);
  }
});

/**
 * 公共方法：查询当前用户，不存在则抛出 NotFoundError
 * @param {*} req
 * @returns {Promise<User>}
 */
async function getUser(req) {
  const { id } = req.params;
  const user = await User.findByPk(id);
  if (!user) {
    throw new NotFoundError(`ID为${id}的用户未找到`);
  }
  return user;
}

/**
 * 过滤请求体中的数据
 * @param {*} req
 * @returns {{ email: string, username: string, nickname: string, password: string, sex: number, company: string, introduce: string, role: number, avatar: string }}
 */
function filterBody(req) {
  return {
    email: req.body.email,
    username: req.body.username,
    nickname: req.body.nickname,
    password: req.body.password,
    sex: Math.abs(Number(req.body.sex)) || 0,
    company: req.body.company,
    introduce: req.body.introduce,
    role: Math.abs(Number(req.body.role)) || 0,
    avatar: req.body.avatar,
  };
}

module.exports = router;
