const { DataTypes, Model } = require('sequelize');
const { getSequelize } = require('../config/db');

class Application extends Model {}

const initApplicationModel = (seqInstance = getSequelize()) => {
  Application.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      jobId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      applicantName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      applicantEmail: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      applicantPhone: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      coverLetter: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      resumeSnapshot: {
        type: DataTypes.TEXT, // JSON string snapshot of applicant resume
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM('pending', 'reviewing', 'interviewed', 'accepted', 'rejected'),
        defaultValue: 'pending',
      },
      employerNotes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      sequelize: seqInstance,
      modelName: 'Application',
      tableName: 'applications',
      timestamps: true,
    }
  );
  return Application;
};

initApplicationModel();

module.exports = { Application, initApplicationModel };

