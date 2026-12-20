import mongoose from 'mongoose';

const deploymentSchema = new mongoose.Schema(
  {
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: [true, 'Service is required for a deployment'],
    },
    version: {
      type: String,
      required: [true, 'Version tag is required (e.g. v1.4.0)'],
      trim: true,
      maxlength: [40, 'Version cannot exceed 40 characters'],
    },
    environment: {
      type: String,
      enum: {
        values: ['development', 'staging', 'production'],
        message: 'Environment must be development, staging, or production',
      },
      required: [true, 'Environment is required'],
    },
    status: {
      type: String,
      enum: {
        values: ['success', 'failed', 'rolling_back'],
        message: 'Status must be success, failed, or rolling_back',
      },
      default: 'success',
    },
    deployedBy: {
      type: String,
      required: [true, 'Deployer name is required'],
      trim: true,
      maxlength: [60, 'Deployer name cannot exceed 60 characters'],
    },
    commitHash: {
      type: String,
      trim: true,
      maxlength: [40, 'Commit hash cannot exceed 40 characters'],
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [400, 'Notes cannot exceed 400 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

deploymentSchema.index({ service: 1, createdAt: -1 });

export const Deployment = mongoose.model('Deployment', deploymentSchema);
