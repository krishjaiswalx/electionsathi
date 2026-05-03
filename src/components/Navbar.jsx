import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { Menu, X, LogOut, User, Languages } from 'lucide-react';

const Navbar = () => {
  const { user, userData, logout } = useAuth();
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'hi' : 'en';
    i18n.changeLanguage(newLang);
  };

  const navLinks = [
    { name: t('nav.home'), path: '/' },
    { name: t('nav.guide'), path: '/guide' },
    { name: t('nav.timeline'), path: '/timeline' },
    { name: t('nav.checklist'), path: '/checklist' },
    { name: t('nav.myArea'), path: '/my-area' },
    { name: t('nav.faq'), path: '/faq' },
  ];

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center gap-2">
              <div className="w-8 h-8 bg-saffron rounded-full flex items-center justify-center">
                <span className="text-white font-bold">ES</span>
              </div>
              <span className="text-xl font-bold text-gray-900 hidden sm:block">
                {t('common.appName')}
              </span>
            </Link>
            <div className="hidden md:ml-8 md:flex md:space-x-4">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="text-gray-600 hover:text-saffron px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="hidden md:flex items-center space-x-4">
            <button
              onClick={toggleLanguage}
              className="p-2 text-gray-500 hover:text-saffron transition-colors"
              title="Change Language"
            >
              <Languages size={20} />
            </button>

            {user ? (
              <div className="flex items-center gap-4">
                <Link to="/profile" className="flex items-center gap-2 hover:opacity-80 transition-opacity" title="Edit Profile">
                  <img src={userData?.photoURL || user?.photoURL || `https://ui-avatars.com/api/?name=${user.displayName || 'User'}&background=FF9933&color=fff`} alt={user.displayName} className="w-8 h-8 rounded-full border border-gray-200 object-cover" />
                  <span className="text-sm font-medium text-gray-700">{user.displayName}</span>
                </Link>
                <button
                  onClick={logout}
                  className="p-2 text-gray-500 hover:text-red-500 transition-colors"
                  title={t('common.logout')}
                >
                  <LogOut size={20} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => navigate('/signup')}
                className="btn-primary text-sm"
              >
                {t('common.login')}
              </button>
            )}
          </div>

          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-b border-gray-100 pb-4 px-4 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-saffron hover:bg-gray-50"
              onClick={() => setIsOpen(false)}
            >
              {link.name}
            </Link>
          ))}
          <div className="pt-4 flex items-center justify-between border-t border-gray-100">
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-2 px-3 py-2 text-gray-700"
            >
              <Languages size={20} />
              <span>{i18n.language === 'en' ? 'Hindi' : 'English'}</span>
            </button>
            {user ? (
              <button
                onClick={logout}
                className="flex items-center gap-2 px-3 py-2 text-red-500"
              >
                <LogOut size={20} />
                <span>{t('common.logout')}</span>
              </button>
            ) : (
              <button
                onClick={() => { navigate('/signup'); setIsOpen(false); }}
                className="btn-primary w-full"
              >
                {t('common.login')}
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
