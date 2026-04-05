const path = require("path");
const { v4: uuid } = require("uuid");

const nodemailer = require("nodemailer");
const bcrypt = require("bcrypt");
require("dotenv").config();
const twilio = require("twilio");
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;
const client = new twilio(accountSid, authToken);
// const emailTamplate = require("./emailTemplate/forgetPassword");

module.exports = {
  success: async (res, message, body = {}) => {
    try {
      return res.status(200).json({
        success: true,
        code: 200,
        message: message,
        body: body,
      });
    } catch (error) {
      console.log(error);
      throw error;
    }
  },

  failed: async (res, msg, body = {}) => {
    try {
      return res.status(400).json({
        success: false,
        message: msg,
        code: 400,
        body: {},
      });
    } catch (error) {
      console.log(error);
      throw error;
    }
  },

  error: async (res, msg, body = {}) => {
    try {
      return res.status(500).json({
        success: false,
        message: msg,
        code: 500,
        body: {},
      });
    } catch (error) {
      console.log(error);
      throw error;
    }
  },

  fileUpload: async (file, folder = "images") => {
    try {
      if (!file || !file.name) {
        console.error("File is missing or invalid:", file);
        return null;
      }

      let fileExtension = file.name.split(".").pop();
      const name = uuid() + "." + fileExtension;
      const filePath = path.join(__dirname, "..", "public", folder, name);

      await file.mv(filePath); // .mv supports promises if you await it

      return `/images/${name}`;
    } catch (error) {
      console.error("Error during file upload:", error);
      return null;
    }
  },

  bcryptData: async (newPassword, salt) => {
    try {
      // Ensure `salt` is a number if passed as a string
      const saltRounds = typeof salt === "string" ? parseInt(salt, 10) : salt;

      // Hash the password using the salt rounds
      return await bcrypt.hash(newPassword, saltRounds);
    } catch (error) {
      console.log("bcrypt User error", error);
      throw error;
    }
  },

  randomStringGenerate: async (req, res) => {
    try {
      return crypto.randomBytes(32).toString("hex");
    } catch (error) {
      console.log("randomString generate error", error);
      throw error;
    }
  },

  //

  mailSender: async (mail) => {
    try {
      let Mail_SMTPAuth = true;
      let Mail_Username = process.env.MAIL;
      let Mail_Password = process.env.PASS;
      let Mail_SMTPSecure = "";
      let Mail_Port = process.env.MAILPORT;
      let Mail_host = process.env.MAILHOST;

      const transport = nodemailer.createTransport({
        host: Mail_host,
        port: Mail_Port,
        auth: {
          user: Mail_Username,
          pass: Mail_Password,
        },
        secure: false,
      });
      console.log(transport, ">>>>>>>>>>transport");

      const mailOptions = {
        from: Mail_Username,
        to: mail.email,
        subject: mail.subject,
        html: mail.emailTemplate,
      };

      transport.sendMail(mailOptions, (err, info) => {
        if (err) {
          console.log(err, "err==>");
          return err;
        }
        if (info) {
          console.log(info, "info");
          return info;
        }
      });
    } catch (error) {
      console.log("error while sending mail", error);
      return error;
    }
  },
  comparePassword: async (password, hashedPassword) => {
    const bcrypt = require("bcrypt");
    return await bcrypt.compare(password, hashedPassword);
  },
  sendSms: async (otp) => {
    try {
      const message = await client.messages.create({
        body: `Your OTP code is: ${otp}`,
        from: twilioPhoneNumber,
        to: "+917056737037",
      });
      console.log(`Message SID: ${message.sid}`);
    } catch (error) {
      console.error("Error sending SMS:", error);
    }
  },
};
