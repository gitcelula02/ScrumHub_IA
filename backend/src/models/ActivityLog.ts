import mongoose, { Schema, Document } from 'mongoose';

export interface IActivityLog extends Document {
  projectId: string;
  userId?: string;
  action: string;
  entity: string; // 'task', 'epic', 'sprint', 'project'
  entityId?: string;
  details: any;
  createdAt: Date;
}

const ActivityLogSchema: Schema = new Schema({
  projectId: { type: String, required: true, index: true },
  userId: { type: String },
  action: { type: String, required: true },
  entity: { type: String, required: true },
  entityId: { type: String },
  details: { type: Schema.Types.Mixed, default: {} },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model<IActivityLog>('ActivityLog', ActivityLogSchema);
