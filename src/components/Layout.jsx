import React from 'react';
import Navbar from './Navbar';

const Layout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-grow">
        {children}
      </main>
      <footer className="bg-white border-t border-gray-100 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-saffron rounded-full"></div>
              <span className="font-bold text-gray-900">Election Sathi</span>
            </div>
            <p className="text-sm text-gray-500">
              © {new Date().getFullYear()} Election Sathi. Made with ❤️ for Democracy.
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-sm text-gray-500 hover:text-saffron">Privacy</a>
              <a href="#" className="text-sm text-gray-500 hover:text-saffron">Terms</a>
              <a href="#" className="text-sm text-gray-500 hover:text-saffron">Contact</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
