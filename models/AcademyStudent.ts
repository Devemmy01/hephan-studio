import mongoose, { Document, Model, Schema } from "mongoose";
import type { AcademyPlanId, AcademyRole, SubscriptionStatus } from "@/lib/academy";

export interface IAcademyStudentBadge {
  badgeId: string;
  earnedAt: string;
  contextSlug?: string;
}

export interface IAcademyStudentDocument extends Document {
  firebaseUid: string;
  name?: string;
  email: string;
  avatarUrl?: string;
  certificateName?: string;
  role: AcademyRole;
  subscription: {
    planId?: AcademyPlanId;
    status: SubscriptionStatus;
    provider?: "manual" | "paystack" | "flutterwave";
    currentPeriodEnd?: Date;
    customerCode?: string;
    subscriptionCode?: string;
    emailToken?: string;
    cancelAtPeriodEnd?: boolean;
  };
  mentorshipStatus: "none" | "applied" | "approved" | "active" | "completed";
  gamification: {
    xpTotal: number;
    streakCurrent: number;
    streakLongest: number;
    activeDates: string[];
    badges: IAcademyStudentBadge[];
    /** XP the student aims to earn each day (drives the daily goal ring). */
    dailyGoalXp?: number;
    /** XP earned on `date` (UTC day key). Reset implicitly when the date rolls over. */
    dailyXp?: { date: string; xp: number };
    /** XP earned in ISO week `week` (e.g. 2026-W45). Drives the weekly league. */
    weeklyXp?: { week: string; xp: number };
    /** Earned at every 7-day streak milestone; spent automatically to cover a missed day. */
    streakFreezes?: number;
    /** Study buddies: other students whose streaks this student follows. */
    buddyUids?: string[];
    /** Whether the student appears on league leaderboards. Defaults to true. */
    leaderboardVisible?: boolean;
  };
  diamondsBalance: number;
  referralCode?: string;
  referredByCode?: string;
  referredByUid?: string;
  referredAt?: Date;
  referralsCount?: number;
  /** Admin-grantable VIP flag: free tutor access and free certificates regardless of subscription. */
  vipAccess?: boolean;
  /**
   * When the account was created, the person signing up confirmed they are
   * 18 or older, or that a parent or guardian agreed. "checkbox" means they
   * ticked the sign-up box; "notice" means they continued past the notice
   * on the sign-in tab (a first Google sign-in there creates an account).
   */
  ageConsent?: {
    confirmedAt: Date;
    method: "checkbox" | "notice";
    policyVersion: string;
  };
  /** Marketplace creator status — a student and a creator are the same account, not a separate role. */
  creatorProfile?: {
    payoutStatus: "unpaid" | "pending_first_approval" | "active";
    bankDetails?: {
      accountNumber: string;
      bankCode: string;
      businessName: string;
    };
    /** Collected for manual admin verification alongside their first course review — not auto-verified against any ID registry. */
    identity?: {
      legalName: string;
      idType: "nin" | "bvn" | "passport" | "drivers_license" | "voters_card";
      idNumber: string;
    };
    /** Set the moment they check the content-guidelines box while paying the listing fee. */
    guidelinesAcceptedAt?: Date;
    paystackSubaccountCode?: string;
    paystackSplitCode?: string;
    listingFee: {
      status: "unpaid" | "paid";
      paymentReference?: string;
      paidAt?: Date;
    };
    /** Creator application: paying the listing fee submits it; an admin approves or rejects it. */
    application?: {
      status: "pending" | "approved" | "rejected";
      submittedAt?: Date;
      decidedAt?: Date;
      decidedBy?: string;
      rejectionReason?: string;
      /** Rejected applicants are refunded manually; the admin marks it done. */
      refund?: {
        status: "due" | "refunded";
        amountCents?: number;
        currency?: string;
        paymentReference?: string;
        refundedAt?: Date;
      };
    };
  };
  createdAt: Date;
  updatedAt: Date;
}

const AcademyStudentSchema = new Schema<IAcademyStudentDocument>(
  {
    firebaseUid: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      trim: true,
      maxlength: 120,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"],
    },
    avatarUrl: {
      type: String,
      trim: true,
      maxlength: 240,
    },
    certificateName: {
      type: String,
      trim: true,
      maxlength: 120,
    },
    role: {
      type: String,
      enum: ["student", "mentor", "admin"],
      default: "student",
    },
    subscription: {
      planId: {
        type: String,
        enum: ["ai-tutor", "guided-mentorship"],
      },
      status: {
        type: String,
        enum: ["inactive", "pending", "active", "past_due", "cancelled"],
        default: "inactive",
      },
      provider: {
        type: String,
        enum: ["manual", "paystack", "flutterwave"],
      },
      currentPeriodEnd: Date,
      customerCode: String,
      subscriptionCode: String,
      emailToken: String,
      cancelAtPeriodEnd: {
        type: Boolean,
        default: false,
      },
    },
    mentorshipStatus: {
      type: String,
      enum: ["none", "applied", "approved", "active", "completed"],
      default: "none",
    },
    gamification: {
      xpTotal: { type: Number, default: 0, min: 0 },
      streakCurrent: { type: Number, default: 0, min: 0 },
      streakLongest: { type: Number, default: 0, min: 0 },
      activeDates: { type: [String], default: [] },
      badges: {
        type: [
          new Schema(
            { badgeId: String, earnedAt: String, contextSlug: String },
            { _id: false },
          ),
        ],
        default: [],
      },
      dailyGoalXp: { type: Number, default: 50, min: 10, max: 500 },
      dailyXp: {
        type: new Schema({ date: String, xp: { type: Number, default: 0 } }, { _id: false }),
        default: undefined,
      },
      weeklyXp: {
        type: new Schema({ week: String, xp: { type: Number, default: 0 } }, { _id: false }),
        default: undefined,
      },
      streakFreezes: { type: Number, default: 0, min: 0, max: 3 },
      buddyUids: { type: [String], default: [] },
      leaderboardVisible: { type: Boolean, default: true },
    },
    diamondsBalance: {
      type: Number,
      default: 0,
      min: 0,
    },
    referralCode: {
      type: String,
      trim: true,
      uppercase: true,
      unique: true,
      sparse: true,
      index: true,
    },
    referredByCode: {
      type: String,
      trim: true,
      uppercase: true,
    },
    referredByUid: {
      type: String,
      trim: true,
      index: true,
    },
    referredAt: Date,
    referralsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    vipAccess: {
      type: Boolean,
      index: true,
    },
    ageConsent: {
      confirmedAt: Date,
      method: { type: String, enum: ["checkbox", "notice"] },
      policyVersion: String,
    },
    creatorProfile: {
      payoutStatus: {
        type: String,
        enum: ["unpaid", "pending_first_approval", "active"],
        default: "unpaid",
      },
      bankDetails: {
        accountNumber: String,
        bankCode: String,
        businessName: String,
      },
      identity: {
        legalName: String,
        idType: { type: String, enum: ["nin", "bvn", "passport", "drivers_license", "voters_card"] },
        idNumber: String,
      },
      guidelinesAcceptedAt: Date,
      paystackSubaccountCode: String,
      paystackSplitCode: String,
      listingFee: {
        status: { type: String, enum: ["unpaid", "paid"], default: "unpaid" },
        paymentReference: String,
        paidAt: Date,
      },
      application: {
        status: { type: String, enum: ["pending", "approved", "rejected"] },
        submittedAt: Date,
        decidedAt: Date,
        decidedBy: String,
        rejectionReason: { type: String, trim: true, maxlength: 1000 },
        refund: {
          status: { type: String, enum: ["due", "refunded"] },
          amountCents: Number,
          currency: String,
          paymentReference: String,
          refundedAt: Date,
        },
      },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

AcademyStudentSchema.index({ "creatorProfile.application.status": 1, "creatorProfile.application.submittedAt": 1 });

const AcademyStudent: Model<IAcademyStudentDocument> =
  mongoose.models.AcademyStudent ||
  mongoose.model<IAcademyStudentDocument>("AcademyStudent", AcademyStudentSchema);

export default AcademyStudent;
