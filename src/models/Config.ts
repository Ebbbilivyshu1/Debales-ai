import mongoose, { Schema } from 'mongoose';

const ConfigSchema = new Schema({
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
  type: { type: String, required: true }, // 'admin_dashboard', 'product_tabs'
  configData: { type: Schema.Types.Mixed, required: true }, // JSON map structure driving UI
}, { timestamps: true });

ConfigSchema.index({ projectId: 1, type: 1 }, { unique: true });

export default mongoose.models.Config || mongoose.model('Config', ConfigSchema);
