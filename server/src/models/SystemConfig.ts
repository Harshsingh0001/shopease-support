import mongoose, { Schema, type Document } from "mongoose";

export interface IMaintenanceHistory {
  state: boolean;
  targetEnv?: "local" | "live";
  toggledBy: string;
  toggledAt: Date;
  reason?: string;
  announcementMessage?: string;
  allowBypassKey?: boolean;
}

export interface ISystemConfig extends Document {
  key: string;
  environment?: "local" | "live";
  maintenanceActive: boolean;
  allowBypassKey: boolean;
  announcementMessage: string;
  estimatedDowntime?: string;
  lastToggledBy: string;
  lastToggledAt: Date;
  history: IMaintenanceHistory[];
  updatedAt: Date;
  createdAt: Date;
}

const maintenanceHistorySchema = new Schema<IMaintenanceHistory>(
  {
    state: { type: Boolean, required: true },
    targetEnv: { type: String, enum: ["local", "live"], default: "local" },
    toggledBy: { type: String, default: "superadmin" },
    toggledAt: { type: Date, default: Date.now },
    reason: { type: String, default: "" },
    announcementMessage: { type: String, default: "" },
    allowBypassKey: { type: Boolean, default: true },
  },
  { _id: false }
);

const systemConfigSchema = new Schema<ISystemConfig>(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: "maintenance_mode",
      index: true,
    },
    environment: {
      type: String,
      enum: ["local", "live"],
      default: "local",
      index: true,
    },
    maintenanceActive: {
      type: Boolean,
      default: false,
    },
    allowBypassKey: {
      type: Boolean,
      default: true,
    },
    announcementMessage: {
      type: String,
      default: "ShopEase is undergoing scheduled infrastructure maintenance. Services will resume shortly.",
    },
    estimatedDowntime: {
      type: String,
      default: "",
    },
    lastToggledBy: {
      type: String,
      default: "superadmin",
    },
    lastToggledAt: {
      type: Date,
      default: Date.now,
    },
    history: {
      type: [maintenanceHistorySchema],
      default: [],
    },
  },
  { timestamps: true }
);

const SystemConfig = mongoose.model<ISystemConfig>("SystemConfig", systemConfigSchema);

export default SystemConfig;
