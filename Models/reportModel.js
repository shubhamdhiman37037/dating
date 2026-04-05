const { toDefaultValue } = require("sequelize/lib/utils");

module.exports = (Sequelize, sequelize, DataTypes) => {
  return sequelize.define(
    "reporteds",
    {
      ...require("./core")(Sequelize, DataTypes),

      reportedBy: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      reportedTo: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      reason: {
        type: DataTypes.STRING,
        defaultvalue: null,
      },
    },
    { tableName: "reporteds" }
  );
};
