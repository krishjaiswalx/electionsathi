import React, { useState, useEffect } from 'react';
import { getElections } from '../services/electionService';
import { Calendar, Clock, MapPin, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const Timeline = () => {
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchElections = async () => {
      try {
        const data = await getElections();
        setElections(data);
      } catch (error) {
        console.error("Error fetching elections", error);
      } finally {
        setLoading(false);
      }
    };
    fetchElections();
  }, []);

  // Sample data if Firestore is empty
  const sampleElections = [
    {
      id: '1',
      title: 'General Elections 2024 - Phase 1',
      date: 'April 19, 2024',
      status: 'Completed',
      states: ['Tamil Nadu', 'Rajasthan', 'Uttar Pradesh'],
      description: 'The first phase of the world\'s largest democratic exercise.'
    },
    {
      id: '2',
      title: 'General Elections 2024 - Phase 2',
      date: 'April 26, 2024',
      status: 'Upcoming',
      states: ['Kerala', 'Karnataka', 'Rajasthan'],
      description: 'Second phase covering critical southern and western states.'
    },
    {
      id: '3',
      title: 'General Elections 2024 - Phase 3',
      date: 'May 07, 2024',
      status: 'Upcoming',
      states: ['Gujarat', 'Maharashtra', 'Karnataka'],
      description: 'Focus shifts to western industrial heartlands.'
    }
  ];

  const displayElections = elections.length > 0 ? elections : sampleElections;

  if (loading) return <div className="p-20 text-center">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="mb-12 text-center">
        <h1 className="text-3xl font-bold mb-4">Election Timeline</h1>
        <p className="text-gray-600">Track the phases and important dates of ongoing and upcoming elections.</p>
      </div>

      <div className="relative border-l-2 border-gray-100 ml-4 md:ml-8 pl-8 space-y-12">
        {displayElections.map((election, index) => (
          <motion.div 
            key={election.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="relative"
          >
            {/* Timeline Dot */}
            <div className={`absolute -left-[41px] top-0 w-5 h-5 rounded-full border-4 border-white shadow-sm ${
              election.status === 'Completed' ? 'bg-gray-400' : 'bg-saffron'
            }`}></div>
            
            <div className="glass-card p-6 hover:border-saffron/30 transition-colors">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                  election.status === 'Completed' ? 'bg-gray-100 text-gray-500' : 'bg-saffron/10 text-saffron'
                }`}>
                  {election.status}
                </span>
                <div className="flex items-center text-gray-500 text-sm gap-2">
                  <Calendar size={16} />
                  <span>{election.date}</span>
                </div>
              </div>

              <h3 className="text-xl font-bold mb-2">{election.title}</h3>
              <p className="text-gray-600 mb-6">{election.description}</p>
              
              <div className="flex flex-wrap gap-2">
                <div className="flex items-center gap-1 text-xs font-medium text-gray-500 bg-slate-50 px-2 py-1 rounded">
                  <MapPin size={12} />
                  States: {election.states.join(', ')}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-16 p-6 bg-blue-50 border border-blue-100 rounded-2xl flex gap-4">
        <AlertCircle className="text-blue-600 shrink-0" />
        <div>
          <h4 className="font-bold text-blue-900">Note for Voters</h4>
          <p className="text-sm text-blue-700 leading-relaxed">
            Dates are subject to change as per Election Commission notifications. Please check the official NVSP portal for the most accurate and real-time information.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Timeline;
