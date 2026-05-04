import mongoose, { Schema } from 'mongoose';

const IntegrationSchema = new Schema({
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
  productInstanceId: { type: Schema.Types.ObjectId, ref: 'ProductInstance', required: false },
  type: { type: String, required: true }, // 'shopify', 'crm'
  active: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.models.Integration || mongoose.model('Integration', IntegrationSchema);
