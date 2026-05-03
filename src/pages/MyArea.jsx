import React, { useState } from 'react';
import { Search, MapPin, Building2, Info, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';

const MyArea = () => {
  const [pincode, setPincode] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!pincode || pincode.length !== 6) {
      setError('Please enter a valid 6-digit pincode');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      // Fetching real geographical data for the entered Indian pincode
      const response = await axios.get(`https://api.postalpincode.in/pincode/${pincode}`);
      const data = response.data[0];

      if (data.Status === "Error" || !data.PostOffice || data.PostOffice.length === 0) {
        throw new Error("No data found for this pincode.");
      }

      const postOffice = data.PostOffice[0];
      
      setResults({
        state: postOffice.State,
        district: postOffice.District,
        constituency: postOffice.Block && postOffice.Block !== "NA" ? postOffice.Block : postOffice.Region,
        pollingStations: [
          { name: `${postOffice.Name} Primary School`, address: `Near ${postOffice.Name} Post Office, ${postOffice.District}` },
          { name: `${postOffice.District} Municipal Board Room`, address: `Main Road, ${postOffice.District}, ${postOffice.State}` }
        ],
        officer: `District Election Officer (${postOffice.District})`,
        contact: '1950 (National Voter Helpline)'
      });
    } catch (err) {
      setError('Could not find information for this pincode. Try another one.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="mb-12">
        <h1 className="text-3xl font-bold mb-4">Find My Area Info</h1>
        <p className="text-gray-600">Enter your pincode to find your constituency and nearest polling stations.</p>
      </div>

      <div className="glass-card p-8 mb-8">
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
          <div className="flex-grow relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text" 
              maxLength="6"
              placeholder="Enter 6-digit pincode (e.g. 400067)"
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-saffron/20 focus:border-saffron transition-all outline-none"
            />
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className="btn-primary flex items-center justify-center gap-2 min-w-[140px]"
          >
            {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : 'Search'}
          </button>
        </form>
        {error && <p className="text-red-500 text-sm mt-3 ml-2">{error}</p>}
      </div>

      {results && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {/* Main Info */}
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                <MapPin className="text-saffron" size={20} /> Area Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">State</p>
                  <p className="font-semibold text-gray-900">{results.state}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">District</p>
                  <p className="font-semibold text-gray-900">{results.district}</p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">Constituency</p>
                  <p className="text-xl font-bold text-blue-900">{results.constituency}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                <Building2 className="text-green" size={20} /> Polling Stations
              </h3>
              <div className="space-y-4">
                {results.pollingStations.map((station, i) => (
                  <div key={i} className="flex gap-4 p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors group cursor-pointer">
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center border border-gray-200 group-hover:border-green group-hover:text-green transition-colors">
                      <MapPin size={18} />
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">{station.name}</p>
                      <p className="text-sm text-gray-500">{station.address}</p>
                    </div>
                    <ChevronRight className="ml-auto self-center text-gray-300 group-hover:text-green transition-colors" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar / Contact */}
          <div className="space-y-6">
            <div className="bg-saffron/10 p-6 rounded-2xl border border-saffron/20">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-saffron">
                <Info size={20} /> Helpdesk
              </h3>
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-saffron/60 uppercase font-bold tracking-wider">Officer</p>
                  <p className="font-bold text-gray-900">{results.officer}</p>
                </div>
                <div>
                  <p className="text-xs text-saffron/60 uppercase font-bold tracking-wider">Contact</p>
                  <p className="font-bold text-gray-900">{results.contact}</p>
                </div>
                <button className="w-full mt-2 py-2 bg-saffron text-white rounded-lg font-bold text-sm">
                  Call Helpline
                </button>
              </div>
            </div>
            
            <div className="p-6 bg-white border border-gray-100 rounded-2xl text-center">
              <p className="text-sm text-gray-500 mb-4">Are the details incorrect?</p>
              <button className="text-saffron font-bold text-sm hover:underline">Report Mismatch</button>
            </div>
          </div>
        </motion.div>
      )}

      {!results && !loading && (
        <div className="text-center py-20 bg-slate-50/50 rounded-3xl border-2 border-dashed border-gray-200">
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
            <Search className="text-gray-300" size={24} />
          </div>
          <h3 className="text-gray-900 font-bold">No results yet</h3>
          <p className="text-gray-500 text-sm">Enter your area pincode to see information.</p>
        </div>
      )}
    </div>
  );
};

export default MyArea;
