import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true
    },

    image: {
      type: String,
      default: ""
    },

    location: {
      type: String,
      required: true
    },

    date: {
      type: Date,
      required: true
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending"
    },

    averageRating: {
      type: Number,
      default: 0
    },

    ratingCount: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

const Event = mongoose.model("Event", eventSchema);

export default Event