import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, MapPin, Calendar, BookOpen } from 'lucide-react';

const Home = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();

  const features = [
    {
      title: t('nav.guide'),
      desc: "Step-by-step interactive guide for new and existing voters.",
      icon: <BookOpen className="text-saffron" size={24} />,
      path: "/guide",
      color: "bg-orange-50"
    },
    {
      title: t('nav.timeline'),
      desc: "Stay updated with important dates and election phases.",
      icon: <Calendar className="text-blue-600" size={24} />,
      path: "/timeline",
      color: "bg-blue-50"
    },
    {
      title: t('nav.checklist'),
      desc: "Your personalized voting readiness checklist.",
      icon: <CheckCircle className="text-green" size={24} />,
      path: "/checklist",
      color: "bg-green-50"
    },
    {
      title: t('nav.myArea'),
      desc: "Find your polling station and local election info.",
      icon: <MapPin className="text-red-500" size={24} />,
      path: "/my-area",
      color: "bg-red-50"
    }
  ];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative bg-white py-20 overflow-hidden">
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-saffron opacity-5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-96 h-96 bg-green opacity-5 rounded-full blur-3xl"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-5xl md:text-6xl font-extrabold text-gray-900 mb-6"
          >
            {t('home.heroTitle')}
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto"
          >
            {t('home.heroSubtitle')}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.4 }}
          >
            {user ? (
              <button 
                onClick={() => navigate('/guide')}
                className="btn-primary text-lg px-8 py-3"
              >
                {t('home.getStarted')}
              </button>
            ) : (
              <button 
                onClick={() => navigate('/login')}
                className="btn-primary text-lg px-8 py-3"
              >
                {t('common.login')}
              </button>
            )}
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">Core Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                whileHover={{ y: -5 }}
                className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all cursor-pointer"
                onClick={() => navigate(feature.path)}
              >
                <div className={`${feature.color} w-12 h-12 rounded-xl flex items-center justify-center mb-6`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Quote Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="w-16 h-1 bg-saffron mx-auto mb-8"></div>
          <blockquote className="text-2xl font-medium italic text-gray-700 leading-relaxed">
            "Your vote is your voice, and your voice is your power. Democracy is not just a right, it's a responsibility we all share."
          </blockquote>
          <div className="w-16 h-1 bg-green mx-auto mt-8"></div>
        </div>
      </section>
    </div>
  );
};

export default Home;
