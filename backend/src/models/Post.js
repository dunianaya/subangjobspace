const { DataTypes, Model } = require('sequelize');
const { getSequelize } = require('../config/db');

class Post extends Model {}

const initPostModel = (seqInstance = getSequelize()) => {
  Post.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      postType: {
        type: DataTypes.ENUM('open_to_work', 'job_announcement', 'general'),
        defaultValue: 'general',
      },
      title: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      content: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      tags: {
        type: DataTypes.STRING,
        allowNull: true, // e.g. "Operator Produksi, Subang, Fresh Graduate"
      },
      linkedJobId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      likesCount: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      commentsCount: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      status: {
        type: DataTypes.ENUM('active', 'flagged', 'removed'),
        defaultValue: 'active',
      },
    },
    {
      sequelize: seqInstance,
      modelName: 'Post',
      tableName: 'posts',
      timestamps: true,
    }
  );
  return Post;
};

initPostModel();

module.exports = { Post, initPostModel };

