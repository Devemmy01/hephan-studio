import mongoose, { Document, Model, Schema } from "mongoose";
import { PRODUCT_STATUS_IDS, type ProductStatus } from "@/lib/studio-constants";

/** A product Hephan runs (its own, or a client product it hosts and watches). */

export interface IProductCheck {
  ok: boolean;
  httpStatus?: number;
  responseMs?: number;
  error?: string;
  checkedAt: Date;
}

export interface IProduct {
  _id: mongoose.Types.ObjectId;
  /** Stable id used in code, e.g. "academy". */
  key: string;
  name: string;
  description?: string;
  status: ProductStatus;
  /** Public address people use. */
  url?: string;
  /** Address the health check calls; falls back to url. */
  healthUrl?: string;
  /** Whether this product runs inside this codebase (so live numbers exist). */
  internal: boolean;
  /** "own" for Hephan products, "client" for ones built and run for partners. */
  ownership: "own" | "client";
  sortOrder: number;
  lastCheck?: IProductCheck;
  createdAt: Date;
  updatedAt: Date;
}

export interface IProductDocument extends IProduct, Document {}

const CheckSchema = new Schema<IProductCheck>(
  {
    ok: { type: Boolean, required: true },
    httpStatus: { type: Number },
    responseMs: { type: Number },
    error: { type: String, maxlength: 200 },
    checkedAt: { type: Date, required: true },
  },
  { _id: false },
);

const ProductSchema = new Schema<IProductDocument>(
  {
    key: { type: String, required: true, trim: true, lowercase: true, maxlength: 60, unique: true },
    name: { type: String, required: [true, "Give the product a name."], trim: true, maxlength: 80 },
    description: { type: String, trim: true, maxlength: 300 },
    status: { type: String, enum: PRODUCT_STATUS_IDS, default: "building" },
    url: { type: String, trim: true, maxlength: 300 },
    healthUrl: { type: String, trim: true, maxlength: 300 },
    internal: { type: Boolean, default: false },
    ownership: { type: String, enum: ["own", "client"], default: "own" },
    sortOrder: { type: Number, default: 100 },
    lastCheck: { type: CheckSchema },
  },
  { timestamps: true, versionKey: false },
);

ProductSchema.index({ sortOrder: 1, name: 1 });

const Product: Model<IProductDocument> =
  mongoose.models.Product || mongoose.model<IProductDocument>("Product", ProductSchema);

export default Product;
