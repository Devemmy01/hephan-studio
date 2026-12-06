import mongoose, { Document, Model, Schema } from "mongoose";
import {
  CURRENCIES,
  PROJECT_KIND_IDS,
  PROJECT_PRIORITIES,
  PROJECT_STAGE_IDS,
  type ProjectKind,
  type ProjectPriority,
  type ProjectStage,
} from "@/lib/studio-constants";

/** A studio engagement: client gig, collaboration, partnership or investment talk. */

export interface IProjectNote {
  _id: mongoose.Types.ObjectId;
  body: string;
  /** "note" is typed by the team; "system" records stage changes and edits. */
  kind: "note" | "system";
  author?: string;
  createdAt: Date;
}

export interface IProjectMilestone {
  _id: mongoose.Types.ObjectId;
  title: string;
  dueDate?: Date;
  done: boolean;
  doneAt?: Date;
}

export interface IProjectLink {
  _id: mongoose.Types.ObjectId;
  label: string;
  url: string;
}

export interface IProject {
  _id: mongoose.Types.ObjectId;
  title: string;
  kind: ProjectKind;
  stage: ProjectStage;
  priority: ProjectPriority;
  client: { name?: string; email?: string; company?: string; phone?: string };
  summary?: string;
  /** Agreed or quoted value, in minor units. */
  valueCents?: number;
  /** Money received so far, in minor units. */
  paidCents?: number;
  currency: string;
  startDate?: Date;
  dueDate?: Date;
  /** Who on the team owns it. */
  owner?: string;
  tags: string[];
  links: IProjectLink[];
  milestones: IProjectMilestone[];
  notes: IProjectNote[];
  sourceInquiryId?: mongoose.Types.ObjectId;
  stageChangedAt: Date;
  closedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IProjectDocument extends IProject, Document {}

const NoteSchema = new Schema<IProjectNote>(
  {
    body: { type: String, required: true, trim: true, maxlength: 4000 },
    kind: { type: String, enum: ["note", "system"], default: "note" },
    author: { type: String, trim: true, maxlength: 120 },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

const MilestoneSchema = new Schema<IProjectMilestone>({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  dueDate: { type: Date },
  done: { type: Boolean, default: false },
  doneAt: { type: Date },
});

const LinkSchema = new Schema<IProjectLink>({
  label: { type: String, required: true, trim: true, maxlength: 60 },
  url: { type: String, required: true, trim: true, maxlength: 500 },
});

const ProjectSchema = new Schema<IProjectDocument>(
  {
    title: { type: String, required: [true, "Give the project a title."], trim: true, maxlength: 140 },
    kind: { type: String, enum: PROJECT_KIND_IDS, default: "other" },
    stage: { type: String, enum: PROJECT_STAGE_IDS, default: "lead" },
    priority: { type: String, enum: PROJECT_PRIORITIES, default: "normal" },
    client: {
      name: { type: String, trim: true, maxlength: 120 },
      email: { type: String, trim: true, lowercase: true, maxlength: 200 },
      company: { type: String, trim: true, maxlength: 140 },
      phone: { type: String, trim: true, maxlength: 40 },
    },
    summary: { type: String, trim: true, maxlength: 4000 },
    valueCents: { type: Number, min: 0 },
    paidCents: { type: Number, min: 0 },
    currency: { type: String, enum: CURRENCIES, default: "NGN" },
    startDate: { type: Date },
    dueDate: { type: Date },
    owner: { type: String, trim: true, maxlength: 80 },
    tags: { type: [String], default: [] },
    links: { type: [LinkSchema], default: [] },
    milestones: { type: [MilestoneSchema], default: [] },
    notes: { type: [NoteSchema], default: [] },
    sourceInquiryId: { type: Schema.Types.ObjectId, ref: "Contact" },
    stageChangedAt: { type: Date, default: Date.now },
    closedAt: { type: Date },
  },
  { timestamps: true, versionKey: false },
);

ProjectSchema.index({ stage: 1, updatedAt: -1 });
ProjectSchema.index({ dueDate: 1 });
ProjectSchema.index({ sourceInquiryId: 1 });

const Project: Model<IProjectDocument> =
  mongoose.models.Project || mongoose.model<IProjectDocument>("Project", ProjectSchema);

export default Project;
