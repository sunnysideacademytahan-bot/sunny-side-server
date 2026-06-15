const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const morgan = require("morgan");
require("dotenv").config();

const userRoute = require("./routes/userRoute");
const gradeRoute = require("./routes/gradeRoute");
const studentRoute = require("./routes/studentRoute");
const academicRoute = require("./routes/academicRoute");
const eventRoute = require("./routes/eventRoute");
const videoRoute = require("./routes/videoRoute");
const feeRoute = require("./routes/feeRoute");
const attendanceRoute = require("./routes/attendanceRoute");
const admissionFeeRoute = require("./routes/admissionFeeRoute");
const teacherRoute = require("./routes/teacherRoute");
const parentRoute = require("./routes/parentRoutes");
const promotionRoute = require("./routes/promotionRoutes"); // Add this line

// Import auth middleware
const authMiddleware = require("./middleware/authMiddleware");

const app = express();

app.use(express.json());
app.use(cors());
app.use(morgan("dev"));

app.use("/user", userRoute);

app.use("/grade", authMiddleware, gradeRoute);
app.use("/student", authMiddleware, studentRoute);
app.use("/academic", authMiddleware, academicRoute);
app.use("/event", authMiddleware, eventRoute);
app.use("/video", authMiddleware, videoRoute);
app.use("/fee", authMiddleware, feeRoute);
app.use("/attendance", authMiddleware, attendanceRoute);
app.use("/admission-fee", authMiddleware, admissionFeeRoute);
app.use("/teacher", teacherRoute);
app.use("/api/parent", parentRoute);
app.use("/promotion", authMiddleware, promotionRoute); // Add this line

const PORT = process.env.PORT;

mongoose
  .connect(process.env.MONGO_URL)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server is running on PORT ${PORT} and database connected`);
    });
  })
  .catch((error) => {
    console.log(error);
  });
