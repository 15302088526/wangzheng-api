"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert("Courses", [
      {
        categoryId: 1,
        userId: 45,
        name: "CSS入门",
        image:
          "https://gss0.baidu.com/9fo3dSag_xI4khGko9WTAnF6hhy/zhidao/pic/item/0df431adcbef760991873f8129dda3cc7cd99e24.jpg",
        recommended: true,
        introductory: true,
        content: "CSS入门课程内容",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        categoryId: 2,
        userId: 45,
        name: "Node.js项目实践",
        image:
          "https://gss0.baidu.com/9fo3dSag_xI4khGko9WTAnF6hhy/zhidao/pic/item/0df431adcbef760991873f8129dda3cc7cd99e24.jpg",
        recommended: true,
        introductory: true,
        content: "Node.js项目实践课程内容",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("Courses", null, {});
  },
};
