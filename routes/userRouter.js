const express = require("express");

const router = express.Router();

const userController = require("../controllers/userController");

const auhenticate = require("../middlewares/authMiddleware");

router.post("/signUp", userController.signhUp);
router.post("/otpVerify", userController.userVerify);
router.post("/userData", auhenticate.authenticate, userController.userData);
router.post("/mediaData", auhenticate.authenticate, userController.mediaData);
router.post("/about", auhenticate.authenticate, userController.about);
router.post(
  "/notification",
  auhenticate.authenticate,
  userController.notification
);
router.post("/report", auhenticate.authenticate, userController.report);
router.put(
  "/updateProfile",
  auhenticate.authenticate,
  userController.profileUpdate
);
router.put(
  "/changePassword",
  auhenticate.authenticate,
  userController.changePassword
);
router.post("/login", userController.login);
router.get("/logout", auhenticate.authenticate, userController.logout);
router.post("/cms", userController.cms);
router.post("/getData", userController.userDetail);
module.exports = router;
