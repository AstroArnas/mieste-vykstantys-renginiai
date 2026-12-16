import express from "express";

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
} from "../controllers/eventController.js";

const router = express.Router();

// PUBLIC ROUTES
router.get("/", getEvents);

// CLIENT ROUTES
router.post("/", createEvent);
router.get("/my/events", getMyEvents);
router.put("/:id", updateEvent);
router.delete("/:id", deleteEvent);

// ADMIN ROUTES
router.get(
  "/admin/all",
  getAllEventsAdmin
);

router.patch(
  "/admin/:id/status",
  updateEventStatus
);

router.post("/:id/rate", rateEvent);
router.get("/:id", getEvent);

export default router;