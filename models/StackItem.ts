import mongoose, { Document, Model, Schema } from "mongoose";
import {
  BILLING_CYCLE_IDS,
  STACK_CATEGORY_IDS,
  STACK_KIND_IDS,
  STACK_STATUS_IDS,
  type BillingCycle,
  type StackCategory,
  type StackKind,
  type StackOwnership,
  type StackStatus,
} from "@/lib/stack-constants";
import { CURRENCIES } from "@/lib/studio-constants";

/**
 * One technology or third-party service in Hephan's stack, for its own
 * products or for a client's. Holds where things live and what they cost,
 * never the credentials themselves.
 */
export interface IStackItem {
  _id: mongoose.Types.ObjectId;
  name: string;
  kind: StackKind;
  category: StackCategory;
  status: StackStatus;
  /** What we use it for, in a line. */
  purpose?: string;
  /** For technologies, e.g. "15.5". */
  version?: string;
  /** The plan or tier, e.g. "Free (M0)" or "Pro". */
  plan?: string;
  billing: BillingCycle;
  costCents?: number;
  currency: string;
  /** Next renewal, expiry or trial end. */
  renewsAt?: Date;
  autoRenews: boolean;
  ownership: StackOwnership;
  /** The email the account is registered to. */
  accountEmail?: string;
  /** Where the credentials are kept, e.g. "Vercel env, 1Password: Hephan Ops". */
  credentialsLocation?: string;
  dashboardUrl?: string;
  website?: string;
  /** Environment variable names this service needs in this codebase. */
  envKeys: string[];
  productIds: mongoose.Types.ObjectId[];
  projectIds: mongoose.Types.ObjectId[];
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IStackItemDocument extends IStackItem, Document {}

const StackItemSchema = new Schema<IStackItemDocument>(
  {
    name: { type: String, required: [true, "Give it a name."], trim: true, maxlength: 80 },
    kind: { type: String, enum: STACK_KIND_IDS, default: "service" },
    category: { type: String, enum: STACK_CATEGORY_IDS, default: "other" },
    status: { type: String, enum: STACK_STATUS_IDS, default: "active" },
    purpose: { type: String, trim: true, maxlength: 300 },
    version: { type: String, trim: true, maxlength: 40 },
    plan: { type: String, trim: true, maxlength: 80 },
    billing: { type: String, enum: BILLING_CYCLE_IDS, default: "free" },
    costCents: { type: Number, min: 0 },
    currency: { type: String, enum: CURRENCIES, default: "USD" },
    renewsAt: { type: Date },
    autoRenews: { type: Boolean, default: true },
    ownership: { type: String, enum: ["hephan", "client"], default: "hephan" },
    accountEmail: { type: String, trim: true, lowercase: true, maxlength: 200 },
    credentialsLocation: { type: String, trim: true, maxlength: 160 },
    dashboardUrl: { type: String, trim: true, maxlength: 400 },
    website: { type: String, trim: true, maxlength: 400 },
    envKeys: { type: [String], default: [] },
    productIds: { type: [Schema.Types.ObjectId], ref: "Product", default: [] },
    projectIds: { type: [Schema.Types.ObjectId], ref: "Project", default: [] },
    notes: { type: String, trim: true, maxlength: 2000 },
  },
  { timestamps: true, versionKey: false },
);

StackItemSchema.index({ category: 1, name: 1 });
StackItemSchema.index({ productIds: 1 });
StackItemSchema.index({ projectIds: 1 });
StackItemSchema.index({ renewsAt: 1 });

const StackItem: Model<IStackItemDocument> =
  mongoose.models.StackItem || mongoose.model<IStackItemDocument>("StackItem", StackItemSchema);

export default StackItem;
