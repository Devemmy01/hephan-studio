import { NextRequest, NextResponse } from "next/server";
import { AcademyDatabaseUnavailableError, getVerifiedAcademyStudent } from "@/lib/academy-access";
import { buildGameState } from "@/lib/academy-game-state";
import { DAILY_GOAL_OPTIONS } from "@/lib/academy-gamification";
import AcademyStudent from "@/models/AcademyStudent";

function handleError(error: unknown, label: string) {
  if (error instanceof AcademyDatabaseUnavailableError) {
    return NextResponse.json({ success: false, error: error.message }, { status: 503 });
  }
  console.error(label, error);
  return NextResponse.json({ success: false, error: "Could not load your progress." }, { status: 500 });
}

/** Daily goal, streak freezes, weekly XP and league for the signed-in student. */
export async function GET(request: NextRequest) {
  try {
    const { student } = await getVerifiedAcademyStudent(request);
    return NextResponse.json({ success: true, game: buildGameState(student) });
  } catch (error) {
    return handleError(error, "[GET /api/academy/game]");
  }
}

/** Update the daily goal and/or leaderboard visibility. */
export async function PATCH(request: NextRequest) {
  try {
    const { decoded } = await getVerifiedAcademyStudent(request);
    const body = (await request.json().catch(() => null)) as {
      dailyGoalXp?: number;
      leaderboardVisible?: boolean;
    } | null;

    const set: Record<string, unknown> = {};
    if (body?.dailyGoalXp !== undefined) {
      if (!DAILY_GOAL_OPTIONS.some((option) => option.xp === body.dailyGoalXp)) {
        return NextResponse.json({ success: false, error: "Choose one of the daily goal options." }, { status: 400 });
      }
      set["gamification.dailyGoalXp"] = body.dailyGoalXp;
    }
    if (typeof body?.leaderboardVisible === "boolean") {
      set["gamification.leaderboardVisible"] = body.leaderboardVisible;
    }
    if (!Object.keys(set).length) {
      return NextResponse.json({ success: false, error: "Nothing to update." }, { status: 400 });
    }

    const updated = await AcademyStudent.findOneAndUpdate(
      { firebaseUid: decoded.uid },
      { $set: set },
      { new: true },
    );
    if (!updated) {
      return NextResponse.json({ success: false, error: "Academy student account was not found." }, { status: 404 });
    }
    return NextResponse.json({ success: true, game: buildGameState(updated) });
  } catch (error) {
    return handleError(error, "[PATCH /api/academy/game]");
  }
}
