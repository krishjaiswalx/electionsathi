import React, { useState } from 'react';
import { Plus, Minus, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const faqs = [
  {
    question: "Who can register to vote?",
    answer: "Every Indian citizen who has reached the age of 18 on the qualifying date (usually 1st January of the year) is eligible to be registered as a voter in the electoral roll of the constituency where they ordinarily reside."
  },
  {
    question: "How can I check if my name is on the electoral roll?",
    answer: "You can check your name on the electoral roll by visiting the official NVSP portal (electoralsearch.in) and searching either by your details (name, age, state, district) or by your EPIC number."
  },
  {
    question: "What is an EPIC number?",
    answer: "EPIC stands for Electors Photo Identity Card. The EPIC number is the unique identification number printed on your Voter ID card."
  },
  {
    question: "Can I vote if I don't have my physical Voter ID card?",
    answer: "Yes, you can vote even if you don't have your physical Voter ID card, provided your name is in the electoral roll. You must carry one of the alternative photo identity documents approved by the Election Commission, such as Aadhaar Card, PAN Card, or Passport."
  },
  {
    question: "How do I change my address in the voter ID?",
    answer: "To change your address within the same constituency or to a different one, you need to fill Form 8 on the NVSP portal or the Voter Helpline App."
  }
];

const FAQ = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [openIndex, setOpenIndex] = useState(0);

  const filteredFaqs = faqs.filter(faq => 
    faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold mb-4">Frequently Asked Questions</h1>
        <p className="text-gray-600">Find answers to common queries about the voting process in India.</p>
      </div>

      <div className="relative mb-10">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        <input 
          type="text" 
          placeholder="Search for questions..."
          className="w-full pl-12 pr-4 py-4 bg-white border border-gray-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-saffron/20 outline-none transition-all"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="space-y-4">
        {filteredFaqs.length > 0 ? (
          filteredFaqs.map((faq, index) => (
            <div 
              key={index} 
              className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm"
            >
              <button 
                onClick={() => setOpenIndex(openIndex === index ? -1 : index)}
                className="w-full px-6 py-5 text-left flex justify-between items-center hover:bg-slate-50 transition-colors"
              >
                <span className="font-bold text-gray-800">{faq.question}</span>
                <div className={`shrink-0 ml-4 transition-transform duration-300 ${openIndex === index ? 'rotate-180' : 'rotate-0'}`}>
                  {openIndex === index ? <Minus className="text-saffron" /> : <Plus className="text-gray-400" />}
                </div>
              </button>
              
              <AnimatePresence>
                {openIndex === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="px-6 pb-6 text-gray-600 leading-relaxed border-t border-gray-50 pt-4">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))
        ) : (
          <div className="text-center py-10 text-gray-500">
            No results found for "{searchTerm}"
          </div>
        )}
      </div>

      <div className="mt-16 text-center p-8 bg-slate-50 rounded-3xl">
        <h3 className="font-bold mb-2">Still have questions?</h3>
        <p className="text-gray-500 text-sm mb-6">Our team is here to help you with any specific queries you might have.</p>
        <button className="btn-outline">Contact Support</button>
      </div>
    </div>
  );
};

export default FAQ;
