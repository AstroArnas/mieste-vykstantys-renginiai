import express from "express";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";
import uploadMiddleware from "../middleware/uploadMiddleware.js";

import {
  getEvents,
  getEvent,
  createEvent,
  getMyEvents,
  updateEvent,
  deleteEvent,
  getAllEventsAdmin,
  updateEventStatus,
  rateEvent,
  getMySingleEvent
} from "../controllers/eventController.js";

const router = express.Router();

// PUBLIC ROUTES
router.get("/", getEvents);

// CLIENT ROUTES
router.get("/my/events/:id", protect, getMySingleEvent);
router.post("/", protect, uploadMiddleware, createEvent);
router.get("/my/events", protect, getMyEvents);
router.put("/:id", protect, uploadMiddleware, updateEvent);
router.delete("/:id", protect, deleteEvent);

// ADMIN ROUTES
router.get("/admin/all", protect, authorize("admin"), getAllEventsAdmin);

router.patch("/admin/:id/status", protect, authorize("admin"), updateEventStatus);

router.post("/:id/rate", protect, rateEvent);
router.get("/:id", getEvent);


export default router;