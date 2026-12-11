"use strict";
const { Model } = require("sequelize");
const moment = require("moment/moment");
moment.locale("zh-cn");
module.exports = (sequelize, DataTypes) => {
  class Course extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // 关联模型
      models.Course.belongsTo(models.Category, { as: "category" });
      models.Course.belongsTo(models.User, { as: "user" });
      // 一个课程有多个章节
      models.Course.hasMany(models.Chapter, { as: "chapters" });
      // 通过中间表Like进行关联
      models.Course.belongsToMany(models.User, { through: models.Like, foreignKey: 'courseId', as: 'likeUsers' })
    }
  }
  Course.init(
    {
      categoryId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          notNull: {
            msg: "分类不能为空",
          },
          notEmpty: {
            msg: "分类不能为空",
          },
          async isPresent(val) {
            const category = await sequelize.models.Category.findByPk(val);
            if (!category) {
              throw new Error(`ID为:${val}的分类不存在`);
            }
          },
        },
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          notNull: {
            msg: "用户不能为空",
          },
          notEmpty: {
            msg: "用户不能为空",
          },
          async isPresent(val) {
            const user = await sequelize.models.User.findByPk(val);
            if (!user) {
              throw new Error(`ID为:${val}的用户不存在`);
            }
          },
        },
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: {
            msg: "名称不能为空",
          },
          notEmpty: {
            msg: "名称不能为空",
          },
        },
      },
      image: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: {
            msg: "图片不能为空",
          },
          notEmpty: {
            msg: "图片不能为空",
          },
          isUrl: {
            msg: "图片格式不正确",
          },
        },
      },
      recommended: {
        type: DataTypes.BOOLEAN,
      },
      introductory: {
        type: DataTypes.BOOLEAN,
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
      likesCount: {
        type: DataTypes.INTEGER,
      },
      chaptersCount: {
        type: DataTypes.INTEGER,
      },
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
      modelName: "Course",
    },
  );
  return Course;
};
