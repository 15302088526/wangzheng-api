"use strict";
const { Model } = require("sequelize");
const moment = require("moment/moment");
moment.locale("zh-cn");
module.exports = (sequelize, DataTypes) => {
  class Chapter extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      models.Chapter.belongsTo(models.Course, {
        as: "course",
        foreignKey: "courseId",
      });
    }
  }
  Chapter.init(
    {
      courseId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          notNull: {
            msg: "课程ID不能为空",
          },
          notEmpty: {
            msg: "课程ID不能为空",
          },
          async isPresent(val) {
            const course = await sequelize.models.Course.findByPk(val);
            if (!course) {
              throw new Error(`ID为:${val}的课程不存在`);
            }
          },
        },
      },
      title: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: {
            msg: "课程标题不能为空",
          },
          notEmpty: {
            msg: "课程标题不能为空",
          },
          len: {
            args: [2, 45],
            msg: "标题长度需要在2-45个字符之间",
          },
          async isUnique(value) {
            const chapter = await Chapter.findOne({ where: { title: value } });
            if (chapter) {
              throw new Error("标题已存在，请选择其他标题");
            }
          },
        },
      },
      content: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
          notNull: {
            msg: "内容不能为空",
          },
          notEmpty: {
            msg: "内容不能为空",
          },
        },
      },
      video: DataTypes.STRING,
      rank: DataTypes.INTEGER,
      createdAt: {
        type: DataTypes.DATE,
        get() {
          return moment(this.getDataValue("createdAt")).format("LL");
        },
      },
      updatedAt: {
        type: DataTypes.DATE,
        get() {
          return moment(this.getDataValue("updatedAt")).format("LL");
        },
      },
    },
    {
      sequelize,
      modelName: "Chapter",
    },
  );
  return Chapter;
};
