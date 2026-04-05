const express = require("express");
require("./config/DBconnect").dbConnect();
require("dotenv").config();
const fileUpload = require("express-fileupload");
const userRouter = require("./routes/userRouter");
const app = express();

app.use(express.json());

app.use(express.urlencoded({ extended: false }));
app.use(express.static("public"));
app.use(
  fileUpload({
    useTempFiles: true,
    tempFileDir: "/tmp/",
  })
);
app.use("/api", userRouter);

app.listen(process.env.PORT, () => {
  console.log(`server is running at Port ${process.env.PORT}`);
});
