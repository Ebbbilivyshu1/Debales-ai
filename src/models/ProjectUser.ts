import mongoose, { Schema } from 'mongoose';

const ProjectUserSchema = new Schema({
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  role: { type: String, enum: ['admin', 'member'], default: 'member' }
}, { timestamps: true });

ProjectUserSchema.index({ projectId: 1, userId: 1 }, { unique: true });

export default mongoose.models.ProjectUser || mongoose.model('ProjectUser', ProjectUserSchema);
