"use strict";
const bcrypt = require("bcryptjs");

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert("Users", [
      {
        username: "admin",
        email: "2216983313@qq.com",
        password: bcrypt.hashSync("123456", 10),
        sex: 1,
        nickname: "超级厉害管理员",
        role: 1,
        avatar:
          "https://gss0.baidu.com/9fo3dSag_xI4khGko9WTAnF6hhy/zhidao/pic/item/0df431adcbef760991873f8129dda3cc7cd99e24.jpg",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        username: "user1",
        email: "user1@qq.com",
        password: bcrypt.hashSync("123456", 10),
        sex: 0,
        nickname: "普通用户1",
        role: 0,
        avatar:
          "https://gss0.baidu.com/9fo3dSag_xI4khGko9WTAnF6hhy/zhidao/pic/item/0df431adcbef760991873f8129dda3cc7cd99e24.jpg",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        username: "user2",
        email: "user2@qq.com",
        password: bcrypt.hashSync("123456", 10),
        sex: 0,
        nickname: "普通用户2",
        role: 0,
        avatar:
          "https://gss0.baidu.com/9fo3dSag_xI4khGko9WTAnF6hhy/zhidao/pic/item/0df431adcbef760991873f8129dda3cc7cd99e24.jpg",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        username: "user3",
        email: "user3@qq.com",
        password: bcrypt.hashSync("123456", 10),
        sex: 0,
        nickname: "普通用户3",
        role: 0,
        avatar:
          "https://gss0.baidu.com/9fo3dSag_xI4khGko9WTAnF6hhy/zhidao/pic/item/0df431adcbef760991873f8129dda3cc7cd99e24.jpg",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("Users", null, {});
  },
};
