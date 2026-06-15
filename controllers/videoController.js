const videoModel = require("../models/videoModel");

// Helper function to extract YouTube Video ID
const getYouTubeId = (url) => {
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([^&]+)/,
    /(?:youtu\.be\/)([^?]+)/,
    /(?:youtube\.com\/embed\/)([^/]+)/,
    /(?:youtube\.com\/v\/)([^/]+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
};

// Helper function to get YouTube thumbnail
const getYouTubeThumbnail = (videoId) => {
  return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
};

// Create a new video post
exports.createVideo = async (req, res) => {
  try {
    const { title, description, youtubeUrl, category, tags, status } = req.body;

    // Extract YouTube video ID
    const videoId = getYouTubeId(youtubeUrl);
    if (!videoId) {
      return res.status(400).json({
        success: false,
        message: "Invalid YouTube URL",
      });
    }

    // Get thumbnail
    const thumbnail = getYouTubeThumbnail(videoId);

    const newVideo = new videoModel({
      title,
      description,
      youtubeUrl,
      thumbnail,
      category: category || "other",
      tags: tags || [],
      status: status || "published",
      postedBy: "admin",
    });

    await newVideo.save();

    res.status(201).json({
      success: true,
      message: "Video posted successfully",
      data: newVideo,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error creating video post",
      error: error.message,
    });
  }
};

// Get all videos
exports.getAllVideos = async (req, res) => {
  try {
    const { category, status, search } = req.query;
    let query = {};

    if (category && category !== "all") {
      query.category = category;
    }
    if (status) {
      query.status = status;
    }
    if (search) {
      query.title = { $regex: search, $options: "i" };
    }

    const videos = await videoModel.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: videos.length,
      data: videos,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error fetching videos",
      error: error.message,
    });
  }
};

// Get single video by ID
exports.getVideoById = async (req, res) => {
  try {
    const video = await videoModel.findById(req.params.id);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: "Video not found",
      });
    }

    // Increment views
    video.views += 1;
    await video.save();

    res.status(200).json({
      success: true,
      data: video,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error fetching video",
      error: error.message,
    });
  }
};

// Update video
exports.updateVideo = async (req, res) => {
  try {
    const { title, description, youtubeUrl, category, tags, status } = req.body;

    const video = await videoModel.findById(req.params.id);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: "Video not found",
      });
    }

    let updateData = {
      title: title || video.title,
      description: description || video.description,
      category: category || video.category,
      tags: tags || video.tags,
      status: status || video.status,
    };

    // If YouTube URL is being updated, extract new video ID and thumbnail
    if (youtubeUrl && youtubeUrl !== video.youtubeUrl) {
      const videoId = getYouTubeId(youtubeUrl);
      if (!videoId) {
        return res.status(400).json({
          success: false,
          message: "Invalid YouTube URL",
        });
      }
      updateData.youtubeUrl = youtubeUrl;
      updateData.thumbnail = getYouTubeThumbnail(videoId);
    }

    const updatedVideo = await videoModel.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true },
    );

    res.status(200).json({
      success: true,
      message: "Video updated successfully",
      data: updatedVideo,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error updating video",
      error: error.message,
    });
  }
};

// Delete video
exports.deleteVideo = async (req, res) => {
  try {
    const video = await videoModel.findByIdAndDelete(req.params.id);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: "Video not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Video deleted successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error deleting video",
      error: error.message,
    });
  }
};

// Like/Unlike video
exports.toggleLike = async (req, res) => {
  try {
    const video = await videoModel.findById(req.params.id);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: "Video not found",
      });
    }

    video.likes += 1;
    await video.save();

    res.status(200).json({
      success: true,
      message: "Video liked",
      likes: video.likes,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error liking video",
      error: error.message,
    });
  }
};

// Get videos by category
exports.getVideosByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const videos = await videoModel
      .find({ category, status: "published" })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: videos,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error fetching videos",
      error: error.message,
    });
  }
};
