const studentModel = require("../models/studentModel");
const { cloudinary } = require("../config/cloudinary");
const stream = require("stream");

// Helper function to upload image to Cloudinary from buffer
const uploadToCloudinary = (buffer, originalname) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "student_photos",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
        transformation: [{ width: 500, height: 500, crop: "limit" }],
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      },
    );

    const bufferStream = new stream.PassThrough();
    bufferStream.end(buffer);
    bufferStream.pipe(uploadStream);
  });
};

// Helper function to get next student ID
const getNextStudentId = async () => {
  const lastStudent = await studentModel.findOne().sort({ studentId: -1 });
  if (!lastStudent || !lastStudent.studentId) {
    return 100001;
  }
  return lastStudent.studentId + 1;
};

exports.createStudent = async (req, res) => {
  try {
    const {
      name,
      password,
      dob,
      gender,
      fatherName,
      motherName,
      contactOne,
      contactTwo,
      address,
    } = req.body;

    const studentId = await getNextStudentId();

    // Handle photo upload if exists
    let photoData = { url: "", publicId: "" };
    if (req.file) {
      try {
        console.log("Uploading photo to Cloudinary...");
        const result = await uploadToCloudinary(
          req.file.buffer,
          req.file.originalname,
        );
        console.log("Cloudinary upload result:", result);
        photoData = {
          url: result.secure_url,
          publicId: result.public_id,
        };
      } catch (uploadError) {
        console.error("Cloudinary upload error:", uploadError);
        // Continue without photo if upload fails
      }
    }

    const newStudent = new studentModel({
      studentId,
      name,
      password,
      dob,
      gender,
      fatherName,
      motherName,
      contactOne,
      contactTwo,
      address,
      photo: photoData,
    });

    await newStudent.save();

    res.status(201).json({
      success: true,
      message: "Student is created",
      student: newStudent,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error creating student",
      error: error.message,
    });
  }
};

exports.getAllStudents = async (req, res) => {
  try {
    const students = await studentModel.find({}).sort({ studentId: 1 });
    res.json(students);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Error fetching students",
      error: error.message,
    });
  }
};

exports.updateStudent = async (req, res) => {
  try {
    const {
      name,
      password,
      dob,
      gender,
      fatherName,
      motherName,
      contactOne,
      contactTwo,
      address,
    } = req.body;

    const student = await studentModel.findById(req.params.id);

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    // Handle photo upload if exists
    let photoData = student.photo;
    if (req.file) {
      // Delete old photo from Cloudinary if exists
      if (student.photo && student.photo.publicId) {
        try {
          await cloudinary.uploader.destroy(student.photo.publicId);
        } catch (deleteError) {
          console.error("Error deleting old photo:", deleteError);
        }
      }

      // Upload new photo
      try {
        const result = await uploadToCloudinary(
          req.file.buffer,
          req.file.originalname,
        );
        photoData = {
          url: result.secure_url,
          publicId: result.public_id,
        };
      } catch (uploadError) {
        console.error("Cloudinary upload error:", uploadError);
      }
    }

    student.name = name;
    student.password = password;
    student.dob = dob;
    student.gender = gender;
    student.fatherName = fatherName;
    student.motherName = motherName;
    student.contactOne = contactOne;
    student.contactTwo = contactTwo;
    student.address = address;
    student.photo = photoData;

    await student.save();
    res.json({ message: "Student is updated", student });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Error updating student",
      error: error.message,
    });
  }
};

exports.deleteStudent = async (req, res) => {
  try {
    const student = await studentModel.findById(req.params.id);

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    // Delete photo from Cloudinary if exists
    if (student.photo && student.photo.publicId) {
      try {
        await cloudinary.uploader.destroy(student.photo.publicId);
      } catch (deleteError) {
        console.error("Error deleting photo:", deleteError);
      }
    }

    await studentModel.findByIdAndDelete(req.params.id);
    res.json({ message: "Student is deleted" });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Error deleting student",
      error: error.message,
    });
  }
};

exports.getStudentById = async (req, res) => {
  try {
    const student = await studentModel.findById(req.params.id);

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json(student);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Error fetching student",
      error: error.message,
    });
  }
};

// Update student status (Active/Inactive/Transferred/Graduated)
exports.updateStudentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, transferDate, transferReason, transferredToSchool } =
      req.body;

    const student = await studentModel.findById(id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    student.status = status;

    if (status === "Inactive" || status === "Transferred") {
      student.transferDate =
        transferDate || new Date().toISOString().split("T")[0];
      student.transferReason = transferReason || "";
      if (transferredToSchool) {
        student.transferredToSchool = transferredToSchool;
      }
    } else {
      // Clear transfer info if reactivated
      student.transferDate = "";
      student.transferReason = "";
      student.transferredToSchool = "";
    }

    await student.save();

    res.json({
      success: true,
      message: `Student status updated to ${status}`,
      data: student,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error updating student status",
      error: error.message,
    });
  }
};

// Get all students (with optional status filter)
exports.getAllStudentsWithStatus = async (req, res) => {
  try {
    const { status } = req.query;
    let query = {};

    if (status && status !== "all") {
      query.status = status;
    }

    const students = await studentModel.find(query).sort({ studentId: 1 });
    res.json(students);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Error fetching students",
      error: error.message,
    });
  }
};

// Get student statistics by status
exports.getStudentStats = async (req, res) => {
  try {
    const totalActive = await studentModel.countDocuments({ status: "Active" });
    const totalInactive = await studentModel.countDocuments({
      status: "Inactive",
    });
    const totalTransferred = await studentModel.countDocuments({
      status: "Transferred",
    });
    const totalGraduated = await studentModel.countDocuments({
      status: "Graduated",
    });
    const totalStudents = await studentModel.countDocuments();

    res.json({
      success: true,
      data: {
        totalStudents,
        active: totalActive,
        inactive: totalInactive,
        transferred: totalTransferred,
        graduated: totalGraduated,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error fetching student statistics",
      error: error.message,
    });
  }
};
