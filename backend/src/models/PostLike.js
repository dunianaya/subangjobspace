const { DataTypes, Model } = require('sequelize');
const { getSequelize } = require('../config/db');

class PostLike extends Model {}

const initPostLikeModel = (seqInstance = getSequelize()) => {
  PostLike.init(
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
    },
    {
      sequelize: seqInstance,
      modelName: 'PostLike',
      tableName: 'post_likes',
      timestamps: true,
    }
  );
  return PostLike;
};

initPostLikeModel();

module.exports = { PostLike, initPostLikeModel };

