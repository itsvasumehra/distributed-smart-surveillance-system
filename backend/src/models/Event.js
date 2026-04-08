const mongoose = require('mongoose');

/**
 * SurveillanceEvent Schema
 * Represents a single event sent from an edge IoT camera device.
 *
 * Fields:
 *  - device_id:   Unique identifier for the sending edge device
 *  - event_type:  Type of event detected (e.g., 'motion_detected', 'person_detected')
 *  - timestamp:   ISO timestamp when the event occurred on the edge device
 *  - metadata:    Optional extra data (e.g., confidence score, zone)
 *  - createdAt:   MongoDB insertion time (auto-managed)
 */
const surveillanceEventSchema = new mongoose.Schema(
  {
    device_id: {
      type: String,
      required: [true, 'device_id is required'],
      trim: true,
      index: true, // Index for fast queries by device
    },
    event_type: {
      type: String,
      required: [true, 'event_type is required'],
      enum: {
        values: ['motion_detected', 'person_detected', 'face_detected', 'vehicle_detected', 'tamper_alert'],
        message: '{VALUE} is not a supported event type',
      },
    },
    timestamp: {
      type: Date,
      required: [true, 'timestamp is required'],
      default: Date.now,
    },
    // Optional structured metadata from the edge device
    metadata: {
      confidence: { type: Number, min: 0, max: 1 }, // AI confidence score
      zone: { type: String },                        // Camera zone/area label
      severity: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'low',
      },
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt automatically
  }
);

// Create a compound index for efficient filtering by device + time
surveillanceEventSchema.index({ device_id: 1, timestamp: -1 });

module.exports = mongoose.model('SurveillanceEvent', surveillanceEventSchema);
