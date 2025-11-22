import React, { useState } from 'react';
import { WeeklyTask } from '../types';
import { CheckCircle2, Circle, Activity, Calendar } from 'lucide-react';
import { LineChart, Line, XAxis, Tooltip, ResponsiveContainer } from 'recharts';

const mockHistory = [
  { day: 'Mon', score: 65 },
  { day: 'Tue', score: 72 },
  { day: 'Wed', score: 68 },
  { day: 'Thu', score: 85 },
  { day: 'Fri', score: 80 },
  { day: 'Sat', score: 90 },
  { day: 'Sun', score: 88 },
];

const MentalWealth: React.FC = () => {
  const [tasks, setTasks] = useState<WeeklyTask[]>([
    { id: '1', text: '10 min Mindfulness Meditation', completed: true, category: 'mindfulness' },
    { id: '2', text: 'Write 3 things you are grateful for', completed: false, category: 'gratitude' },
    { id: '3', text: 'Go for a 20 minute walk', completed: false, category: 'exercise' },
    { id: '4', text: 'Call a friend just to chat', completed: false, category: 'joy' },
    { id: '5', text: 'No screens 1 hour before bed', completed: false, category: 'mindfulness' },
  ]);

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  return (
    <div className="h-full overflow-y-auto p-6 space-y-8">
      
      {/* Weekly Breakdown Chart */}
      <div className="bg-white/5 p-6 rounded-3xl border border-white/10">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Activity className="text-blue-400" />
            Weekly Flow
          </h3>
          <span className="text-sm text-gray-400 bg-white/5 px-3 py-1 rounded-full">Last 7 Days</span>
        </div>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={mockHistory}>
              <XAxis dataKey="day" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                itemStyle={{ color: '#fff' }}
              />
              <Line 
                type="monotone" 
                dataKey="score" 
                stroke="#818cf8" 
                strokeWidth={3} 
                dot={{ fill: '#818cf8', r: 4 }} 
                activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Weekly To-Do */}
      <div className="bg-white/5 p-6 rounded-3xl border border-white/10">
         <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Calendar className="text-purple-400" />
            Mental Wealth Tasks
          </h3>
          <span className="text-xs font-mono text-gray-500">RESET: 2 DAYS</span>
        </div>
        
        <div className="space-y-3">
          {tasks.map(task => (
            <div 
              key={task.id}
              onClick={() => toggleTask(task.id)}
              className={`p-4 rounded-xl flex items-center gap-4 cursor-pointer transition-all hover:bg-white/10 ${task.completed ? 'bg-green-900/20 border border-green-900/50' : 'bg-white/5 border border-transparent'}`}
            >
              {task.completed ? (
                <CheckCircle2 className="w-6 h-6 text-green-400 flex-shrink-0" />
              ) : (
                <Circle className="w-6 h-6 text-gray-500 flex-shrink-0" />
              )}
              
              <div className="flex-1">
                <p className={`font-medium ${task.completed ? 'text-gray-400 line-through' : 'text-gray-200'}`}>
                  {task.text}
                </p>
                <span className="text-[10px] uppercase tracking-wider text-gray-500">
                  {task.category}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Tip Card */}
      <div className="bg-gradient-to-r from-orange-900/40 to-red-900/40 p-6 rounded-3xl border border-white/10">
        <h3 className="font-bold text-orange-200 mb-2">💡 Insight of the Day</h3>
        <p className="text-sm text-orange-100/80 italic">
          "Your burnout levels were higher yesterday. Try to prioritize the 'No screens' task tonight to reset your circadian rhythm."
        </p>
      </div>

    </div>
  );
};

export default MentalWealth;