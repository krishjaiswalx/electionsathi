import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getUserProfile, updateChecklist } from '../services/userService';
import { CheckCircle2, Circle, Save, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

const checklistItems = [
  { id: 'enrolled', label: 'Registered in Electoral Roll' },
  { id: 'voterId', label: 'Have physical Voter ID card' },
  { id: 'boothLocated', label: 'Know Polling Booth location' },
  { id: 'candidatesInfo', label: 'Researched Candidates in area' },
  { id: 'notifiedWork', label: 'Informed employer/workplace' },
  { id: 'idDocs', label: 'Ready with valid ID documents' }
];

const Checklist = () => {
  const { user } = useAuth();
  const [progress, setProgress] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProgress = async () => {
      if (user) {
        const profile = await getUserProfile(user.uid);
        if (profile && profile.checklistProgress) {
          setProgress(profile.checklistProgress);
        }
      }
      setLoading(false);
    };
    fetchProgress();
  }, [user]);

  const handleToggle = async (itemId) => {
    const newStatus = !progress[itemId];
    const newProgress = { ...progress, [itemId]: newStatus };
    setProgress(newProgress);
    
    setSaving(true);
    try {
      await updateChecklist(user.uid, itemId, newStatus);
    } catch (error) {
      console.error("Failed to update checklist", error);
    } finally {
      setSaving(false);
    }
  };

  const completedCount = Object.values(progress).filter(Boolean).length;
  const percentage = Math.round((completedCount / checklistItems.length) * 100);

  if (loading) return (
    <div className="max-w-2xl mx-auto px-4 py-20 flex justify-center">
      <RefreshCw className="animate-spin text-saffron" size={32} />
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">My Voting Checklist</h1>
        <p className="text-gray-600">Keep track of your preparation for the election day.</p>
      </div>

      <div className="glass-card p-6 mb-8">
        <div className="flex justify-between items-end mb-4">
          <div>
            <span className="text-2xl font-bold text-saffron">{percentage}%</span>
            <span className="text-gray-500 ml-2 text-sm font-medium">Progress</span>
          </div>
          <span className="text-sm text-gray-400">{completedCount} of {checklistItems.length} tasks</span>
        </div>
        <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            className="h-full bg-green"
          />
        </div>
      </div>

      <div className="space-y-4">
        {checklistItems.map((item) => (
          <motion.div
            key={item.id}
            whileTap={{ scale: 0.99 }}
            onClick={() => handleToggle(item.id)}
            className={`flex items-center p-4 rounded-xl border-2 transition-all cursor-pointer ${
              progress[item.id] 
                ? 'bg-green/5 border-green/20' 
                : 'bg-white border-gray-100 hover:border-saffron/30'
            }`}
          >
            <div className={`mr-4 ${progress[item.id] ? 'text-green' : 'text-gray-300'}`}>
              {progress[item.id] ? <CheckCircle2 size={24} /> : <Circle size={24} />}
            </div>
            <span className={`font-medium flex-grow ${progress[item.id] ? 'text-green-700' : 'text-gray-700'}`}>
              {item.label}
            </span>
            {saving && progress[item.id] && (
              <Save size={14} className="text-gray-300 animate-pulse" />
            )}
          </motion.div>
        ))}
      </div>

      {percentage === 100 && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-10 p-6 bg-green text-white rounded-2xl text-center shadow-lg shadow-green/20"
        >
          <h3 className="text-xl font-bold mb-1">🎉 You're fully prepared!</h3>
          <p className="opacity-90">Great job! You are ready to make your vote count.</p>
        </motion.div>
      )}
    </div>
  );
};

export default Checklist;
