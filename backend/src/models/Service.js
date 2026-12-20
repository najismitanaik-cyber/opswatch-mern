import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
      minlength: [2, 'Service name must be at least 2 characters'],
      maxlength: [80, 'Service name cannot exceed 80 characters'],
      unique: true,
    },
    environment: {
      type: String,
      enum: {
        values: ['development', 'staging', 'production'],
        message: 'Environment must be development, staging, or production',
      },
      default: 'production',
    },
    status: {
      type: String,
      enum: {
        values: ['healthy', 'degraded', 'down'],
        message: 'Status must be healthy, degraded, or down',
      },
      default: 'healthy',
    },
    owner: {
      type: String,
      required: [true, 'Service owner/team is required'],
      trim: true,
      maxlength: [60, 'Owner cannot exceed 60 characters'],
    },
    repoUrl: {
      type: String,
      trim: true,
      default: '',
    },
    uptimePercent: {
      type: Number,
      min: [0, 'Uptime cannot be below 0%'],
      max: [100, 'Uptime cannot exceed 100%'],
      default: 99.9,
    },
    description: {
      type: String,
      trim: true,
      maxlength: [300, 'Description cannot exceed 300 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

serviceSchema.index({ environment: 1, status: 1 });

export const Service = mongoose.model('Service', serviceSchema);
