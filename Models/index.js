const Sequelize = require("sequelize");
const sequelize = require("../config/DBconnect").sequelize;
module.exports = {
  userModel: require("../Models/userModel")(
    Sequelize,
    sequelize,
    Sequelize.DataTypes
  ),
  imagesModel: require("../Models/imagesModel")(
    Sequelize,
    sequelize,
    Sequelize.DataTypes
  ),
  notificationModel: require("../Models/notificationModel")(
    Sequelize,
    sequelize,
    Sequelize.DataTypes
  ),
  reportModel: require("../Models/reportModel")(
    Sequelize,
    sequelize,
    Sequelize.DataTypes
  ),
  cmsModel: require("../Models/cmsModel")(
    Sequelize,
    sequelize,
    Sequelize.DataTypes
  ),
};
