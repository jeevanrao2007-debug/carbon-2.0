import React, { useState, memo, useCallback } from "react";
import { Award, CheckCircle2, Flame, Target, Trophy } from "lucide-react";

interface Challenge {
  id: string;
  title: string;
  description: string;
  carbonSaved: string;
  moneySaved: string;
  pointsEarned: number;
  difficulty: "Easy" | "Medium" | "Pro";
  completed: boolean;
  active: boolean;
}

interface MissionsViewProps {
  missions?: unknown;
  karmaPoints?: number;
  onToggleActive?: (id: string) => void;
  onClaimPoints?: (id: string) => void;
}

const INITIAL_CHALLENGES: Challenge[] = [
  {
    id: "metro-twice",
    title: "Use Metro Twice",
    description:
      "Substitute your private scooter or car rides on two workdays with the metropolitan metro networks or local trains.",
    carbonSaved: "14 kg",
    moneySaved: "₹650",
    pointsEarned: 100,
    difficulty: "Medium",
    completed: false,
    active: false,
  },
  {
    id: "reduce-ac",
    title: "Reduce AC Usage by One Hour",
    description:
      "Restrict your domestic AC duration by exactly one hour daily, replacing it with eco ceiling-fan modes.",
    carbonSaved: "12 kg",
    moneySaved: "₹225",
    pointsEarned: 80,
    difficulty: "Easy",
    completed: false,
    active: false,
  },
  {
    id: "reusable-bottle",
    title: "Carry a Reusable Bottle",
    description:
      "Bring your own metallic water flask when travelling outdoors to avoid buying single-use bottled water.",
    carbonSaved: "4 kg",
    moneySaved: "₹120",
    pointsEarned: 50,
    difficulty: "Easy",
    completed: false,
    active: false,
  },
  {
    id: "avoid-plastic",
    title: "Avoid Single-Use Plastic",
    description:
      "Bring your own jute or cloth grocery bags and decline polybag packing from local markets.",
    carbonSaved: "5 kg",
    moneySaved: "₹80",
    pointsEarned: 60,
    difficulty: "Easy",
    completed: false,
    active: false,
  },
];

const MILESTONES = [
  { title: "Millet Maharaja",  icon: "🌾", desc: "For replacing 5 packaged dinners",   minScore: 0   },
  { title: "Metro Champion",   icon: "🚇", desc: "For opt-out commuting limits",        minScore: 150 },
  { title: "Solar Legend",     icon: "☀️", desc: "For testing rooftop solar panels",    minScore: 220 },
];

const DIFFICULTY_STYLES: Record<Challenge["difficulty"], string> = {
  Easy:   "bg-brand-green/10 text-brand-green border-brand-green/15",
  Medium: "bg-brand-teal/10 text-brand-teal border-brand-teal/15",
  Pro:    "bg-red-500/10 text-red-400 border-red-500/15",
};

const MissionsView = memo(function MissionsView({
  karmaPoints: appKarmaPoints = 125,
}: MissionsViewProps) {
  const [challenges, setChallenges] = useState<Challenge[]>(INITIAL_CHALLENGES);
  const [score, setScore] = useState<number>(appKarmaPoints);

  const handleToggleActive = useCallback((id: string) => {
    setChallenges((prev) =>
      prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c))
    );
  }, []);

  const handleClaimReward = useCallback((id: string) => {
    setChallenges((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          setScore((s) => s + c.pointsEarned);
          return { ...c, completed: true, active: false };
        }
        return c;
      })
    );
  }, []);

  const completedCount = challenges.filter((c) => c.completed).length;
  const activeCount    = challenges.filter((c) => c.active && !c.completed).length;

  return (
    <div
      id="weekly-challenges-root"
      className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-4 max-w-6xl mx-auto items-start text-left"
    >
      <h1 className="sr-only">Weekly Green Challenges — Habit Commitments</h1>

      {/* LEFT: Challenge list */}
      <section
        id="challenges-left-area"
        aria-label="Weekly challenges"
        className="lg:col-span-8 space-y-6"
      >
        <div className="glass-premium p-6 md:p-8 rounded-3xl border border-white/5 shadow-xl relative overflow-hidden">
          <div className="flex justify-between items-start border-b border-white/5 pb-4 mb-6">
            <div className="space-y-1">
              <span className="text-[11px] font-mono tracking-widest text-brand-teal uppercase font-bold flex items-center gap-1.5">
                <Target className="w-4 h-4 text-brand-teal animate-pulse" aria-hidden="true" />
                Habit Commitments
              </span>
              <h2 className="text-2xl font-heading font-extrabold text-white">Weekly Challenges</h2>
              <p className="text-xs text-gray-400">Micro tasks formulated to drop emissions &amp; leave cash in your pockets.</p>
            </div>
            <div className="bg-brand-green/10 border border-brand-green/15 text-brand-green rounded-xl py-1.5 px-3 flex items-center gap-1.5 text-xs font-semibold">
              <Flame className="w-4 h-4 text-brand-green" aria-hidden="true" />
              <span>Streak: 4 Weeks</span>
            </div>
          </div>

          <ul id="challenges-stack" className="space-y-4" aria-label="List of challenges">
            {challenges.map((c) => (
              <li
                key={c.id}
                className={`p-5 rounded-2xl border transition-all duration-300 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6 ${
                  c.completed
                    ? "bg-brand-green/5 border-brand-green/20"
                    : c.active
                    ? "bg-brand-teal/5 border-brand-teal/20"
                    : "bg-white/5 border-white/5 hover:bg-white/10"
                }`}
              >
                {/* Status bar */}
                <div
                  className={`absolute top-0 left-0 w-1.5 h-full ${
                    c.completed ? "bg-brand-green" : c.active ? "bg-brand-teal" : "bg-transparent"
                  }`}
                  aria-hidden="true"
                />

                <div className="space-y-2 max-w-xl md:pl-2">
                  <div className="flex items-center gap-3">
                    <h3 className="font-heading font-bold text-base text-white">{c.title}</h3>
                    <span
                      className={`text-[10px] uppercase font-mono tracking-wider px-2 py-0.5 rounded-full border ${DIFFICULTY_STYLES[c.difficulty]}`}
                    >
                      {c.difficulty}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed font-sans font-medium">{c.description}</p>
                  <div className="grid grid-cols-3 gap-4 pt-1 font-mono text-[11px] font-semibold">
                    <span className="text-brand-green flex items-center gap-1">🍃 {c.carbonSaved} CO2</span>
                    <span className="text-emerald-400 flex items-center gap-1">💰 {c.moneySaved}</span>
                    <span className="text-brand-teal flex items-center gap-1">⭐ +{c.pointsEarned} pts</span>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-3 self-end md:self-center flex-shrink-0">
                  {c.completed ? (
                    <div
                      className="inline-flex items-center gap-1.5 text-xs text-brand-green bg-brand-green/10 border border-brand-green/15 py-1.5 px-3.5 rounded-xl font-bold"
                      aria-label={`${c.title} — completed`}
                    >
                      <CheckCircle2 className="w-4 h-4 text-brand-green" aria-hidden="true" />
                      Completed
                    </div>
                  ) : c.active ? (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleClaimReward(c.id)}
                        aria-label={`Claim reward for completing ${c.title} — earn ${c.pointsEarned} points`}
                        className="py-2.5 px-4 bg-brand-green hover:bg-brand-green/90 text-brand-bg font-heading font-semibold text-xs rounded-xl cursor-pointer active:scale-95 transition-all w-32 text-center"
                      >
                        Claim Reward
                      </button>
                      <button
                        onClick={() => handleToggleActive(c.id)}
                        aria-label={`Opt out of ${c.title} challenge`}
                        className="p-2 border border-white/10 hover:border-white/20 text-gray-400 hover:text-white rounded-xl text-xs cursor-pointer"
                      >
                        Opt Out
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleToggleActive(c.id)}
                      aria-label={`Accept the ${c.title} challenge`}
                      className="py-2.5 px-5 border border-brand-teal text-brand-teal hover:bg-brand-teal/5 font-heading font-bold text-xs rounded-xl cursor-pointer"
                    >
                      Accept Challenge
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* RIGHT: Score panel */}
      <aside
        id="challenges-right-area"
        aria-label="Your challenge score and milestones"
        className="lg:col-span-4 space-y-6 lg:sticky lg:top-24"
      >
        <div className="glass-premium p-6 rounded-3xl border border-white/5 relative overflow-hidden text-center space-y-5">
          <div className="absolute top-0 right-0 w-28 h-28 bg-brand-green/5 blur-3xl rounded-full" aria-hidden="true" />
          <Trophy className="w-10 h-10 text-yellow-500 mx-auto animate-pulse" aria-hidden="true" />

          <div className="space-y-1">
            <span className="text-[11px] font-mono tracking-widest text-gray-400 block uppercase font-bold">Total Points Earned</span>
            <p
              className="text-4xl font-space font-extrabold text-white font-mono tracking-tight"
              aria-label={`${score} points earned`}
            >
              {score}
              <span className="text-sm font-sans font-normal text-gray-400 ml-1">pts</span>
            </p>
          </div>

          <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden" role="presentation">
            <div
              className="bg-brand-green h-full rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, (score / 400) * 100)}%` }}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 text-center text-xs">
            <div className="bg-white/5 p-3 rounded-xl border border-white/5">
              <span className="text-gray-400 block text-[10px]">Active</span>
              <span className="text-white font-space font-extrabold text-lg" aria-label={`${activeCount} active challenges`}>{activeCount}</span>
            </div>
            <div className="bg-white/5 p-3 rounded-xl border border-white/5">
              <span className="text-gray-400 block text-[10px]">Completed</span>
              <span className="text-brand-green font-space font-extrabold text-lg" aria-label={`${completedCount} completed challenges`}>{completedCount}</span>
            </div>
          </div>
        </div>

        {/* Milestones */}
        <div className="glass-premium p-6 rounded-3xl border border-white/5 space-y-4">
          <span className="text-xs font-mono tracking-widest text-brand-teal uppercase font-bold block">Milestone Rewards</span>
          <ul className="space-y-3" aria-label="Achievement milestones">
            {MILESTONES.map((m) => {
              const unlocked = score >= m.minScore;
              return (
                <li
                  key={m.title}
                  className={`flex items-center gap-3 bg-white/5 p-3 rounded-xl border border-white/5 ${
                    unlocked ? "opacity-100" : "opacity-35"
                  }`}
                  aria-label={`${m.title} — ${unlocked ? "unlocked" : "locked"} — ${m.desc}`}
                >
                  <span className="text-2xl" aria-hidden="true">{m.icon}</span>
                  <div className="text-left space-y-0.5">
                    <span className="text-xs font-heading font-extrabold text-white block">{m.title}</span>
                    <span className="text-[10px] text-gray-400 block">{m.desc}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </aside>
    </div>
  );
});

export default MissionsView;
