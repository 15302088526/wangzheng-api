"use strict";
const { Model } = require("sequelize");
const bcrypt = require("bcryptjs");
module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // 一个用户可能有多个课程
      models.User.hasMany(models.Course, { as: "courses" });
      // 通过中间表Like进行关联
      models.User.belongsToMany(models.Course, { through: models.Like, foreignKey: 'userId', as: 'likeCourses' })
    }
  }
  User.init(
    {
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: {
            msg: "邮箱不能为空",
          },
          notEmpty: {
            msg: "邮箱不能为空",
          },
          async isUnique(value) {
            const user = await User.findOne({ where: { email: value } });
            if (user) {
              throw new Error("邮箱已存在，请选择其他邮箱");
            }
          },
        },
      },
      username: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: {
            msg: "用户名不能为空",
          },
          notEmpty: {
            msg: "用户名不能为空",
          },
          len: {
            args: [2, 45],
            msg: "用户名长度需要在2-45个字符之间",
          },
          async isUnique(value) {
            const user = await User.findOne({ where: { username: value } });
            if (user) {
              throw new Error("用户名已存在，请选择其他用户名");
            }
          },
        },
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: {
            msg: "密码必须填写",
          },
          notEmpty: {
            msg: "密码不能为空",
          },
        },
        set(val) {
          if (val && val.length >= 6 && val.length <= 20) {
            this.setDataValue("password", bcrypt.hashSync(val, 10));
          } else {
            throw new Error("密码长度需要在6-20个字符之间");
          }
        },
      },
      nickname: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: {
            msg: "昵称不能为空",
          },
          notEmpty: {
            msg: "昵称不能为空",
          },
        },
      },
      sex: {
        type: DataTypes.TINYINT,
        allowNull: false,
        validate: {
          notNull: {
            msg: "性别不能为空",
          },
          notEmpty: {
            msg: "性别不能为空",
          },
          isIn: {
            args: [[0, 1]],
            msg: "性别只能是0或1",
          },
        },
      },
      company: DataTypes.STRING,
      introduce: DataTypes.TEXT,
      role: {
        type: DataTypes.TINYINT,
        allowNull: false,
        validate: {
          notNull: {
            msg: "角色不能为空",
          },
          notEmpty: {
            msg: "角色不能为空",
          },
          isIn: {
            args: [[0, 100]],
            msg: "角色只能是0或100",
          },
        },
      },
      avatar: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: {
            msg: "头像不能为空",
          },
          notEmpty: {
            msg: "头像不能为空",
          },
          isUrl: {
            msg: "头像必须是URL",
          },
        },
      },
    },
    {
      sequelize,
      modelName: "User",
    },
  );
  return User;
};
