import mongoose, { Schema } from 'mongoose';

const ProductInstanceSchema = new Schema({
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
  name: { type: String, required: true },
  type: { type: String, required: true }, // e.g. "sales_assistant"
}, { timestamps: true });

export default mongoose.models.ProductInstance || mongoose.model('ProductInstance', ProductInstanceSchema);
