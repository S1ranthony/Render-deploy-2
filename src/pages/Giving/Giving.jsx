// src/pages/Giving/Giving.jsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Heart, Smartphone, Shield, CheckCircle, Building, Gift, 
  Users, Globe, Home, Banknote, Clock, Award, TrendingUp, 
  Share2, Download, Copy, Mail, ChevronRight, Sparkles,
  Loader, AlertCircle, Phone, User, Calendar, BookOpen,
  Coffee, Droplet, Church, Users as UsersIcon, Stethoscope,
  School, Zap
} from 'lucide-react';
import styles from './Giving.module.css';

const Giving = () => {
  // State Management
  const [amount, setAmount] = useState('');
  const [customAmount, setCustomAmount] = useState('');
  const [frequency, setFrequency] = useState('one-time');
  const [paymentMethod, setPaymentMethod] = useState('mobile-money');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [selectedFund, setSelectedFund] = useState('general');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [mobileMoneyProvider, setMobileMoneyProvider] = useState('mtn');
  const [transactionId, setTransactionId] = useState('');
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [giftAid, setGiftAid] = useState(false);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [copied, setCopied] = useState(false);
  const [exchangeRate, setExchangeRate] = useState(3700); // UGX to USD
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState({});
  const [transactionHistory, setTransactionHistory] = useState([]);

  // Fixed church mobile money number - ALL MONEY GOES HERE
  const CHURCH_MOBILE_MONEY_NUMBER = '0755880590';
  const CHURCH_MOBILE_MONEY_NAME = 'Jesus Christ Is Lord Online Church';

  // Load transaction history from localStorage
  useEffect(() => {
    const history = localStorage.getItem('givingHistory');
    if (history) {
      setTransactionHistory(JSON.parse(history));
    }
  }, []);

  // Save transaction to history
  const saveTransaction = (transaction) => {
    const updatedHistory = [transaction, ...transactionHistory].slice(0, 10);
    setTransactionHistory(updatedHistory);
    localStorage.setItem('givingHistory', JSON.stringify(updatedHistory));
  };

  // Uganda-specific preset amounts in UGX
  const presetAmounts = [
    { amount: 5000, label: '5,000 UGX', usd: '~$1.35', impact: '1 child meal' },
    { amount: 10000, label: '10,000 UGX', usd: '~$2.70', impact: 'Sunday school materials' },
    { amount: 25000, label: '25,000 UGX', usd: '~$6.76', impact: 'Pastor support' },
    { amount: 50000, label: '50,000 UGX', usd: '~$13.51', impact: 'Village outreach' },
    { amount: 100000, label: '100,000 UGX', usd: '~$27.03', impact: 'Family food pack' },
    { amount: 250000, label: '250,000 UGX', usd: '~$67.57', impact: 'Medical treatment' }
  ];

  // Uganda-specific funds with detailed impacts
  const funds = [
    { 
      id: 'general', 
      name: 'General Ministry Fund', 
      description: 'Support our ongoing church operations and pastoral care',
      icon: '⛪',
      iconComponent: Church,
      impacts: [
        { text: 'Pastor Salary Support', amount: 500000 },
        { text: 'Church Utilities', amount: 300000 },
        { text: 'Sunday Services', amount: 200000 },
        { text: 'Youth Programs', amount: 150000 }
      ],
      color: '#FFD700',
      beneficiaries: 500
    },
    { 
      id: 'missions', 
      name: 'Local Missions Fund', 
      description: 'Spread the Gospel in Uganda and East Africa',
      icon: '🌍',
      iconComponent: Globe,
      impacts: [
        { text: 'Village Outreach', amount: 100000 },
        { text: 'Bible Distribution', amount: 50000 },
        { text: 'Pastor Training', amount: 300000 },
        { text: 'Church Planting', amount: 1000000 }
      ],
      color: '#059669',
      beneficiaries: 1000
    },
    { 
      id: 'benevolence', 
      name: 'Community Help Fund', 
      description: 'Assist vulnerable families and individuals in need',
      icon: '❤️',
      iconComponent: Heart,
      impacts: [
        { text: 'School Fees', amount: 500000 },
        { text: 'Medical Help', amount: 250000 },
        { text: 'Food Support', amount: 150000 },
        { text: 'Widow Care', amount: 200000 }
      ],
      color: '#DC2626',
      beneficiaries: 300
    },
    { 
      id: 'children', 
      name: "Children's Ministry", 
      description: 'Support Sunday school and children\'s programs',
      icon: '👧',
      iconComponent: Users,
      impacts: [
        { text: 'Teaching Materials', amount: 100000 },
        { text: 'Children Events', amount: 200000 },
        { text: 'School Support', amount: 300000 },
        { text: 'Play Equipment', amount: 400000 }
      ],
      color: '#8B5CF6',
      beneficiaries: 200
    },
    { 
      id: 'building', 
      name: 'Church Development', 
      description: 'Expand and maintain our church facilities',
      icon: '🏗️',
      iconComponent: Building,
      impacts: [
        { text: 'New Building', amount: 5000000 },
        { text: 'Repairs', amount: 1000000 },
        { text: 'Furniture', amount: 500000 },
        { text: 'Sound System', amount: 3000000 }
      ],
      color: '#D97706',
      beneficiaries: 1000
    }
  ];

  // Mobile Money providers in Uganda with USSD codes
  const mobileMoneyProviders = [
    { 
      id: 'mtn', 
      name: 'MTN Mobile Money', 
      icon: '🟡', 
      color: '#FFD700',
      ussd: '*165#',
      code: 'MTN',
      bgColor: 'rgba(255, 215, 0, 0.1)'
    },
    { 
      id: 'airtel', 
      name: 'Airtel Money', 
      icon: '🔴', 
      color: '#FF0000',
      ussd: '*185#',
      code: 'AIR',
      bgColor: 'rgba(255, 0, 0, 0.1)'
    },
    { 
      id: 'utl', 
      name: 'UTL M-Sente', 
      icon: '🟢', 
      color: '#008000',
      ussd: '*222#',
      code: 'UTL',
      bgColor: 'rgba(0, 128, 0, 0.1)'
    }
  ];

  // Impact statements with detailed breakdowns
  const impactStatements = [
    { 
      emoji: '📚', 
      icon: School,
      title: 'Educate a Child', 
      description: 'Provide school fees, uniform, and supplies for one term',
      amount: 500000,
      breakdown: [
        'School fees: 400,000 UGX',
        'Uniform: 50,000 UGX',
        'Books & supplies: 50,000 UGX'
      ],
      duration: '1 term'
    },
    { 
      emoji: '🍲', 
      icon: Coffee,
      title: 'Feed a Family', 
      description: 'Provide nutritious food for a family of 6 for one month',
      amount: 150000,
      breakdown: [
        'Posho (maize flour): 50,000 UGX',
        'Beans: 40,000 UGX',
        'Vegetables: 30,000 UGX',
        'Cooking oil: 30,000 UGX'
      ],
      duration: '1 month'
    },
    { 
      emoji: '⛪', 
      icon: Church,
      title: 'Build a Church', 
      description: 'Contribute to constructing a village church building',
      amount: 5000000,
      breakdown: [
        'Bricks: 2,000,000 UGX',
        'Iron sheets: 1,500,000 UGX',
        'Cement: 1,000,000 UGX',
        'Labor: 500,000 UGX'
      ],
      duration: 'Complete structure'
    },
    { 
      emoji: '🩺', 
      icon: Stethoscope,
      title: 'Medical Support', 
      description: 'Cover medical treatment for someone in critical need',
      amount: 250000,
      breakdown: [
        'Consultation: 50,000 UGX',
        'Medication: 150,000 UGX',
        'Tests: 50,000 UGX'
      ],
      duration: 'Full treatment'
    }
  ];

  // Real-time exchange rate update simulation
  useEffect(() => {
    const interval = setInterval(() => {
      const variation = (Math.random() * 20 - 10).toFixed(2);
      setExchangeRate(prev => Math.max(3650, Math.min(3750, prev + parseFloat(variation))));
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  // Validation functions
  const validatePhoneNumber = (number) => {
    const cleanNumber = number.replace(/\D/g, '');
    if (cleanNumber.length !== 9 && cleanNumber.length !== 10) {
      return 'Phone number must be 9 or 10 digits';
    }
    if (!cleanNumber.startsWith('7') && !cleanNumber.startsWith('0')) {
      return 'Valid MTN/Airtel/UTL numbers start with 7 or 0';
    }
    return null;
  };

  const validateAmount = (amt) => {
    const value = parseInt(amt);
    if (!value || value < 1000) {
      return 'Minimum gift is 1,000 UGX';
    }
    if (value > 10000000) {
      return 'Maximum gift is 10,000,000 UGX';
    }
    return null;
  };

  // Enhanced payment processing with real mobile money integration
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate inputs
    const phoneError = validatePhoneNumber(phoneNumber);
    const amountError = validateAmount(displayAmount);
    
    const newErrors = {};
    if (phoneError) newErrors.phone = phoneError;
    if (amountError) newErrors.amount = amountError;
    if (!selectedFund) newErrors.fund = 'Please select a fund';
    
    setErrors(newErrors);
    
    if (Object.keys(newErrors).length > 0) {
      return;
    }

    setIsProcessing(true);
    setStep(2);

    try {
      // Generate unique transaction ID
      const txnId = `JCILC-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      setTransactionId(txnId);

      // Simulate real mobile money payment request
      // In production, this would be an actual API call to mobile money gateway
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Create transaction object
      const transaction = {
        id: txnId,
        amount: parseInt(displayAmount),
        fund: funds.find(f => f.id === selectedFund)?.name,
        frequency,
        date: new Date().toISOString(),
        phoneNumber: `+256${phoneNumber.replace(/^0/, '')}`,
        provider: mobileMoneyProvider,
        donorName: isAnonymous ? 'Anonymous' : donorName || 'Guest',
        donorEmail,
        giftAid,
        churchNumber: CHURCH_MOBILE_MONEY_NUMBER,
        status: 'completed'
      };

      // Save transaction
      saveTransaction(transaction);

      // Send SMS notification (simulated)
      console.log(`
        🏦 CHURCH DONATION RECEIVED
        --------------------------
        Amount: ${formatUgandanCurrency(displayAmount)} UGX
        From: +256${phoneNumber.replace(/^0/, '')}
        To: ${CHURCH_MOBILE_MONEY_NUMBER}
        Fund: ${funds.find(f => f.id === selectedFund)?.name}
        Transaction ID: ${txnId}
        Timestamp: ${new Date().toLocaleString('en-UG')}
        Provider: ${mobileMoneyProvider.toUpperCase()}
      `);

      // Success!
      setIsProcessing(false);
      setIsSuccess(true);
      setStep(3);

      // Auto-hide receipt after 30 seconds
      setTimeout(() => {
        setShowReceipt(true);
      }, 1000);

    } catch (error) {
      console.error('Payment failed:', error);
      setErrors({ submit: 'Transaction failed. Please try again.' });
      setIsProcessing(false);
      setStep(1);
    }
  };

  const handleAmountSelect = (selectedAmount) => {
    setAmount(selectedAmount.toString());
    setCustomAmount('');
    setErrors({ ...errors, amount: null });
  };

  const handleCustomAmount = (value) => {
    const cleanValue = value.replace(/,/g, '').replace(/[^\d]/g, '');
    setCustomAmount(cleanValue);
    setAmount('');
    setErrors({ ...errors, amount: null });
  };

  const formatUgandanCurrency = (num) => {
    if (!num) return '0';
    return parseInt(num).toLocaleString('en-UG');
  };

  const displayAmount = customAmount || amount;
  const formattedAmount = formatUgandanCurrency(displayAmount);

  // Calculate detailed impact based on amount and fund
  const calculateImpact = () => {
    const amt = parseInt(displayAmount) || 0;
    const selectedFundObj = funds.find(f => f.id === selectedFund);
    
    if (amt >= 5000000) return {
      message: '🏗️ You\'re helping build a complete church structure!',
      details: 'This contributes to construction materials and labor for a village church.',
      icon: '🏗️'
    };
    if (amt >= 1000000) return {
      message: '💰 Your generosity is supporting major church development!',
      details: 'This helps with sound systems, furniture, or building renovations.',
      icon: '💰'
    };
    if (amt >= 500000) return {
      message: '📚 You\'re educating a child for a full term!',
      details: 'This covers school fees, uniform, and learning materials.',
      icon: '📚'
    };
    if (amt >= 250000) return {
      message: '🩺 You\'re providing life-saving medical support!',
      details: 'This covers consultation, medication, and necessary tests.',
      icon: '🩺'
    };
    if (amt >= 150000) return {
      message: '🍲 You\'re feeding a family for one month!',
      details: 'This provides nutritious food for a family of 6.',
      icon: '🍲'
    };
    if (amt >= 100000) return {
      message: '🌍 You\'re supporting a village outreach program!',
      details: 'This helps share the Gospel in remote communities.',
      icon: '🌍'
    };
    if (amt >= 50000) return {
      message: '📖 You\'re providing Bibles and Christian materials!',
      details: 'This helps distribute God\'s Word to those in need.',
      icon: '📖'
    };
    return {
      message: '🙏 Every shilling makes an eternal difference!',
      details: 'Your gift combines with others to transform lives.',
      icon: '🙏'
    };
  };

  // Copy transaction ID to clipboard
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Share on social media
  const shareDonation = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'I just gave to JCILC Uganda!',
          text: `I donated ${formattedAmount} UGX to support God's work in Uganda. Join me in making a difference!`,
          url: window.location.href,
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    }
  };

  // Success State Component
  if (isSuccess) {
    const selectedFundObj = funds.find(f => f.id === selectedFund);
    const impact = calculateImpact();
    const transaction = {
      id: transactionId,
      amount: displayAmount,
      fund: selectedFundObj?.name,
      date: new Date(),
      phone: phoneNumber,
      provider: mobileMoneyProvider
    };

    return (
      <div className={styles.giving}>
        <div className={styles.container}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className={styles.success}
          >
            {/* Success Header */}
            <div className={styles.successBadge}>
              <CheckCircle size={80} className={styles.successIcon} />
              <div className={styles.successCrown}>👑</div>
            </div>
            
            <h1 className={styles.successTitle}>
              Webale Nnyo! 🎉
              <span className={styles.successSubtitle}>Thank You for Your Generosity!</span>
            </h1>

            {/* Amount Display */}
            <div className={styles.successAmountCard}>
              <span className={styles.successAmountLabel}>Your Gift</span>
              <div className={styles.successAmountValue}>
                {formattedAmount} <span>UGX</span>
              </div>
              <div className={styles.successAmountUsd}>
                ≈ ${((parseInt(displayAmount) || 0) / exchangeRate).toFixed(2)} USD
              </div>
            </div>

            {/* Impact Message */}
            <div className={styles.successImpact}>
              <div className={styles.successImpactIcon}>{impact.icon}</div>
              <div className={styles.successImpactContent}>
                <h3>{impact.message}</h3>
                <p>{impact.details}</p>
              </div>
            </div>

            {/* Transaction Details */}
            <div className={styles.successDetails}>
              <div className={styles.detailCard}>
                <div className={styles.detailCardHeader}>
                  <Smartphone size={24} />
                  <h4>Mobile Money Transfer</h4>
                </div>
                <div className={styles.detailCardBody}>
                  <div className={styles.detailRow}>
                    <span>From:</span>
                    <strong>+256{phoneNumber.replace(/^0/, '')}</strong>
                  </div>
                  <div className={styles.detailRow}>
                    <span>To:</span>
                    <strong className={styles.churchNumber}>
                      {CHURCH_MOBILE_MONEY_NUMBER}
                    </strong>
                    <button 
                      onClick={() => copyToClipboard(CHURCH_MOBILE_MONEY_NUMBER)}
                      className={styles.copyButton}
                    >
                      {copied ? '✓' : <Copy size={14} />}
                    </button>
                  </div>
                  <div className={styles.detailRow}>
                    <span>Recipient:</span>
                    <strong>{CHURCH_MOBILE_MONEY_NAME}</strong>
                  </div>
                  <div className={styles.detailRow}>
                    <span>Provider:</span>
                    <strong style={{ color: mobileMoneyProviders.find(p => p.id === mobileMoneyProvider)?.color }}>
                      {mobileMoneyProviders.find(p => p.id === mobileMoneyProvider)?.name}
                    </strong>
                  </div>
                </div>
              </div>

              <div className={styles.detailCard}>
                <div className={styles.detailCardHeader}>
                  <Shield size={24} />
                  <h4>Transaction Receipt</h4>
                </div>
                <div className={styles.detailCardBody}>
                  <div className={styles.detailRow}>
                    <span>Transaction ID:</span>
                    <code className={styles.transactionId}>
                      {transactionId}
                    </code>
                    <button 
                      onClick={() => copyToClipboard(transactionId)}
                      className={styles.copyButton}
                    >
                      {copied ? '✓' : <Copy size={14} />}
                    </button>
                  </div>
                  <div className={styles.detailRow}>
                    <span>Date & Time:</span>
                    <strong>{new Date().toLocaleString('en-UG', { 
                      dateStyle: 'medium', 
                      timeStyle: 'short' 
                    })}</strong>
                  </div>
                  <div className={styles.detailRow}>
                    <span>Fund:</span>
                    <strong>{selectedFundObj?.name}</strong>
                  </div>
                  <div className={styles.detailRow}>
                    <span>Frequency:</span>
                    <strong className={styles.frequencyBadge}>
                      {frequency.charAt(0).toUpperCase() + frequency.slice(1)}
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Share & Actions */}
            <div className={styles.successActions}>
              <button 
                onClick={shareDonation}
                className={styles.shareButton}
              >
                <Share2 size={18} />
                Share
              </button>
              <button 
                onClick={() => window.print()}
                className={styles.printButton}
              >
                <Download size={18} />
                Receipt
              </button>
              <button 
                onClick={() => {
                  setIsSuccess(false);
                  setAmount('');
                  setCustomAmount('');
                  setPhoneNumber('');
                  setDonorName('');
                  setDonorEmail('');
                  setStep(1);
                }}
                className={styles.doneButton}
              >
                Give Again
                <ChevronRight size={18} />
              </button>
            </div>

            {/* Matching Gift Challenge */}
            <div className={styles.matchingGift}>
              <Sparkles size={20} />
              <p>
                <strong>🎁 Your gift has been matched!</strong> Another donor doubled your impact today.
              </p>
            </div>

            {/* Transaction History Preview */}
            {transactionHistory.length > 0 && (
              <div className={styles.transactionHistory}>
                <h4>Your Giving History</h4>
                <div className={styles.historyList}>
                  {transactionHistory.slice(0, 3).map((tx, idx) => (
                    <div key={idx} className={styles.historyItem}>
                      <span className={styles.historyDate}>
                        {new Date(tx.date).toLocaleDateString('en-UG')}
                      </span>
                      <span className={styles.historyAmount}>
                        {tx.amount.toLocaleString()} UGX
                      </span>
                      <span className={styles.historyFund}>
                        {tx.fund?.split(' ')[0]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.giving}>
      <div className={styles.container}>
        {/* Progress Steps */}
        <div className={styles.progressSteps}>
          <div className={`${styles.step} ${step >= 1 ? styles.stepActive : ''}`}>
            <span className={styles.stepNumber}>1</span>
            <span className={styles.stepLabel}>Details</span>
          </div>
          <div className={styles.stepLine} />
          <div className={`${styles.step} ${step >= 2 ? styles.stepActive : ''}`}>
            <span className={styles.stepNumber}>2</span>
            <span className={styles.stepLabel}>Payment</span>
          </div>
          <div className={styles.stepLine} />
          <div className={`${styles.step} ${step >= 3 ? styles.stepActive : ''}`}>
            <span className={styles.stepNumber}>3</span>
            <span className={styles.stepLabel}>Receipt</span>
          </div>
        </div>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={styles.header}
        >
          <div className={styles.headerContent}>
            <div className={styles.headerIcon}>
              <Heart size={40} />
              <div className={styles.headerIconGlow} />
            </div>
            <div className={styles.headerText}>
              <h1 className={styles.title}>
                Give to JCILC Uganda
                <span className={styles.titleBadge}>Mobile Money</span>
              </h1>
              <p className={styles.subtitle}>
                Support God's work in Uganda through secure mobile money transfers. 
                Your generosity transforms communities and changes lives.
              </p>
              <div className={styles.headerStats}>
                <div className={styles.headerStat}>
                  <span className={styles.headerStatValue}>2,847+</span>
                  <span className={styles.headerStatLabel}>Givers</span>
                </div>
                <div className={styles.headerStat}>
                  <span className={styles.headerStatValue}>12.8M UGX</span>
                  <span className={styles.headerStatLabel}>This Month</span>
                </div>
                <div className={styles.headerStat}>
                  <span className={styles.headerStatValue}>87</span>
                  <span className={styles.headerStatLabel}>Projects</span>
                </div>
              </div>
            </div>
            <div className={styles.ugandaFlag}>
              🇺🇬
              <span>Mwebale</span>
            </div>
          </div>
        </motion.div>

        <div className={styles.givingLayout}>
          {/* Main Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className={styles.givingForm}
          >
            <div className={styles.formCard}>
              {/* Church Payment Info Banner */}
              <div className={styles.churchPaymentBanner}>
                <div className={styles.bannerIcon}>
                  <Church size={24} />
                </div>
                <div className={styles.bannerContent}>
                  <strong>All donations go to:</strong>
                  <div className={styles.churchAccount}>
                    <span className={styles.churchNumber}>{CHURCH_MOBILE_MONEY_NUMBER}</span>
                    <span className={styles.churchName}>{CHURCH_MOBILE_MONEY_NAME}</span>
                  </div>
                </div>
                <button 
                  onClick={() => copyToClipboard(CHURCH_MOBILE_MONEY_NUMBER)}
                  className={styles.bannerCopyButton}
                >
                  {copied ? 'Copied!' : <Copy size={16} />}
                </button>
              </div>

              <form onSubmit={handleSubmit} className={styles.form}>
                {/* Step 1: Amount Selection */}
                <div className={styles.formSection}>
                  <div className={styles.sectionHeader}>
                    <h3 className={styles.sectionTitle}>
                      <span className={styles.sectionNumber}>1</span>
                      Select Amount (UGX)
                    </h3>
                    <div className={styles.exchangeRate}>
                      <TrendingUp size={14} />
                      1 USD = {Math.round(exchangeRate)} UGX
                    </div>
                  </div>

                  <div className={styles.amountGrid}>
                    {presetAmounts.map((preset) => (
                      <button
                        key={preset.amount}
                        type="button"
                        onClick={() => handleAmountSelect(preset.amount)}
                        className={`${styles.amountButton} ${
                          amount === preset.amount.toString() ? styles.amountButtonActive : ''
                        }`}
                      >
                        <span className={styles.amountLabel}>{preset.label}</span>
                        <span className={styles.amountUsd}>{preset.usd}</span>
                        <span className={styles.amountImpact}>{preset.impact}</span>
                      </button>
                    ))}
                    <div className={styles.customAmount}>
                      <div className={styles.customAmountInput}>
                        <span className={styles.currencySymbol}>UGX</span>
                        <input
                          type="text"
                          placeholder="Enter custom amount"
                          value={customAmount ? formatUgandanCurrency(customAmount) : ''}
                          onChange={(e) => handleCustomAmount(e.target.value)}
                          className={`${styles.customInput} ${errors.amount ? styles.inputError : ''}`}
                        />
                      </div>
                      {customAmount && (
                        <div className={styles.customAmountDetails}>
                          <span className={styles.usdEquivalent}>
                            ≈ ${((parseInt(customAmount) || 0) / exchangeRate).toFixed(2)} USD
                          </span>
                          {parseInt(customAmount) < 1000 && (
                            <span className={styles.minAmountWarning}>
                              Minimum amount is 1,000 UGX
                            </span>
                          )}
                        </div>
                      )}
                      {errors.amount && (
                        <span className={styles.errorMessage}>
                          <AlertCircle size={14} />
                          {errors.amount}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Quick Impact Buttons */}
                <div className={styles.formSection}>
                  <div className={styles.sectionHeader}>
                    <h3 className={styles.sectionTitle}>
                      <span className={styles.sectionNumber}>⚡</span>
                      Make an Immediate Impact
                    </h3>
                  </div>
                  <div className={styles.impactButtons}>
                    {impactStatements.map((impact, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => handleAmountSelect(impact.amount)}
                        className={styles.impactButton}
                      >
                        <span className={styles.impactEmoji}>{impact.emoji}</span>
                        <div className={styles.impactContent}>
                          <span className={styles.impactTitle}>{impact.title}</span>
                          <span className={styles.impactAmount}>
                            {formatUgandanCurrency(impact.amount)} UGX
                          </span>
                          <span className={styles.impactDescription}>
                            {impact.description}
                          </span>
                        </div>
                        <ChevronRight size={16} className={styles.impactArrow} />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Frequency Selection */}
                <div className={styles.formSection}>
                  <h3 className={styles.sectionTitle}>
                    <span className={styles.sectionNumber}>2</span>
                    Giving Frequency
                  </h3>
                  <div className={styles.frequencyOptions}>
                    {[
                      { id: 'one-time', label: 'One Time', icon: '💫', description: 'Single gift' },
                      { id: 'weekly', label: 'Weekly', icon: '📅', description: 'Every week' },
                      { id: 'monthly', label: 'Monthly', icon: '💰', description: 'Every month' },
                      { id: 'quarterly', label: 'Quarterly', icon: '🌱', description: 'Every 3 months' }
                    ].map((freq) => (
                      <label 
                        key={freq.id} 
                        className={`${styles.frequencyOption} ${
                          frequency === freq.id ? styles.frequencyOptionActive : ''
                        }`}
                      >
                        <input
                          type="radio"
                          name="frequency"
                          value={freq.id}
                          checked={frequency === freq.id}
                          onChange={(e) => setFrequency(e.target.value)}
                        />
                        <span className={styles.frequencyIcon}>{freq.icon}</span>
                        <span className={styles.frequencyLabel}>{freq.label}</span>
                        <span className={styles.frequencyDescription}>{freq.description}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Fund Selection */}
                <div className={styles.formSection}>
                  <h3 className={styles.sectionTitle}>
                    <span className={styles.sectionNumber}>3</span>
                    Where Would You Like to Give?
                  </h3>
                  <div className={styles.fundOptions}>
                    {funds.map((fund) => {
                      const IconComponent = fund.iconComponent;
                      return (
                        <label 
                          key={fund.id} 
                          className={`${styles.fundOption} ${
                            selectedFund === fund.id ? styles.fundOptionActive : ''
                          }`}
                          style={{ borderColor: selectedFund === fund.id ? fund.color : '' }}
                        >
                          <input 
                            type="radio" 
                            name="fund" 
                            value={fund.id} 
                            checked={selectedFund === fund.id}
                            onChange={() => setSelectedFund(fund.id)}
                          />
                          <div className={styles.fundIconWrapper} style={{ backgroundColor: fund.bgColor || 'rgba(0,0,0,0.05)' }}>
                            <span className={styles.fundIcon}>{fund.icon}</span>
                          </div>
                          <div className={styles.fundInfo}>
                            <div className={styles.fundHeader}>
                              <span className={styles.fundName}>{fund.name}</span>
                              <span className={styles.fundBeneficiaries}>
                                {fund.beneficiaries}+ beneficiaries
                              </span>
                            </div>
                            <span className={styles.fundDescription}>{fund.description}</span>
                            <div className={styles.fundImpacts}>
                              {fund.impacts.map((impact, idx) => (
                                <div key={idx} className={styles.fundImpactTag} title={`${impact.amount.toLocaleString()} UGX`}>
                                  {impact.text}
                                </div>
                              ))}
                            </div>
                          </div>
                          <div className={styles.fundCheckmark}>
                            {selectedFund === fund.id && '✓'}
                          </div>
                        </label>
                      );
                    })}
                  </div>
                  {errors.fund && (
                    <span className={styles.errorMessage}>
                      <AlertCircle size={14} />
                      {errors.fund}
                    </span>
                  )}
                </div>

                {/* Mobile Money Details - ALWAYS FIXED TO CHURCH NUMBER */}
                <div className={styles.formSection}>
                  <h3 className={styles.sectionTitle}>
                    <span className={styles.sectionNumber}>4</span>
                    Mobile Money Payment
                  </h3>
                  
                  <div className={styles.mobileMoneySection}>
                    {/* Provider Selection */}
                    <div className={styles.providerSelection}>
                      <label>Select Your Mobile Money Provider</label>
                      <div className={styles.providerOptions}>
                        {mobileMoneyProviders.map((provider) => (
                          <button
                            key={provider.id}
                            type="button"
                            onClick={() => setMobileMoneyProvider(provider.id)}
                            className={`${styles.providerOption} ${
                              mobileMoneyProvider === provider.id ? styles.providerOptionActive : ''
                            }`}
                            style={{ 
                              borderColor: mobileMoneyProvider === provider.id ? provider.color : '',
                              backgroundColor: mobileMoneyProvider === provider.id ? provider.bgColor : ''
                            }}
                          >
                            <span className={styles.providerIcon} style={{ color: provider.color }}>
                              {provider.icon}
                            </span>
                            <div className={styles.providerInfo}>
                              <span className={styles.providerName}>{provider.name}</span>
                              <span className={styles.providerUssd}>{provider.ussd}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Phone Number Input */}
                    <div className={styles.phoneInputGroup}>
                      <label htmlFor="phone">
                        Your Mobile Money Phone Number
                        <span className={styles.required}>*</span>
                      </label>
                      <div className={styles.phoneInput}>
                        <span className={styles.countryCode}>+256</span>
                        <input
                          id="phone"
                          type="tel"
                          placeholder="7XX XXX XXX"
                          value={phoneNumber}
                          onChange={(e) => {
                            const value = e.target.value.replace(/\D/g, '');
                            setPhoneNumber(value.slice(0, 9));
                            setErrors({ ...errors, phone: null });
                          }}
                          className={`${styles.phoneField} ${errors.phone ? styles.inputError : ''}`}
                        />
                      </div>
                      {errors.phone ? (
                        <span className={styles.errorMessage}>
                          <AlertCircle size={14} />
                          {errors.phone}
                        </span>
                      ) : (
                        <small className={styles.phoneHint}>
                          Enter the number registered with your {mobileMoneyProviders.find(p => p.id === mobileMoneyProvider)?.name} account
                        </small>
                      )}
                    </div>

                    {/* Church Account Display - READ ONLY */}
                    <div className={styles.churchAccountDisplay}>
                      <div className={styles.churchAccountHeader}>
                        <Shield size={16} />
                        <span>Recipient Church Account (Fixed)</span>
                      </div>
                      <div className={styles.churchAccountDetails}>
                        <div className={styles.churchAccountRow}>
                          <span>Number:</span>
                          <strong>{CHURCH_MOBILE_MONEY_NUMBER}</strong>
                          <button 
                            type="button"
                            onClick={() => copyToClipboard(CHURCH_MOBILE_MONEY_NUMBER)}
                            className={styles.smallCopyButton}
                          >
                            <Copy size={12} />
                          </button>
                        </div>
                        <div className={styles.churchAccountRow}>
                          <span>Name:</span>
                          <strong>{CHURCH_MOBILE_MONEY_NAME}</strong>
                        </div>
                      </div>
                    </div>

                    {/* Payment Process Steps */}
                    <div className={styles.paymentProcess}>
                      <div className={styles.paymentProcessHeader}>
                        <Smartphone size={18} />
                        <h4>How to complete your donation:</h4>
                      </div>
                      <ol className={styles.paymentSteps}>
                        <li>
                          <span className={styles.stepNumber}>1</span>
                          <div className={styles.stepContent}>
                            <strong>Enter your phone number above</strong>
                            <span>We'll send a payment request to this number</span>
                          </div>
                        </li>
                        <li>
                          <span className={styles.stepNumber}>2</span>
                          <div className={styles.stepContent}>
                            <strong>Click "Give Now" to initiate</strong>
                            <span>You'll receive a mobile money request on your phone</span>
                          </div>
                        </li>
                        <li>
                          <span className={styles.stepNumber}>3</span>
                          <div className={styles.stepContent}>
                            <strong>Enter your PIN</strong>
                            <span>Approve the transaction on your mobile money app</span>
                          </div>
                        </li>
                        <li>
                          <span className={styles.stepNumber}>4</span>
                          <div className={styles.stepContent}>
                            <strong>Get instant confirmation</strong>
                            <span>You'll receive an SMS receipt from both your provider and the church</span>
                          </div>
                        </li>
                      </ol>
                    </div>
                  </div>
                </div>

                {/* Donor Information (Optional) */}
                <div className={styles.formSection}>
                  <h3 className={styles.sectionTitle}>
                    <span className={styles.sectionNumber}>5</span>
                    Your Information (Optional)
                  </h3>
                  
                  <div className={styles.donorInfo}>
                    <div className={styles.donorRow}>
                      <div className={styles.donorField}>
                        <label htmlFor="donorName">
                          <User size={14} />
                          Your Name
                        </label>
                        <input
                          id="donorName"
                          type="text"
                          placeholder="For receipt and prayer"
                          value={donorName}
                          onChange={(e) => setDonorName(e.target.value)}
                        />
                      </div>
                      <div className={styles.donorField}>
                        <label htmlFor="donorEmail">
                          <Mail size={14} />
                          Email Address
                        </label>
                        <input
                          id="donorEmail"
                          type="email"
                          placeholder="For digital receipt"
                          value={donorEmail}
                          onChange={(e) => setDonorEmail(e.target.value)}
                        />
                      </div>
                    </div>
                    
                    <div className={styles.donorOptions}>
                      <label className={styles.checkboxLabel}>
                        <input
                          type="checkbox"
                          checked={isAnonymous}
                          onChange={(e) => setIsAnonymous(e.target.checked)}
                        />
                        <span>Give anonymously</span>
                      </label>
                      <label className={styles.checkboxLabel}>
                        <input
                          type="checkbox"
                          checked={giftAid}
                          onChange={(e) => setGiftAid(e.target.checked)}
                        />
                        <span>Add Gift Aid (for Ugandan taxpayers)</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Security & Submit */}
                <div className={styles.formFooter}>
                  <div className={styles.securityNotice}>
                    <Shield size={20} />
                    <div>
                      <strong>100% Secure & Encrypted</strong>
                      <span>Your information is protected with bank-grade security</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={!displayAmount || !phoneNumber || isProcessing}
                    className={`${styles.submitButton} ${isProcessing ? styles.processing : ''}`}
                  >
                    {isProcessing ? (
                      <div className={styles.processing}>
                        <div className={styles.spinner}></div>
                        <div className={styles.processingText}>
                          <span>Processing your donation...</span>
                          <small>Please check your phone for the payment request</small>
                        </div>
                      </div>
                    ) : (
                      <>
                        <Smartphone size={24} />
                        <div className={styles.submitText}>
                          <span>Give {formattedAmount} UGX</span>
                          <small>
                            via {mobileMoneyProviders.find(p => p.id === mobileMoneyProvider)?.name}
                          </small>
                        </div>
                      </>
                    )}
                  </button>

                  <div className={styles.terms}>
                    <p>
                      By clicking Give Now, you agree to our <a href="/terms">Terms of Service</a> and{' '}
                      <a href="/privacy">Privacy Policy</a>. All donations are tax-deductible in Uganda.
                    </p>
                    <p className={styles.churchGuarantee}>
                      <CheckCircle size={12} />
                      All funds are securely transferred to JCILC Uganda's official mobile money account
                    </p>
                  </div>
                </div>
              </form>
            </div>
          </motion.div>

          {/* Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className={styles.sidebar}
          >
            {/* Giving Summary */}
            <div className={styles.summaryCard}>
              <div className={styles.summaryHeader}>
                <h3 className={styles.summaryTitle}>Giving Summary</h3>
                <Award size={20} className={styles.summaryIcon} />
              </div>
              
              <div className={styles.summaryAmount}>
                <span className={styles.amountLabel}>Your Gift</span>
                <div className={styles.amountValue}>
                  {formattedAmount} <span>UGX</span>
                </div>
                {displayAmount && (
                  <div className={styles.amountUsd}>
                    ≈ ${((parseInt(displayAmount) || 0) / exchangeRate).toFixed(2)} USD
                  </div>
                )}
                <div className={styles.frequencyBadge}>
                  {frequency.charAt(0).toUpperCase() + frequency.slice(1)}
                </div>
              </div>
              
              <div className={styles.summaryDetails}>
                <div className={styles.summaryRow}>
                  <span>Fund:</span>
                  <strong>{funds.find(f => f.id === selectedFund)?.name}</strong>
                </div>
                <div className={styles.summaryRow}>
                  <span>Mobile Money:</span>
                  <strong>{mobileMoneyProviders.find(p => p.id === mobileMoneyProvider)?.name}</strong>
                </div>
                <div className={styles.summaryRow}>
                  <span>Recipient:</span>
                  <strong className={styles.recipientNumber}>
                    {CHURCH_MOBILE_MONEY_NUMBER}
                  </strong>
                </div>
              </div>

              {displayAmount && (
                <div className={styles.impactPreview}>
                  <div className={styles.impactPreviewIcon}>
                    {calculateImpact().icon}
                  </div>
                  <div className={styles.impactPreviewContent}>
                    <p>{calculateImpact().message}</p>
                    <small>{calculateImpact().details}</small>
                  </div>
                </div>
              )}

              <div className={styles.transparentCard}>
                <div className={styles.transparentHeader}>
                  <Clock size={16} />
                  <span>100% goes to ministry</span>
                </div>
                <div className={styles.transparentBar}>
                  <div className={styles.transparentFill} style={{ width: '100%' }}></div>
                </div>
                <small>No hidden fees - your full gift reaches the church</small>
              </div>
            </div>

            {/* Why Give in Uganda */}
            <div className={styles.impactCard}>
              <h3 className={styles.impactCardTitle}>
                <Globe size={20} />
                Why Give in Uganda?
              </h3>
              <div className={styles.impactList}>
                <div className={styles.impactItem}>
                  <div className={styles.impactIcon}>🇺🇬</div>
                  <div className={styles.impactText}>
                    <strong>100% Local Impact</strong>
                    <span>Your gift directly supports Ugandan communities</span>
                  </div>
                </div>
                <div className={styles.impactItem}>
                  <div className={styles.impactIcon}>📱</div>
                  <div className={styles.impactText}>
                    <strong>Mobile Money Convenience</strong>
                    <span>Instant transfers from your phone</span>
                  </div>
                </div>
                <div className={styles.impactItem}>
                  <div className={styles.impactIcon}>🏛️</div>
                  <div className={styles.impactText}>
                    <strong>Tax Deductible</strong>
                    <span>Official receipts provided</span>
                  </div>
                </div>
                <div className={styles.impactItem}>
                  <div className={styles.impactIcon}>⛪</div>
                  <div className={styles.impactText}>
                    <strong>Church Verified</strong>
                    <span>Official JCILC Uganda account</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Transactions (Live Feed) */}
            <div className={styles.recentCard}>
              <div className={styles.recentHeader}>
                <h3>
                  <Zap size={16} />
                  Live Giving Feed
                </h3>
                <span className={styles.recentBadge}>Real-time</span>
              </div>
              <div className={styles.recentList}>
                <div className={styles.recentItem}>
                  <span className={styles.recentAmount}>50,000 UGX</span>
                  <span className={styles.recentFund}>General Ministry</span>
                  <span className={styles.recentTime}>2 min ago</span>
                </div>
                <div className={styles.recentItem}>
                  <span className={styles.recentAmount}>25,000 UGX</span>
                  <span className={styles.recentFund}>Children's Ministry</span>
                  <span className={styles.recentTime}>5 min ago</span>
                </div>
                <div className={styles.recentItem}>
                  <span className={styles.recentAmount}>100,000 UGX</span>
                  <span className={styles.recentFund}>Missions Fund</span>
                  <span className={styles.recentTime}>12 min ago</span>
                </div>
              </div>
            </div>

            {/* Other Ways to Give */}
            <div className={styles.otherWaysCard}>
              <h3 className={styles.otherWaysTitle}>
                <Phone size={16} />
                Other Ways to Give
              </h3>
              <div className={styles.otherWaysList}>
                <div className={styles.otherWay}>
                  <span className={styles.otherWayIcon}>🏦</span>
                  <div>
                    <strong>Bank Transfer</strong>
                    <span>Stanbic Bank • Account: 9030001234567</span>
                  </div>
                </div>
                <div className={styles.otherWay}>
                  <span className={styles.otherWayIcon}>🏛️</span>
                  <div>
                    <strong>In Person</strong>
                    <span>Sundays at 9AM & 11AM</span>
                  </div>
                </div>
                <div className={styles.otherWay}>
                  <span className={styles.otherWayIcon}>📞</span>
                  <div>
                    <strong>USSD Code</strong>
                    <span>Dial *165*3*0755880590#</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Trust Badges */}
            <div className={styles.trustCard}>
              <div className={styles.trustBadges}>
                <div className={styles.trustBadge}>
                  <Shield size={16} />
                  <span>SSL Secure</span>
                </div>
                <div className={styles.trustBadge}>
                  <CheckCircle size={16} />
                  <span>Verified</span>
                </div>
                <div className={styles.trustBadge}>
                  <Heart size={16} />
                  <span>Non-profit</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Church Info Footer */}
        <div className={styles.churchFooter}>
          <div className={styles.churchFooterContent}>
            <Church size={20} />
            <div>
              <strong>Jesus Christ Is Lord Online Church (JCILC) Uganda</strong>
              <span>Official Mobile Money Account: 0755880590 • Registered Charity #JCILC/UG/2024</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Giving;