import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Camera, User, Phone, Mail, Check, Upload, Loader2, ShieldCheck } from 'lucide-react';
import { auth, db, storage } from '../firebase/config';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { doc, setDoc } from 'firebase/firestore';
import { RecaptchaVerifier, linkWithPhoneNumber, updatePhoneNumber, PhoneAuthProvider } from 'firebase/auth';

const Profile = () => {
  const { user, userData, updateUserProfile } = useAuth();
  
  const [name, setName] = useState(user?.displayName || '');
  const [email] = useState(user?.email || '');
  const [mobile, setMobile] = useState(user?.phoneNumber || '');
  const [photoURL, setPhotoURL] = useState(userData?.photoURL || user?.photoURL || '');
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  
  // Image Upload
  const fileInputRef = useRef(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  // OTP State
  const [otp, setOtp] = useState('');
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [sendingOtp, setSendingOtp] = useState(false);

  // Initialize Recaptcha
  useEffect(() => {
    if (!window.recaptchaVerifier && auth) {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible'
      });
    }
  }, []);

  const handleImageClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const compressImage = (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 120; // Aggressive compression for Base64 storage
          const MAX_HEIGHT = 120;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.5)); // Low quality for small string
        };
      };
    });
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError("Please select a valid image file");
      return;
    }
    
    setUploadingImage(true);
    setError('');
    
    try {
      const compressedBase64 = await compressImage(file);
      setPhotoURL(compressedBase64);
      
      // Auto-save photo change immediately
      await updateUserProfile(name, compressedBase64);
      setMessage("Profile photo updated successfully!");
    } catch (err) {
      console.error(err);
      setError("Failed to update profile image. Try again.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSendOtp = async () => {
    if (!mobile || mobile.length < 10) {
      setError("Please enter a valid mobile number.");
      return;
    }
    
    // Add default country code if missing
    let formattedMobile = mobile;
    if (!formattedMobile.startsWith('+')) {
      formattedMobile = `+91${formattedMobile}`;
      setMobile(formattedMobile);
    }

    setSendingOtp(true);
    setError('');
    setMessage('');
    
    try {
      if (user?.phoneNumber) {
        const provider = new PhoneAuthProvider(auth);
        const verId = await provider.verifyPhoneNumber(formattedMobile, window.recaptchaVerifier);
        setConfirmationResult({ verificationId: verId, isUpdate: true });
      } else {
        const result = await linkWithPhoneNumber(auth.currentUser, formattedMobile, window.recaptchaVerifier);
        setConfirmationResult(result);
      }
      setShowOtpInput(true);
      setMessage(`OTP sent to ${formattedMobile}`);
    } catch (err) {
      console.error("OTP Send Error:", err);
      if (err.code === 'auth/credential-already-in-use' || err.code === 'auth/account-exists-with-different-credential') {
        setError("This phone number is already linked to another account. Please use a different number.");
      } else {
        setError(err.message || "Failed to send OTP. Try again.");
      }
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp || otp.length < 6) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      if (confirmationResult.isUpdate) {
        const credential = PhoneAuthProvider.credential(confirmationResult.verificationId, otp);
        await updatePhoneNumber(auth.currentUser, credential);
      } else {
        await confirmationResult.confirm(otp);
      }
      
      const userRef = doc(db, 'users', user.uid);
      await setDoc(userRef, { mobile: mobile }, { merge: true });
      
      setShowOtpInput(false);
      setMessage("Mobile number verified and updated successfully!");
    } catch (err) {
      console.error("Verify OTP Error:", err);
      if (err.code === 'auth/invalid-verification-code') {
        setError("Invalid OTP code. Please check and try again.");
      } else {
        setError(err.message || "Verification failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');
    
    try {
      await updateUserProfile(name, photoURL);
      
      // Ensure firestore is synced with current mobile if already verified
      const userRef = doc(db, 'users', user.uid);
      await setDoc(userRef, { 
        name,
        photoURL,
        mobile: user.phoneNumber || mobile 
      }, { merge: true });

      setMessage('Profile details updated successfully!');
    } catch (err) {
      setError('Failed to update profile. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const isPhoneVerified = user?.phoneNumber === mobile && mobile !== '';

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div id="recaptcha-container"></div>
      
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Profile Dashboard</h1>
        <p className="text-gray-600">Manage your account details, photo, and verifications</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left Column: Photo & Email */}
        <div className="md:col-span-1 space-y-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6 text-center"
          >
            <div className="relative group w-32 h-32 mx-auto mb-4 cursor-pointer" onClick={handleImageClick}>
              <img 
                src={photoURL || userData?.photoURL || `https://ui-avatars.com/api/?name=${name || 'User'}&background=FF9933&color=fff`} 
                alt="Profile" 
                className="w-full h-full rounded-full object-cover border-4 border-white shadow-md transition-all group-hover:brightness-75"
              />
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                {uploadingImage ? <Loader2 className="animate-spin text-white" size={28} /> : <Camera className="text-white drop-shadow-md" size={28} />}
              </div>
              
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImageChange} 
                accept="image/*" 
                className="hidden" 
              />
            </div>
            
            <h3 className="font-bold text-lg text-gray-900">{name || 'User'}</h3>
            <p className="text-sm text-gray-500 mb-4">{email}</p>
            
            <button 
              onClick={handleImageClick}
              disabled={uploadingImage}
              className="text-saffron text-sm font-bold flex items-center justify-center gap-2 mx-auto hover:underline"
            >
              <Upload size={16} /> {uploadingImage ? 'Uploading...' : 'Change Photo'}
            </button>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-6"
          >
            <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <ShieldCheck className="text-green" size={20} /> Account Security
            </h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Email Status</span>
                <span className="px-2 py-1 bg-green-50 text-green-700 rounded-md font-medium text-xs">Verified</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Phone Status</span>
                {user?.phoneNumber ? (
                  <span className="px-2 py-1 bg-green-50 text-green-700 rounded-md font-medium text-xs">Verified</span>
                ) : (
                  <span className="px-2 py-1 bg-yellow-50 text-yellow-700 rounded-md font-medium text-xs">Pending</span>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right Column: Edit Form */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="md:col-span-2 glass-card p-8"
        >
          <h2 className="text-xl font-bold mb-6 border-b border-gray-100 pb-4">Personal Information</h2>
          
          <form onSubmit={handleUpdateProfile} className="space-y-6">
            
            {/* Name Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  required
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-saffron/20 focus:border-saffron transition-all"
                  placeholder="Your Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>

            {/* Email Field (Readonly) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="email"
                  disabled
                  className="w-full pl-10 pr-4 py-3 bg-gray-100 border border-gray-200 rounded-lg text-gray-500 cursor-not-allowed"
                  value={email}
                />
              </div>
              <p className="text-xs text-gray-400 mt-1">Email cannot be changed directly for security reasons.</p>
            </div>

            {/* Mobile Number Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mobile Number</label>
              <div className="flex gap-2">
                <div className="relative flex-grow">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="tel"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-saffron/20 focus:border-saffron transition-all"
                    placeholder="+91 9876543210"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                  />
                </div>
                {!isPhoneVerified && (
                  <button 
                    type="button"
                    onClick={handleSendOtp}
                    disabled={sendingOtp || showOtpInput}
                    className="px-4 py-3 bg-blue-50 text-blue-600 font-bold rounded-lg border border-blue-200 hover:bg-blue-100 transition-colors whitespace-nowrap"
                  >
                    {sendingOtp ? <Loader2 className="animate-spin mx-auto" size={20} /> : 'Verify OTP'}
                  </button>
                )}
                {isPhoneVerified && (
                  <div className="px-4 py-3 bg-green-50 text-green-600 font-bold rounded-lg border border-green-200 flex items-center justify-center">
                    <Check size={20} />
                  </div>
                )}
              </div>
            </div>

            {/* OTP Input Section */}
            {showOtpInput && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="bg-blue-50/50 p-4 rounded-xl border border-blue-100"
              >
                <label className="block text-sm font-medium text-blue-900 mb-2">Enter 6-Digit OTP</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength="6"
                    className="w-full px-4 py-3 bg-white border border-blue-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-400 transition-all text-center tracking-[0.5em] font-bold text-lg"
                    placeholder="••••••"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleVerifyOtp();
                      }
                    }}
                  />
                  <button 
                    type="button"
                    onClick={handleVerifyOtp}
                    disabled={loading}
                    className="px-6 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
                  >
                    {loading ? <Loader2 className="animate-spin mx-auto" size={20} /> : 'Confirm'}
                  </button>
                </div>
              </motion.div>
            )}

            {/* Messages */}
            {message && (
              <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg flex items-center gap-2 text-sm">
                <Check size={16} /> {message}
              </div>
            )}
            
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <div className="pt-6 border-t border-gray-100">
              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary py-3 flex items-center justify-center gap-2 text-lg"
              >
                {loading && !showOtpInput ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  'Save Profile Changes'
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default Profile;
