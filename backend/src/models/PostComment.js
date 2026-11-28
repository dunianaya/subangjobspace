const { DataTypes, Model } = require('sequelize');
const { getSequelize } = require('../config/db');

class PostComment extends Model {}

const initPostCommentModel = (seqInstance = getSequelize()) => {
  PostComment.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      postId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      content: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
    },
    {
      sequelize: seqInstance,
      modelName: 'PostComment',
      tableName: 'post_comments',
      timestamps: true,
    }
  );
  return PostComment;
};

initPostCommentModel();

module.exports = { PostComment, initPostCommentModel };

