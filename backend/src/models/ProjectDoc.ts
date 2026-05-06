import mongoose, { Schema, Document } from 'mongoose';

export interface IProjectDoc extends Document {
  projectId: string; // References PostgreSQL UUID
  description: string;
  epics: any[];
  sprints: any[];
  backlog: any[];
  tasks: any[];
  comments: any[];
  roles: any[];
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectDocSchema: Schema = new Schema({
  projectId: { type: String, required: true, unique: true },
  description: { type: String, default: '' },
  epics: { type: [Schema.Types.Mixed], default: [] },
  sprints: { type: [Schema.Types.Mixed], default: [] },
  backlog: { type: [Schema.Types.Mixed], default: [] },
  tasks: { type: [Schema.Types.Mixed], default: [] },
  comments: { type: [Schema.Types.Mixed], default: [] },
  roles: { type: [Schema.Types.Mixed], default: [] },
  metadata: { type: Schema.Types.Mixed, default: {} }
}, {
  timestamps: true
});

export default mongoose.model<IProjectDoc>('ProjectDoc', ProjectDocSchema);
