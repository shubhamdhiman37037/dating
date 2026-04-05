const Models = require("../Models/index");
const Joi = require("joi");
const helpers = require("../helpers/commonHelper");
const validation = require("../helpers/validation");
const response = require("../helpers/responses");
const jwt = require("jsonwebtoken");
require("dotenv").config();
const { raw } = require("express");
const { where } = require("sequelize");

Models.userModel.hasMany(Models.imagesModel, {
  foreignKey: "userId",
});
module.exports = {
  signhUp: async (req, res) => {
    try {
      const schema = Joi.object({
        name: Joi.string().required(),
        email: Joi.string().email().required(),
        countryCode: Joi.number().required(),
        phoneNo: Joi.string().required(),
        location: Joi.string().required(),
        password: Joi.string().required(),
      });
      const payload = await validation.validationJoi(req.body, schema);
      const { email } = payload;
      const emailExist = await Models.userModel.findOne({ where: { email } });
      if (emailExist) {
        return helpers.failed(res, response.failed_msg.emailExist);
      }
      const hashedPassword = await helpers.bcryptData(payload.password, 10);

      const user = await Models.userModel.create({
        name: payload.name,
        email: payload.email,
        countryCode: payload.countryCode,
        phoneNo: payload.phoneNo,
        location: payload.location,
        password: hashedPassword,
      });

      const otp = Math.floor(100000 + Math.random() * 900000);
      await helpers.sendSms(otp);
      user.otp = otp;
      await user.save();

      return helpers.success(res, response.success_msg.registered, user);
    } catch (error) {
      console.log(error);
      return helpers.failed(res, response.error_msg.regUser, error);
    }
  },
  login: async (req, res) => {
    try {
      const schema = Joi.object({
        email: Joi.string().required(),
        password: Joi.string().required(),
        deviceToken: Joi.string().required(),
        deviceType: Joi.string().valid("1", "0").required(),
      });
      const payload = await validation.validationJoi(req.body, schema);
      const { email } = payload;
      const emailExist = await Models.userModel.findOne({ where: { email } });
      if (!emailExist) {
        return helpers.failed(res, response.failed_msg.noAccWEmail);
      }
      const compare = await helpers.comparePassword(
        payload.password,
        emailExist.password
      );
      if (!compare) {
        return helpers.failed(res, response.failed_msg.invalidPassword);
      }
      const token = jwt.sign({ id: emailExist.id }, process.env.SECRET_KEY);
      emailExist.token = token;
      await Models.userModel.update(
        { deviceToken: payload.deviceToken, deviceType: payload.deviceType },
        { where: { email: emailExist.email } }
      );
      return helpers.success(res, response.success_msg.login, token);
    } catch (error) {
      console.log(error);
      return helpers.failed(res, response.error_msg.regUser, error);
    }
  },
  logout: async (req, res) => {
    try {
      const userId = req.user.id;
      // console.log(userId);
      // return;
      if (!userId) {
        return helpers.failed(res, response.failed_msg.userNotFound);
      }
      await Models.userModel.update(
        { deviceToken: null },
        { where: { id: userId } }
      );
      return helpers.success(res, response.success_msg.logout);
    } catch (error) {
      console.log(error);
      return helpers.failed(res, response.error_msg.regUser, error);
    }
  },
  userVerify: async (req, res) => {
    try {
      const schema = Joi.object({
        otp: Joi.number().required(),
      });
      const payload = await validation.validationJoi(req.body, schema);
      const verify = await Models.userModel.findOne({
        where: { otp: payload.otp },
      });

      if (!verify) {
        return helpers.error(res, response.error_msg.otpVerErr);
      }
      verify.otp = null;
      verify.save();
      const token = jwt.sign({ id: verify.id }, process.env.SECRET_KEY);
      verify.token = token;
      return helpers.success(res, response.success_msg.otpVerify, token);
    } catch (error) {
      console.log(error);
      return helpers.error(res, response.error_msg.otpVerErr, error);
    }
  },
  userData: async (req, res) => {
    try {
      const userId = req.user.id;
      // console.log(userId);
      // return;
      if (!userId) {
        return helpers.failed(res, response.failed_msg.userNotFound);
      }
      const schema = Joi.object({
        genderStatus: Joi.string().valid("man", "woman", "other"),
        dateOfBirth: Joi.string().required(),
        intrestedStatus: Joi.string().valid("man", "woman", "other"),
        relationShipStatus: Joi.string().valid(
          "single",
          "together",
          "Married",
          "Divorce",
          "Widowed"
        ),
        lookingStatus: Joi.string().valid(
          "Short-term",
          "Long-term",
          "Marriage"
        ),
        age: Joi.string().valid("20", "30"),
        vaccinatedStatus: Joi.string().valid("yes", "no"),
        kidsStatus: Joi.string().valid("yes", "no"),
      });
      const payload = await validation.validationJoi(req.body, schema);
      const user = await Models.userModel.update(
        { ...payload },
        { where: { id: userId } }
      );
      return helpers.success(res, response.success_msg.registered, user);
    } catch (error) {
      return helpers.failed(res, response.failed_msg.invTok);
    }
  },
  mediaData: async (req, res) => {
    try {
      const userId = req.user.id;

      if (!userId) {
        return helpers.failed(res, response.failed_msg.userNotFound);
      }
      const file = req.files.file;
      // console.log(file);
      // return;
      if (!Array.isArray(file)) {
        file = [file];
      }
      for (const elem of file) {
        let filePath = await helpers.fileUpload(elem);
        let extension = filePath.split(".").pop();
        if (extension == "jpg" || "png") {
          await Models.imagesModel.create({ userId, image: filePath });
        } else {
          await Models.imagesModel.create({ userId, videos: filePath });
        }
      }
      return helpers.success(res, response.success_msg.eventAdd);
    } catch (error) {
      console.log(error);
      return helpers.failed(res, response.failed_msg.userNotFound);
    }
  },
  about: async (req, res) => {
    try {
      const userId = req.user.id;
      if (!userId) {
        return helpers.failed(res, response.failed_msg.userNotFound);
      }
      const schema = Joi.object({
        about: Joi.string().required(),
      });
      const payload = await validation.validationJoi(req.body, schema);
      await Models.userModel.update(
        { about: payload.about },
        { where: { id: userId } }
      );
      return helpers.success(res, response.success_msg.registered);
    } catch (error) {
      console.log(error);
      return helpers.failed(res, response.failed_msg.userNotFound);
    }
  },
  notification: async (req, res) => {
    try {
      const userId = req.user.id;

      if (!userId) {
        return helpers.failed(res, response.failed_msg.userNotFound);
      }
      const schema = Joi.object({
        senderId: Joi.string().required(),
        status: Joi.string()
          .valid("pending", "accepted", "rejected")
          .optional(),
      });
      const payload = await validation.validationJoi(req.body, schema);
      await Models.notificationModel.create({
        senderId: payload.senderId,
        recieverId: userId,
        status: payload.status,
      });
      return helpers.success(res, response.success_msg.notification);
    } catch (error) {
      console.log(error);
      return helpers.failed(res, response.failed_msg.userNotFound);
    }
  },
  report: async (req, res) => {
    try {
      const userId = req.user.id;

      if (!userId) {
        return helpers.failed(res, response.failed_msg.userNotFound);
      }
      const schema = Joi.object({
        reportedTo: Joi.string().required(),
        reason: Joi.string().optional(),
      });
      const payload = await validation.validationJoi(req.body, schema);
      await Models.reportModel.create({
        reportedBy: userId,
        reportedTo: payload.reportedTo,
        reason: payload.reason,
      });
      return helpers.success(res, response.success_msg.report);
    } catch (error) {
      console.log(error);
      return helpers.failed(res, response.failed_msg.userNotFound);
    }
  },
  profileUpdate: async (req, res) => {
    try {
      const userId = req.user.id;

      if (!userId) {
        return helpers.failed(res, response.failed_msg.userNotFound);
      }

      const schema = Joi.object({
        name: Joi.string().required(),
        email: Joi.string().email().required(),
        countryCode: Joi.number().required(),
        phoneNo: Joi.string().required(),
        location: Joi.string().required(),
        dateOfBirth: Joi.string().required(),
        genderStatus: Joi.string().valid("man", "woman", "other").optional(),
        intrestedStatus: Joi.string().valid("man", "woman", "other").optional(),
        relationShipStatus: Joi.string()
          .valid("single", "together", "Married", "Divorce", "Widowed")
          .optional(),
        lookingStatus: Joi.string()
          .valid("Short-term", "Long-term", "Marriage")
          .optional(),
        age: Joi.string().valid("20", "30").optional(),
        vaccinatedStatus: Joi.string().valid("yes", "no").optional(),
        kidsStatus: Joi.string().valid("yes", "no").optional(),
        about: Joi.string().optional(),
        height: Joi.number().optional(),
        bodyType: Joi.string().optional(),
        ethnicity: Joi.string().optional(),
        poltice: Joi.string().valid("yes", "no").optional(),
        education: Joi.string().optional(),
        occupation: Joi.string().optional(),
        language: Joi.string().valid("english", "french").optional(),
        religion: Joi.string().valid("hindu", "muslim").optional(),
        sign: Joi.string().optional(),
      });
      const payload = await validation.validationJoi(req.body, schema);
      const user = await Models.userModel.update(
        { ...payload },
        { where: { id: userId } }
      );
      return helpers.success(res, response.success_msg.updateProfile, user);
    } catch (error) {
      console.log(error);
      return helpers.failed(res, response.failed_msg.userNotFound);
    }
  },
  changePassword: async (req, res) => {
    try {
      const userId = req.user.id;

      if (!userId) {
        return helpers.failed(res, response.failed_msg.userNotFound);
      }
      const schema = Joi.object({
        currentPassword: Joi.string().required(),
        newPassword: Joi.string().required(),
      });
      const payload = await validation.validationJoi(req.body, schema);
      const user = await Models.userModel.findOne({ where: { id: userId } });
      if (!user) {
        return helpers.failed(res, response.failed_msg.userNotFound);
      }

      const compare = await helpers.comparePassword(
        payload.currentPassword,
        user.password
      );

      if (!compare) {
        return helpers.failed(res, response.failed_msg.invalidPassword);
      }
      const password = payload.newPassword;
      const hashedPassword = await helpers.bcryptData(password, 10);
      await Models.userModel.update(
        { password: hashedPassword },
        { where: { id: userId } }
      );
      return helpers.success(res, response.success_msg.passwordChanged);
    } catch (error) {
      console.log(error);
      return helpers.failed(res, response.failed_msg.userNotFound);
    }
  },
  cms: async (req, res) => {
    try {
      const schema = Joi.object({
        type: Joi.number().required(),
        title: Joi.string().required(),
        description: Joi.string().required(),
      });
      const payload = await validation.validationJoi(req.body, schema);
      await Models.cmsModel.create({
        type: payload.type,
        title: payload.title,
        description: payload.description,
      });
      return helpers.success(res, response.success_msg.cms);
    } catch (error) {
      console.log(error);
      return helpers.failed(res, response.failed_msg.userNotFound);
    }
  },
  userDetail: async (req, res) => {
    try {
      const schema = Joi.object({
        userId: Joi.string().required(),
      });
      const payload = await validation.validationJoi(req.body, schema);
      const user = await Models.userModel.findOne({
        where: { id: payload.userId },
        include: [{ model: Models.imagesModel }],
        // raw: true,
        nest: true,
      });
      return helpers.success(res, response.success_msg.userProfile, user);
    } catch (error) {
      console.log(error);
      return helpers.failed(res, response.failed_msg.userNotFound);
    }
  },
};
