const teacherModel = require("../models/teacherModel");
const { cloudinary } = require("../config/cloudinary");
const bcrypt = require("bcryptjs");
const stream = require("stream");

// Helper function to upload image to Cloudinary from buffer
const uploadToCloudinary = (buffer, originalname) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "teacher_photos",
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

// Helper function to get next teacher ID
const getNextTeacherId = async () => {
  const lastTeacher = await teacherModel.findOne().sort({ teacherId: -1 });
  if (!lastTeacher || !lastTeacher.teacherId) {
    return "TCH001";
  }
  const lastId = lastTeacher.teacherId;
  const num = parseInt(lastId.substring(3)) + 1;
  return `TCH${num.toString().padStart(3, "0")}`;
};

// Create teacher
exports.createTeacher = async (req, res) => {
  try {
    console.log("Request body:", req.body);
    console.log("Request file:", req.file);

    const {
      name,
      email,
      password,
      contact,
      alternateContact,
      address,
      qualification,
      specialization,
      experience,
      joiningDate,
      gender,
      assignedGrades,
      status,
      salary,
      bankAccount,
      notes,
    } = req.body;

    // Check if email already exists
    const existingTeacher = await teacherModel.findOne({ email });
    if (existingTeacher) {
      return res.status(400).json({
        success: false,
        message: "Teacher with this email already exists",
      });
    }

    const teacherId = await getNextTeacherId();

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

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
      }
    }

    const newTeacher = new teacherModel({
      teacherId,
      name,
      email,
      password: hashedPassword,
      contact,
      alternateContact: alternateContact || "",
      address: address || "",
      qualification: qualification || "",
      specialization: specialization || "",
      experience: experience || "",
      joiningDate: joiningDate || "",
      gender: gender || "Male",
      assignedGrades: assignedGrades ? JSON.parse(assignedGrades) : [],
      photo: photoData,
      status: status || "Active",
      salary: salary || 0,
      bankAccount: bankAccount || "",
      notes: notes || "",
    });

    await newTeacher.save();

    res.status(201).json({
      success: true,
      message: "Teacher created successfully",
      teacher: newTeacher,
    });
  } catch (error) {
    console.log("Error creating teacher:", error);
    res.status(500).json({
      success: false,
      message: "Error creating teacher",
      error: error.message,
    });
  }
};

// Get all teachers (public)
exports.getAllTeachers = async (req, res) => {
  try {
    const teachers = await teacherModel
      .find({})
      .populate("assignedGrades.gradeId", "name")
      .sort({ createdAt: -1 });
    res.json({
      success: true,
      data: teachers,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error fetching teachers",
      error: error.message,
    });
  }
};

// Get teacher by ID (public)
exports.getTeacherById = async (req, res) => {
  try {
    const teacher = await teacherModel
      .findById(req.params.id)
      .populate("assignedGrades.gradeId", "name");

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: "Teacher not found",
      });
    }

    res.json({
      success: true,
      data: teacher,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error fetching teacher",
      error: error.message,
    });
  }
};

// Update teacher (protected)
exports.updateTeacher = async (req, res) => {
  try {
    const {
      name,
      email,
      contact,
      alternateContact,
      address,
      qualification,
      specialization,
      experience,
      joiningDate,
      gender,
      assignedGrades,
      status,
      salary,
      bankAccount,
      notes,
    } = req.body;

    const teacher = await teacherModel.findById(req.params.id);

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: "Teacher not found",
      });
    }

    // Check email uniqueness if email is being changed
    if (email !== teacher.email) {
      const existingTeacher = await teacherModel.findOne({ email });
      if (existingTeacher) {
        return res.status(400).json({
          success: false,
          message: "Teacher with this email already exists",
        });
      }
    }

    // Handle photo upload if exists
    let photoData = teacher.photo;
    if (req.file) {
      // Delete old photo from Cloudinary if exists
      if (teacher.photo && teacher.photo.publicId) {
        try {
          await cloudinary.uploader.destroy(teacher.photo.publicId);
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

    teacher.name = name;
    teacher.email = email;
    teacher.contact = contact;
    teacher.alternateContact = alternateContact || "";
    teacher.address = address || "";
    teacher.qualification = qualification || "";
    teacher.specialization = specialization || "";
    teacher.experience = experience || "";
    teacher.joiningDate = joiningDate || "";
    teacher.gender = gender;
    teacher.assignedGrades = assignedGrades ? JSON.parse(assignedGrades) : [];
    teacher.photo = photoData;
    teacher.status = status;
    teacher.salary = salary || 0;
    teacher.bankAccount = bankAccount || "";
    teacher.notes = notes || "";

    await teacher.save();

    res.json({
      success: true,
      message: "Teacher updated successfully",
      teacher,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error updating teacher",
      error: error.message,
    });
  }
};

// Delete teacher (protected)
exports.deleteTeacher = async (req, res) => {
  try {
    const teacher = await teacherModel.findById(req.params.id);

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: "Teacher not found",
      });
    }

    // Delete photo from Cloudinary if exists
    if (teacher.photo && teacher.photo.publicId) {
      try {
        await cloudinary.uploader.destroy(teacher.photo.publicId);
      } catch (deleteError) {
        console.error("Error deleting photo:", deleteError);
      }
    }

    await teacherModel.findByIdAndDelete(req.params.id);
    res.json({
      success: true,
      message: "Teacher deleted successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error deleting teacher",
      error: error.message,
    });
  }
};

// Change password (protected)
exports.changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const teacher = await teacherModel.findById(req.params.id);

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: "Teacher not found",
      });
    }

    const isPasswordValid = await bcrypt.compare(oldPassword, teacher.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Old password is incorrect",
      });
    }

    teacher.password = await bcrypt.hash(newPassword, 10);
    await teacher.save();

    res.json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error changing password",
      error: error.message,
    });
  }
};
