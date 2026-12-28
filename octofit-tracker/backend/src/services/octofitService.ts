import mongoose from 'mongoose';
import { Activity, Team, User, Workout } from '../models/index.js';

function httpError(message: string, status: number) {
  return Object.assign(new Error(message), { status });
}

function asObjectId(value: unknown) {
  if (typeof value !== 'string' || !mongoose.Types.ObjectId.isValid(value)) {
    throw httpError('Invalid identifier', 400);
  }
  return value;
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!input || typeof input !== 'object') throw httpError('Invalid activity', 400);
  const body = input as { userId?: unknown; teamId?: unknown; type?: unknown; minutes?: unknown };
  const userId = asObjectId(body.userId);
  const teamId = asObjectId(body.teamId);
  if (typeof body.type !== 'string' || !body.type.trim()) throw httpError('Activity type is required', 400);
  if (typeof body.minutes !== 'number' || !Number.isFinite(body.minutes) || body.minutes <= 0) {
    throw httpError('Minutes must be a positive number', 400);
  }
  const [user, team] = await Promise.all([
    User.findById(userId).lean(),
    Team.findById(teamId).lean(),
  ]);
  if (!user) throw httpError('User not found', 404);
  if (!team) throw httpError('Team not found', 404);
  const minutes = body.minutes;
  return Activity.create({
    user: userId,
    team: teamId,
    type: body.type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!input || typeof input !== 'object') throw httpError('Invalid team', 400);
  const body = input as { name?: unknown; mascot?: unknown; members?: unknown };
  if (typeof body.name !== 'string' || !body.name.trim()) throw httpError('Team name is required', 400);
  if (typeof body.mascot !== 'string' || !body.mascot.trim()) throw httpError('Team mascot is required', 400);

  const members = Array.isArray(body.members) ? body.members.map(asObjectId) : [];
  if (members.length) {
    const existing = await User.countDocuments({ _id: { $in: members } });
    if (existing !== members.length) throw httpError('One or more team members were not found', 404);
  }
  return Team.create({ name: body.name.trim(), mascot: body.mascot.trim(), members });
}

export async function getLeaderboard() {
  const [teams, activities] = await Promise.all([Team.find().lean(), Activity.find().lean()]);
  const totals = new Map<string, number>();
  for (const activity of activities) {
    const teamId = activity.team.toString();
    totals.set(teamId, (totals.get(teamId) ?? 0) + activity.points);
  }
  return teams
    .map((team) => ({
      teamName: team.name,
      totalPoints: totals.get(team._id.toString()) ?? 0,
    }))
    .sort((left, right) => right.totalPoints - left.totalPoints || left.teamName.localeCompare(right.teamName))
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail }).lean();
  if (!user) throw httpError('User not found', 404);
  const [workouts, recentActivities] = await Promise.all([
    Workout.find().lean(),
    Activity.find({ user: user._id }).sort({ occurredAt: -1 }).limit(5).lean(),
  ]);

  const activityFocus: Record<string, string> = {
    run: 'endurance',
    cycle: 'endurance',
    walk: 'mobility',
    strength: 'strength',
  };
  const recentFocus = recentActivities.map((activity) => activityFocus[activity.type.toLowerCase()]).find(Boolean);
  const focus = user.fitnessGoal || recentFocus;
  const matching = workouts.find((workout) => workout.focus === focus);
  const selected = matching ? [matching] : workouts.slice(0, 1);
  return selected.map((workout) => ({
    ...workout,
    reason: recentActivities.length
      ? `Matches ${focus} based on your recent ${recentActivities[0].type} activity and fitness goal`
      : `Matches your ${focus} fitness goal`,
  }));
}

export { User };
