module.exports = (Sequelize, sequelize, DataTypes) => {
  return sequelize.define(
    "notifications",
    {
      ...require("./core")(Sequelize, DataTypes),

      senderId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      recieverId: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      status: {
        type: DataTypes.ENUM("pending", "rejected", "accepted"),
        defaultvalue: "pending",
      },
    },
    { tableName: "notifications" }
  );
};
