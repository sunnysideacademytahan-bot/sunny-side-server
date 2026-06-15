const eventModel = require("../models/eventModel");

// Create a new event
exports.createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      startDate,
      endDate,
      startTime,
      endTime,
      allDay,
      color,
      eventType,
      location,
    } = req.body;

    const newEvent = new eventModel({
      title,
      description,
      startDate,
      endDate,
      startTime,
      endTime,
      allDay,
      color,
      eventType,
      location,
      createdBy: "admin",
    });

    await newEvent.save();

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: newEvent,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error creating event",
      error: error.message,
    });
  }
};

// Get all events with date range filter
exports.getAllEvents = async (req, res) => {
  try {
    const { start, end } = req.query;
    let query = {};

    if (start && end) {
      query = {
        $or: [
          {
            startDate: { $gte: new Date(start), $lte: new Date(end) },
          },
          {
            endDate: { $gte: new Date(start), $lte: new Date(end) },
          },
        ],
      };
    }

    const events = await eventModel.find(query).sort({ startDate: 1 });

    res.status(200).json({
      success: true,
      data: events,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error fetching events",
      error: error.message,
    });
  }
};

// Get single event by ID
exports.getEventById = async (req, res) => {
  try {
    const event = await eventModel.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error fetching event",
      error: error.message,
    });
  }
};

// Update event
exports.updateEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      startDate,
      endDate,
      startTime,
      endTime,
      allDay,
      color,
      eventType,
      location,
    } = req.body;

    const event = await eventModel.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    event.title = title || event.title;
    event.description = description || event.description;
    event.startDate = startDate || event.startDate;
    event.endDate = endDate || event.endDate;
    event.startTime = startTime || event.startTime;
    event.endTime = endTime || event.endTime;
    event.allDay = allDay !== undefined ? allDay : event.allDay;
    event.color = color || event.color;
    event.eventType = eventType || event.eventType;
    event.location = location || event.location;

    await event.save();

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: event,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error updating event",
      error: error.message,
    });
  }
};

// Delete event
exports.deleteEvent = async (req, res) => {
  try {
    const event = await eventModel.findByIdAndDelete(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error deleting event",
      error: error.message,
    });
  }
};

// Get events by type
exports.getEventsByType = async (req, res) => {
  try {
    const { type } = req.params;
    const events = await eventModel
      .find({ eventType: type })
      .sort({ startDate: 1 });

    res.status(200).json({
      success: true,
      data: events,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error fetching events",
      error: error.message,
    });
  }
};
