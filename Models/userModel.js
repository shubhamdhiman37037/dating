module.exports = (Sequelize, sequelize, DataTypes) => {
  return sequelize.define(
    "users",
    {
      ...require("./core")(Sequelize, DataTypes),

      name: {
        type: DataTypes.STRING(50),
        defaultValue: null,
      },

      email: {
        type: DataTypes.STRING(100),
        defaultValue: null,
      },
      countryCode: {
        type: DataTypes.INTEGER,
        defaultValue: null,
      },
      phoneNo: {
        type: DataTypes.STRING(50),
        defaultValue: null,
      },
      location: {
        type: DataTypes.STRING(100),
        defaultValue: null,
      },
      otp: {
        type: DataTypes.INTEGER,
        defaultValue: null,
      },
      dateOfBirth: {
        type: DataTypes.DATEONLY,
        defaultValue: null,
      },
      genderStatus: {
        type: DataTypes.ENUM("man", "woman", "other"),
        defaultValue: "man",
      },
      intrestedStatus: {
        type: DataTypes.ENUM("man", "woman", "other"),
        defaultValue: "woman",
      },
      relationShipStatus: {
        type: DataTypes.ENUM(
          "single",
          "together",
          "Married",
          "Divorce",
          "Widowed"
        ),
        defaultValue: "together",
      },
      lookingStatus: {
        type: DataTypes.ENUM("Short-term", "Long-term", "Marriage"),
        defaultValue: "Short-term",
      },
      age: {
        type: DataTypes.ENUM("20", "30"),
        defaultValue: "30",
      },
      vaccinatedStatus: {
        type: DataTypes.ENUM("yes", "no"),
        defaultValue: "yes",
      },
      kidsStatus: {
        type: DataTypes.ENUM("yes", "no"),
        defaultValue: "yes",
      },
      deviceType: {
        type: DataTypes.ENUM("1", "2"),
        defaultValue: "1",
      },
      deviceToken: {
        type: DataTypes.STRING(200),
        defaultValue: "12345",
      },
      about: {
        type: DataTypes.STRING(200),
        defaultValue: null,
      },
      height: {
        type: DataTypes.INTEGER,
        defaultValue: null,
      },
      bodyType: {
        type: DataTypes.STRING(100),
        defaultValue: null,
      },
      ethnicity: {
        type: DataTypes.STRING(100),
        defaultValue: null,
      },
      poltice: {
        type: DataTypes.ENUM("yes", "no"),
        defaultValue: "no",
      },
      education: {
        type: DataTypes.STRING(200),
        defaultValue: null,
      },
      occupation: {
        type: DataTypes.STRING(50),
        defaultValue: null,
      },
      language: {
        type: DataTypes.ENUM("english", "french"),
        defaultValue: "english",
      },
      religion: {
        type: DataTypes.ENUM("hindu", "muslim"),
        defaultValue: "hindu",
      },
      sign: {
        type: DataTypes.STRING(200),
        defaultValue: null,
      },
      password: {
        type: DataTypes.STRING(150),
        defaultValue: null,
      },
    },
    { tableName: "users" }
  );
};
