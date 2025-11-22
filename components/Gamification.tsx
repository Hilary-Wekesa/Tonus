import React from 'react';
import { UserState, Emotion, EMOTION_COLORS } from '../types';
import { Trophy, Flame, Sprout, Lock } from 'lucide-react';

interface GamificationProps {
  user: UserState;
}

const Gamification: React.FC<GamificationProps> = ({ user }) => {
  // Determine Plant Image based on stage
  const getPlantImage = (stage: number) => {
    // Using picsum as placeholders, ideally these are custom SVGs
    // Stage 0: Seed, Stage 5: Full Tree
    if (stage === 0) return "🌱";
    if (stage < 3) return "🌿";
    if (stage < 5) return "🪴";
    return "🌳";
  };

  return (
    <div className="h-full overflow-y-auto p-6 space-y-8">
      {/* Header Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white/5 p-4 rounded-2xl flex flex-col items-center justify-center border border-white/10">
          <Trophy className="w-6 h-6 text-yellow-400 mb-2" />
          <span className="text-2xl font-bold">{user.points}</span>
          <span className="text-xs text-gray-400">Points</span>
        </div>
        <div className="bg-white/5 p-4 rounded-2xl flex flex-col items-center justify-center border border-white/10">
          <Flame className="w-6 h-6 text-orange-500 mb-2" />
          <span className="text-2xl font-bold">{user.streak}</span>
          <span className="text-xs text-gray-400">Day Streak</span>
        </div>
        <div className="bg-white/5 p-4 rounded-2xl flex flex-col items-center justify-center border border-white/10">
          <Sprout className="w-6 h-6 text-green-400 mb-2" />
          <span className="text-2xl font-bold">Lvl {user.level}</span>
          <span className="text-xs text-gray-400">Mental Wealth</span>
        </div>
      </div>

      {/* Avatar & Plant Section */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Avatar - "Labubu" style placeholder */}
        <div className="bg-gradient-to-b from-indigo-900/50 to-purple-900/50 rounded-3xl p-6 relative overflow-hidden border border-white/10 flex flex-col items-center">
          <h3 className="text-lg font-semibold mb-4">Your Guardian</h3>
          <div className="w-40 h-40 bg-gray-800 rounded-full flex items-center justify-center text-6xl shadow-[0_0_30px_rgba(168,85,247,0.4)] animate-pulse">
            👾
          </div>
          <p className="mt-4 text-sm text-gray-300 text-center">
            "I'm feeling calm today. Let's keep it up!"
          </p>
        </div>

        {/* Emotional Growth Plant */}
        <div className="bg-gradient-to-b from-green-900/50 to-emerald-900/50 rounded-3xl p-6 relative overflow-hidden border border-white/10 flex flex-col items-center">
          <h3 className="text-lg font-semibold mb-4">Growth Garden</h3>
          <div className="w-40 h-40 flex items-center justify-center text-8xl drop-shadow-2xl transition-transform hover:scale-110 cursor-pointer">
            {getPlantImage(user.plantStage)}
          </div>
          <div className="w-full bg-gray-700 h-2 rounded-full mt-6 overflow-hidden">
            <div className="bg-green-400 h-full w-3/4" />
          </div>
          <p className="mt-2 text-xs text-green-300">75% to next growth stage</p>
        </div>
      </div>

      {/* Collection / Unlocked Emotions */}
      <div>
        <h3 className="text-xl font-bold mb-4">Emotion Palette</h3>
        <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
          {Object.values(Emotion).map((emo) => {
            const isUnlocked = user.unlockedEmotions.includes(emo);
            return (
              <div 
                key={emo}
                className={`aspect-square rounded-xl flex flex-col items-center justify-center p-2 transition-all ${isUnlocked ? 'bg-white/10 scale-100' : 'bg-black/40 opacity-50 grayscale'}`}
              >
                {isUnlocked ? (
                  <div 
                    className="w-6 h-6 rounded-full mb-2 shadow-[0_0_10px_currentColor]"
                    style={{ backgroundColor: EMOTION_COLORS[emo], color: EMOTION_COLORS[emo] }} 
                  />
                ) : (
                  <Lock className="w-6 h-6 text-gray-600 mb-2" />
                )}
                <span className="text-[10px] uppercase tracking-wider text-center truncate w-full">
                  {isUnlocked ? emo : '???'}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Gamification;