import Event from "../models/Event.js";
import Rating from "../models/Rating.js";

// GET ALL APPROVED EVENTS
export const getEvents = async (req, res) => {
  try {
    const events = await Event.find({ status: "approved" })
      .populate("category", "name")
      .populate("createdBy", "name")
      .sort({ date: 1 });

    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET SINGLE EVENT
export const getEvent = async (req, res) => {
  try {
    const event = await Event.findOne({
      _id: req.params.id,
      status: "approved",
    })
      .populate("category", "name")
      .populate("createdBy", "name");

    if (!event) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    res.json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// CREATE EVENT
export const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      location,
      date,
      category,
    } = req.body;

    const event = await Event.create({
      title,
      description,
      location,
      date,
      category,
      image: req.file ? req.file.url : "",
      createdBy: req.user._id,
      status: "pending",
    });

    res.status(201).json({
      message: "Event submitted for approval",
      event,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// GET MY EVENTS (CLIENT)
export const getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({
      createdBy: req.user._id,
    })
      .populate("category", "name")
      .sort({ createdAt: -1 });

    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE EVENT
export const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    const isOwner =
      event.createdBy.toString() === req.user._id.toString();

    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: "Not allowed to edit this event",
      });
    }

    const {
      status,
      createdBy,
      averageRating,
      ratingCount,
      ...updates
    } = req.body;

    if (req.file) {
      updates.image = req.file.url;
    }

    Object.assign(event, updates);

    if (isOwner && !isAdmin) {
      event.status = "pending";
    }

    await event.save();

    res.json({
      message: "Event updated",
      event,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE EVENT
export const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    const isOwner =
      event.createdBy.toString() === req.user._id.toString();

    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({
        message: "Not allowed to delete this event",
      });
    }

    await Rating.deleteMany({ event: event._id });
    await event.deleteOne();

    res.json({ message: "Event deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ADMIN: GET ALL EVENTS
export const getAllEventsAdmin = async (req, res) => {
  try {
    const events = await Event.find()
      .populate("category", "name")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ADMIN: APPROVE OR REJECT
export const updateEventStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        message: "Invalid event status",
      });
    }

    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!event) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    res.json({
      message: `Event ${status}`,
      event,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// RATE EVENT
export const rateEvent = async (req, res) => {
  try {
    const { value, comment } = req.body;

    if (!Number.isInteger(value) || value < 1 || value > 5) {
      return res.status(400).json({
        message: "Rating must be an integer from 1 to 5",
      });
    }

    const event = await Event.findOne({
      _id: req.params.id,
      status: "approved",
    });

    if (!event) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    if (event.createdBy.toString() === req.user._id.toString()) {
      return res.status(403).json({
        message: "You cannot rate your own event",
      });
    }

    await Rating.findOneAndUpdate(
      {
        event: event._id,
        user: req.user._id,
      },
      {
        value,
        comment,
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    const result = await Rating.aggregate([
      { $match: { event: event._id } },
      {
        $group: {
          _id: "$event",
          average: { $avg: "$value" },
          count: { $sum: 1 },
        },
      },
    ]);

    event.averageRating = result[0]?.average || 0;
    event.ratingCount = result[0]?.count || 0;

    await event.save();

    res.json({
      message: "Rating submitted",
      averageRating: event.averageRating,
      ratingCount: event.ratingCount,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET SINGLE EVENT FOR OWNER (CLIENT EDIT PAGE)
export const getMySingleEvent = async (req, res) => {
  try {
    const event = await Event.findOne({
      _id: req.params.id,
      createdBy: req.user._id,
    }).populate("category", "name");

    if (!event) {
      return res.status(404).json({
        message: "Event not found or you are not authorized.",
      });
    }

    res.json(event);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
