import { NextRequest, NextResponse } from "next/server";
import { AcademyDatabaseUnavailableError, getVerifiedAcademyStudent } from "@/lib/academy-access";
import { LEAGUES, leagueForXp, weekKey } from "@/lib/academy-gamification";
import AcademyStudent from "@/models/AcademyStudent";

const LEAGUE_SIZE = 20;

type Row = {
  uid: string;
  name: string;
  avatarUrl?: string;
  weeklyXp: number;
  streak: number;
  you: boolean;
};

/** First name only: leaderboards never expose a surname or email. */
function publicName(name?: string) {
  const first = name?.trim().split(/\s+/)[0];
  return first ? first.slice(0, 20) : "Learner";
}

/**
 * GET ?scope=league (default) | buddies
 * - league: top learners in the student's league this week, by weekly XP.
 * - buddies: the student's study buddies and themselves, with streaks.
 */
export async function GET(request: NextRequest) {
  try {
    const { student, decoded } = await getVerifiedAcademyStudent(request);
    const scope = request.nextUrl.searchParams.get("scope") === "buddies" ? "buddies" : "league";
    const week = weekKey();
    const today = new Date().toISOString().slice(0, 10);
    const mine = student.gamification;
    const { league, index } = leagueForXp(mine?.xpTotal ?? 0);

    const toRow = (s: {
      firebaseUid: string;
      name?: string;
      avatarUrl?: string;
      gamification?: {
        weeklyXp?: { week?: string; xp?: number };
        streakCurrent?: number;
        activeDates?: string[];
      };
    }): Row => {
      const g = s.gamification;
      const lastActive = g?.activeDates?.[g.activeDates.length - 1];
      const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
      const streakAlive = lastActive === today || lastActive === yesterday;
      return {
        uid: s.firebaseUid,
        name: publicName(s.name),
        avatarUrl: s.avatarUrl,
        weeklyXp: g?.weeklyXp?.week === week ? (g.weeklyXp.xp ?? 0) : 0,
        streak: streakAlive ? (g?.streakCurrent ?? 0) : 0,
        you: s.firebaseUid === decoded.uid,
      };
    };

    let rows: Row[];
    if (scope === "buddies") {
      const buddyUids = mine?.buddyUids ?? [];
      const buddies = buddyUids.length
        ? await AcademyStudent.find({ firebaseUid: { $in: buddyUids } })
            .select("firebaseUid name avatarUrl gamification")
            .lean()
        : [];
      rows = [toRow(student), ...buddies.map(toRow)];
    } else {
      const minXp = league.minXp;
      const maxXp = LEAGUES[index + 1]?.minXp ?? Number.MAX_SAFE_INTEGER;
      const peers = await AcademyStudent.find({
        "gamification.xpTotal": { $gte: minXp, $lt: maxXp },
        "gamification.weeklyXp.week": week,
        "gamification.leaderboardVisible": { $ne: false },
      })
        .sort({ "gamification.weeklyXp.xp": -1 })
        .limit(LEAGUE_SIZE)
        .select("firebaseUid name avatarUrl gamification")
        .lean();
      rows = peers.map(toRow);
      if (!rows.some((row) => row.you)) rows.push(toRow(student));
    }

    rows.sort((a, b) => (scope === "buddies" ? b.streak - a.streak || b.weeklyXp - a.weeklyXp : b.weeklyXp - a.weeklyXp));
    return NextResponse.json({
      success: true,
      scope,
      league: { id: league.id, name: league.name, emoji: league.emoji },
      week,
      hidden: mine?.leaderboardVisible === false,
      rows: rows.map((row, position) => ({ ...row, rank: position + 1 })),
    });
  } catch (error) {
    if (error instanceof AcademyDatabaseUnavailableError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 503 });
    }
    console.error("[GET /api/academy/leaderboard]", error);
    return NextResponse.json({ success: false, error: "Could not load the leaderboard." }, { status: 500 });
  }
}
