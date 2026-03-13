// src/pages/Bible/Bible.jsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Bookmark, 
  Share2, 
  Volume2, 
  BookOpen, 
  Loader, 
  Heart, 
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Menu,
  X,
  Filter,
  Book,
  Layers,
  Star,
  Clock,
  BookmarkCheck
} from 'lucide-react';
import styles from './Bible.module.css';

const Bible = () => {
  const [books, setBooks] = useState([]);
  const [selectedBook, setSelectedBook] = useState('');
  const [chapters, setChapters] = useState([]);
  const [selectedChapter, setSelectedChapter] = useState('');
  const [verses, setVerses] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [savedVerses, setSavedVerses] = useState([]);
  const [showSaved, setShowSaved] = useState(false);
  const [error, setError] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('bible');
  const [highlightedVerse, setHighlightedVerse] = useState(null);
  const [readingProgress, setReadingProgress] = useState({});
  const [fontSize, setFontSize] = useState(16);
  const [theme, setTheme] = useState('light');
  const [showBookList, setShowBookList] = useState(false);
  const [recentBooks, setRecentBooks] = useState([]);
  
  const verseRefs = useRef({});
  const readerRef = useRef(null);

  // Bible versions
  const versions = [
    { id: 'kjv', name: 'KJV', language: 'English', fullName: 'King James Version' },
    { id: 'asv', name: 'ASV', language: 'English', fullName: 'American Standard Version' },
    { id: 'web', name: 'WEB', language: 'English', fullName: 'World English Bible' },
    { id: 'basicenglish', name: 'Basic', language: 'English', fullName: 'Basic English Bible' }
  ];
  
  const [selectedVersion, setSelectedVersion] = useState('kjv');

  // Initialize books and load user preferences
  useEffect(() => {
    loadUserPreferences();
    loadSavedVerses();
    initializeBooks();
    loadRecentBooks();
  }, []);

  const loadUserPreferences = () => {
    const savedFontSize = localStorage.getItem('bibleFontSize');
    const savedTheme = localStorage.getItem('bibleTheme');
    if (savedFontSize) setFontSize(Number(savedFontSize));
    if (savedTheme) setTheme(savedTheme);
  };

  const saveUserPreferences = () => {
    localStorage.setItem('bibleFontSize', fontSize.toString());
    localStorage.setItem('bibleTheme', theme);
  };

  const loadSavedVerses = () => {
    try {
      const saved = JSON.parse(localStorage.getItem('savedVerses') || '[]');
      setSavedVerses(saved);
    } catch (error) {
      console.error('Error loading saved verses:', error);
    }
  };

  const loadRecentBooks = () => {
    try {
      const recent = JSON.parse(localStorage.getItem('recentBooks') || '[]');
      setRecentBooks(recent);
    } catch (error) {
      console.error('Error loading recent books:', error);
    }
  };

  const addToRecentBooks = (bookId, chapter) => {
    const recent = recentBooks.filter(item => 
      !(item.bookId === bookId && item.chapter === chapter)
    );
    const newRecent = [{ bookId, chapter, timestamp: Date.now() }, ...recent.slice(0, 4)];
    setRecentBooks(newRecent);
    localStorage.setItem('recentBooks', JSON.stringify(newRecent));
  };

  const initializeBooks = () => {
    const allBooks = [
      // Old Testament
      { id: 'genesis', name: 'Genesis', chapters: 50, testament: 'old', abbreviation: 'Gen' },
      { id: 'exodus', name: 'Exodus', chapters: 40, testament: 'old', abbreviation: 'Exo' },
      { id: 'leviticus', name: 'Leviticus', chapters: 27, testament: 'old', abbreviation: 'Lev' },
      { id: 'numbers', name: 'Numbers', chapters: 36, testament: 'old', abbreviation: 'Num' },
      { id: 'deuteronomy', name: 'Deuteronomy', chapters: 34, testament: 'old', abbreviation: 'Deu' },
      { id: 'joshua', name: 'Joshua', chapters: 24, testament: 'old', abbreviation: 'Jos' },
      { id: 'judges', name: 'Judges', chapters: 21, testament: 'old', abbreviation: 'Jud' },
      { id: 'ruth', name: 'Ruth', chapters: 4, testament: 'old', abbreviation: 'Rut' },
      { id: '1 samuel', name: '1 Samuel', chapters: 31, testament: 'old', abbreviation: '1Sa' },
      { id: '2 samuel', name: '2 Samuel', chapters: 24, testament: 'old', abbreviation: '2Sa' },
      { id: '1 kings', name: '1 Kings', chapters: 22, testament: 'old', abbreviation: '1Ki' },
      { id: '2 kings', name: '2 Kings', chapters: 25, testament: 'old', abbreviation: '2Ki' },
      { id: '1 chronicles', name: '1 Chronicles', chapters: 29, testament: 'old', abbreviation: '1Ch' },
      { id: '2 chronicles', name: '2 Chronicles', chapters: 36, testament: 'old', abbreviation: '2Ch' },
      { id: 'ezra', name: 'Ezra', chapters: 10, testament: 'old', abbreviation: 'Ezr' },
      { id: 'nehemiah', name: 'Nehemiah', chapters: 13, testament: 'old', abbreviation: 'Neh' },
      { id: 'esther', name: 'Esther', chapters: 10, testament: 'old', abbreviation: 'Est' },
      { id: 'job', name: 'Job', chapters: 42, testament: 'old', abbreviation: 'Job' },
      { id: 'psalms', name: 'Psalms', chapters: 150, testament: 'old', abbreviation: 'Psa' },
      { id: 'proverbs', name: 'Proverbs', chapters: 31, testament: 'old', abbreviation: 'Pro' },
      { id: 'ecclesiastes', name: 'Ecclesiastes', chapters: 12, testament: 'old', abbreviation: 'Ecc' },
      { id: 'song of solomon', name: 'Song of Solomon', chapters: 8, testament: 'old', abbreviation: 'Son' },
      { id: 'isaiah', name: 'Isaiah', chapters: 66, testament: 'old', abbreviation: 'Isa' },
      { id: 'jeremiah', name: 'Jeremiah', chapters: 52, testament: 'old', abbreviation: 'Jer' },
      { id: 'lamentations', name: 'Lamentations', chapters: 5, testament: 'old', abbreviation: 'Lam' },
      { id: 'ezekiel', name: 'Ezekiel', chapters: 48, testament: 'old', abbreviation: 'Eze' },
      { id: 'daniel', name: 'Daniel', chapters: 12, testament: 'old', abbreviation: 'Dan' },
      { id: 'hosea', name: 'Hosea', chapters: 14, testament: 'old', abbreviation: 'Hos' },
      { id: 'joel', name: 'Joel', chapters: 3, testament: 'old', abbreviation: 'Joe' },
      { id: 'amos', name: 'Amos', chapters: 9, testament: 'old', abbreviation: 'Amo' },
      { id: 'obadiah', name: 'Obadiah', chapters: 1, testament: 'old', abbreviation: 'Oba' },
      { id: 'jonah', name: 'Jonah', chapters: 4, testament: 'old', abbreviation: 'Jon' },
      { id: 'micah', name: 'Micah', chapters: 7, testament: 'old', abbreviation: 'Mic' },
      { id: 'nahum', name: 'Nahum', chapters: 3, testament: 'old', abbreviation: 'Nah' },
      { id: 'habakkuk', name: 'Habakkuk', chapters: 3, testament: 'old', abbreviation: 'Hab' },
      { id: 'zephaniah', name: 'Zephaniah', chapters: 3, testament: 'old', abbreviation: 'Zep' },
      { id: 'haggai', name: 'Haggai', chapters: 2, testament: 'old', abbreviation: 'Hag' },
      { id: 'zechariah', name: 'Zechariah', chapters: 14, testament: 'old', abbreviation: 'Zec' },
      { id: 'malachi', name: 'Malachi', chapters: 4, testament: 'old', abbreviation: 'Mal' },
      
      // New Testament
      { id: 'matthew', name: 'Matthew', chapters: 28, testament: 'new', abbreviation: 'Mat' },
      { id: 'mark', name: 'Mark', chapters: 16, testament: 'new', abbreviation: 'Mar' },
      { id: 'luke', name: 'Luke', chapters: 24, testament: 'new', abbreviation: 'Luk' },
      { id: 'john', name: 'John', chapters: 21, testament: 'new', abbreviation: 'Joh' },
      { id: 'acts', name: 'Acts', chapters: 28, testament: 'new', abbreviation: 'Act' },
      { id: 'romans', name: 'Romans', chapters: 16, testament: 'new', abbreviation: 'Rom' },
      { id: '1 corinthians', name: '1 Corinthians', chapters: 16, testament: 'new', abbreviation: '1Co' },
      { id: '2 corinthians', name: '2 Corinthians', chapters: 13, testament: 'new', abbreviation: '2Co' },
      { id: 'galatians', name: 'Galatians', chapters: 6, testament: 'new', abbreviation: 'Gal' },
      { id: 'ephesians', name: 'Ephesians', chapters: 6, testament: 'new', abbreviation: 'Eph' },
      { id: 'philippians', name: 'Philippians', chapters: 4, testament: 'new', abbreviation: 'Phi' },
      { id: 'colossians', name: 'Colossians', chapters: 4, testament: 'new', abbreviation: 'Col' },
      { id: '1 thessalonians', name: '1 Thessalonians', chapters: 5, testament: 'new', abbreviation: '1Th' },
      { id: '2 thessalonians', name: '2 Thessalonians', chapters: 3, testament: 'new', abbreviation: '2Th' },
      { id: '1 timothy', name: '1 Timothy', chapters: 6, testament: 'new', abbreviation: '1Ti' },
      { id: '2 timothy', name: '2 Timothy', chapters: 4, testament: 'new', abbreviation: '2Ti' },
      { id: 'titus', name: 'Titus', chapters: 3, testament: 'new', abbreviation: 'Tit' },
      { id: 'philemon', name: 'Philemon', chapters: 1, testament: 'new', abbreviation: 'Phm' },
      { id: 'hebrews', name: 'Hebrews', chapters: 13, testament: 'new', abbreviation: 'Heb' },
      { id: 'james', name: 'James', chapters: 5, testament: 'new', abbreviation: 'Jam' },
      { id: '1 peter', name: '1 Peter', chapters: 5, testament: 'new', abbreviation: '1Pe' },
      { id: '2 peter', name: '2 Peter', chapters: 3, testament: 'new', abbreviation: '2Pe' },
      { id: '1 john', name: '1 John', chapters: 5, testament: 'new', abbreviation: '1Jo' },
      { id: '2 john', name: '2 John', chapters: 1, testament: 'new', abbreviation: '2Jo' },
      { id: '3 john', name: '3 John', chapters: 1, testament: 'new', abbreviation: '3Jo' },
      { id: 'jude', name: 'Jude', chapters: 1, testament: 'new', abbreviation: 'Jud' },
      { id: 'revelation', name: 'Revelation', chapters: 22, testament: 'new', abbreviation: 'Rev' }
    ];
    
    setBooks(allBooks);
  };

  const handleBookSelect = (bookId) => {
    const book = books.find(b => b.id === bookId);
    if (book) {
      setSelectedBook(bookId);
      const chapterArray = Array.from({ length: book.chapters }, (_, i) => i + 1);
      setChapters(chapterArray);
      setSelectedChapter('');
      setVerses([]);
      setShowSaved(false);
      setError('');
      setShowBookList(false);
      setMobileMenuOpen(false);
    }
  };

  const handleChapterSelect = async (chapter) => {
    if (!selectedBook) return;
    
    setSelectedChapter(chapter);
    setIsLoading(true);
    setError('');
    setHighlightedVerse(null);
    
    try {
      const bookName = encodeURIComponent(selectedBook);
      const url = `https://bible-api.com/${bookName}+${chapter}?translation=${selectedVersion}`;
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.verses && data.verses.length > 0) {
        const formattedVerses = data.verses.map(verse => ({
          verse: verse.verse,
          text: verse.text,
          book: selectedBook,
          chapter: chapter,
          reference: verse.reference,
          version: data.translation_name || selectedVersion.toUpperCase()
        }));
        
        setVerses(formattedVerses);
        setError('');
        addToRecentBooks(selectedBook, chapter);
        
        // Scroll to top when new chapter loads
        if (readerRef.current) {
          readerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
        }
      } else {
        throw new Error('No verses found');
      }
    } catch (error) {
      console.error('Error fetching verses:', error);
      setError('Failed to load verses. Please try again.');
      setVerses(getFallbackVerses(selectedBook, chapter));
    } finally {
      setIsLoading(false);
    }
  };

  const getFallbackVerses = (book, chapter) => {
    return [
      {
        verse: 1,
        text: `For God so loved the world that he gave his one and only Son, that whoever believes in him shall not perish but have eternal life. - ${book} ${chapter}:1`,
        book: book,
        chapter: chapter,
        reference: `${book} ${chapter}:1`,
        version: selectedVersion.toUpperCase()
      },
      {
        verse: 2,
        text: `The Lord is my shepherd, I lack nothing. He makes me lie down in green pastures, he leads me beside quiet waters, he refreshes my soul. - ${book} ${chapter}:2`,
        book: book,
        chapter: chapter,
        reference: `${book} ${chapter}:2`,
        version: selectedVersion.toUpperCase()
      },
      {
        verse: 3,
        text: `Trust in the Lord with all your heart and lean not on your own understanding; in all your ways submit to him, and he will make your paths straight. - ${book} ${chapter}:3`,
        book: book,
        chapter: chapter,
        reference: `${book} ${chapter}:3`,
        version: selectedVersion.toUpperCase()
      }
    ];
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    setError('');
    
    try {
      const encodedQuery = encodeURIComponent(searchQuery);
      const url = `https://bible-api.com/${encodedQuery}?translation=${selectedVersion}`;
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Search failed with status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.verses && data.verses.length > 0) {
        const results = data.verses.map(verse => ({
          reference: verse.reference,
          text: verse.text,
          version: data.translation_name || selectedVersion.toUpperCase(),
          book: verse.book_name,
          chapter: verse.chapter,
          verse: verse.verse
        }));
        
        setSearchResults(results);
        setError('');
        setActiveTab('search');
      } else {
        setSearchResults([]);
        setError('No results found for your search.');
      }
    } catch (error) {
      console.error('Search error:', error);
      setError('Search failed. Please check your connection and try again.');
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const saveVerse = (verse) => {
    try {
      const savedVerses = JSON.parse(localStorage.getItem('savedVerses') || '[]');
      
      const isAlreadySaved = savedVerses.some(
        saved => saved.reference === verse.reference && saved.text === verse.text
      );
      
      if (isAlreadySaved) {
        setError('This verse is already in your collection!');
        setTimeout(() => setError(''), 3000);
        return;
      }
      
      const newSaved = [...savedVerses, { 
        ...verse, 
        savedAt: new Date().toISOString(),
        version: verse.version || selectedVersion.toUpperCase(),
        id: Date.now().toString()
      }];
      
      localStorage.setItem('savedVerses', JSON.stringify(newSaved));
      setSavedVerses(newSaved);
      
      setError('✓ Verse saved to your collection!');
      setTimeout(() => setError(''), 2000);
      
    } catch (error) {
      console.error('Error saving verse:', error);
      setError('Failed to save verse. Please try again.');
    }
  };

  const removeSavedVerse = (verseId) => {
    try {
      const updatedSaved = savedVerses.filter(verse => verse.id !== verseId);
      localStorage.setItem('savedVerses', JSON.stringify(updatedSaved));
      setSavedVerses(updatedSaved);
      
      setError('Verse removed from your collection.');
      setTimeout(() => setError(''), 2000);
    } catch (error) {
      console.error('Error removing verse:', error);
      setError('Failed to remove verse.');
    }
  };

  const shareVerse = (verse) => {
    const text = `${verse.reference} - "${verse.text}"`;
    if (navigator.share) {
      navigator.share({
        title: 'Bible Verse',
        text: text,
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(text);
      setError('Verse copied to clipboard!');
      setTimeout(() => setError(''), 2000);
    }
  };

  const speakVerse = (verse) => {
    if ('speechSynthesis' in window) {
      const speech = new SpeechSynthesisUtterance();
      speech.text = `${verse.reference}. ${verse.text}`;
      speech.rate = 0.8;
      speech.pitch = 1;
      speech.volume = 0.8;
      window.speechSynthesis.speak(speech);
    } else {
      setError('Text-to-speech not supported in your browser');
      setTimeout(() => setError(''), 3000);
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
    setError('');
    setActiveTab('bible');
  };

  const getBookName = (bookId) => {
    const book = books.find(b => b.id === bookId);
    return book ? book.name : bookId;
  };

  const getBookAbbreviation = (bookId) => {
    const book = books.find(b => b.id === bookId);
    return book ? book.abbreviation : bookId;
  };

  const navigateChapter = (direction) => {
    if (!selectedBook || !selectedChapter) return;
    
    const currentChapter = parseInt(selectedChapter);
    const book = books.find(b => b.id === selectedBook);
    
    if (direction === 'prev' && currentChapter > 1) {
      handleChapterSelect(currentChapter - 1);
    } else if (direction === 'next' && currentChapter < book.chapters) {
      handleChapterSelect(currentChapter + 1);
    }
  };

  const increaseFontSize = () => {
    setFontSize(prev => {
      const newSize = Math.min(prev + 2, 24);
      localStorage.setItem('bibleFontSize', newSize.toString());
      return newSize;
    });
  };

  const decreaseFontSize = () => {
    setFontSize(prev => {
      const newSize = Math.max(prev - 2, 12);
      localStorage.setItem('bibleFontSize', newSize.toString());
      return newSize;
    });
  };

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('bibleTheme', newTheme);
  };

  // Group books by testament
  const oldTestamentBooks = books.filter(book => book.testament === 'old');
  const newTestamentBooks = books.filter(book => book.testament === 'new');

  return (
    <div className={`${styles.bible} ${styles[theme]}`}>
      {/* Mobile Header */}
      <div className={styles.mobileHeader}>
        <button 
          className={styles.mobileMenuButton}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
        <div className={styles.mobileTitle}>
          <BookOpen size={20} />
          <span>Digital Bible</span>
        </div>
        <button 
          className={styles.mobileSavedButton}
          onClick={() => {
            setShowSaved(!showSaved);
            setActiveTab('saved');
            setMobileMenuOpen(false);
          }}
        >
          <BookmarkCheck size={20} />
          {savedVerses.length > 0 && (
            <span className={styles.savedCount}>{savedVerses.length}</span>
          )}
        </button>
      </div>

      <div className={styles.container}>
        {/* Desktop Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={styles.header}
        >
          <div className={styles.headerMain}>
            <div className={styles.headerIcon}>
              <BookOpen size={32} />
            </div>
            <div className={styles.headerText}>
              <h1 className={styles.title}>Digital Bible</h1>
              <p className={styles.subtitle}>Your personal gateway to God's Word</p>
            </div>
          </div>
          
          <div className={styles.headerControls}>
            <div className={styles.themeToggle}>
              <button 
                onClick={toggleTheme}
                className={styles.themeButton}
                title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              >
                {theme === 'light' ? '🌙' : '☀️'}
              </button>
            </div>
            <div className={styles.fontControls}>
              <button onClick={decreaseFontSize} className={styles.fontButton}>A-</button>
              <span className={styles.fontSize}>{fontSize}px</span>
              <button onClick={increaseFontSize} className={styles.fontButton}>A+</button>
            </div>
          </div>
        </motion.div>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`${styles.errorMessage} ${error.includes('✓') ? styles.successMessage : ''}`}
            >
              <AlertCircle size={18} />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Search Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className={styles.searchSection}
        >
          <div className={styles.searchContainer}>
            <div className={styles.searchInputContainer}>
              <Search size={20} className={styles.searchIcon} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Bible verses (e.g., 'John 3:16', 'love', 'faith')..."
                className={styles.searchInput}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
              {searchQuery && (
                <button 
                  onClick={clearSearch}
                  className={styles.clearSearchButton}
                >
                  <X size={16} />
                </button>
              )}
            </div>
            <button
              onClick={handleSearch}
              disabled={isSearching || !searchQuery.trim()}
              className={styles.searchButton}
            >
              {isSearching ? (
                <Loader size={18} className={styles.spinner} />
              ) : (
                <>
                  <Search size={18} />
                  <span className={styles.searchButtonText}>Search</span>
                </>
              )}
            </button>
          </div>
        </motion.div>

        <div className={styles.bibleLayout}>
          {/* Navigation Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className={`${styles.navigator} ${mobileMenuOpen ? styles.mobileNavOpen : ''}`}
          >
            <div className={styles.navigatorCard}>
              {/* Mobile Nav Header */}
              <div className={styles.mobileNavHeader}>
                <h3>Bible Navigation</h3>
                <button 
                  onClick={() => setMobileMenuOpen(false)}
                  className={styles.closeMobileNav}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Navigation Tabs */}
              <div className={styles.navTabs}>
                <button 
                  className={`${styles.navTab} ${activeTab === 'bible' ? styles.navTabActive : ''}`}
                  onClick={() => setActiveTab('bible')}
                >
                  <Book size={16} />
                  Bible
                </button>
                <button 
                  className={`${styles.navTab} ${activeTab === 'saved' ? styles.navTabActive : ''}`}
                  onClick={() => setActiveTab('saved')}
                >
                  <BookmarkCheck size={16} />
                  Saved ({savedVerses.length})
                </button>
                <button 
                  className={`${styles.navTab} ${activeTab === 'search' ? styles.navTabActive : ''}`}
                  onClick={() => setActiveTab('search')}
                >
                  <Search size={16} />
                  Search
                </button>
              </div>

              {/* Bible Navigation */}
              {activeTab === 'bible' && (
                <div className={styles.bibleNavigation}>
                  {/* Quick Access */}
                  {recentBooks.length > 0 && (
                    <div className={styles.quickAccess}>
                      <h4 className={styles.quickAccessTitle}>
                        <Clock size={16} />
                        Recently Read
                      </h4>
                      <div className={styles.recentBooks}>
                        {recentBooks.map((recent, index) => {
                          const book = books.find(b => b.id === recent.bookId);
                          return book ? (
                            <button
                              key={index}
                              onClick={() => {
                                handleBookSelect(recent.bookId);
                                handleChapterSelect(recent.chapter);
                              }}
                              className={styles.recentBookItem}
                            >
                              <span className={styles.recentBookName}>{book.abbreviation}</span>
                              <span className={styles.recentChapter}>{recent.chapter}</span>
                            </button>
                          ) : null;
                        })}
                      </div>
                    </div>
                  )}

                  {/* Version Selection */}
                  <div className={styles.selectionGroup}>
                    <label className={styles.selectionLabel}>
                      <Filter size={14} />
                      Bible Version
                    </label>
                    <select
                      value={selectedVersion}
                      onChange={(e) => setSelectedVersion(e.target.value)}
                      className={styles.selection}
                    >
                      {versions.map(version => (
                        <option key={version.id} value={version.id}>
                          {version.name} - {version.fullName}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Book Selection */}
                  <div className={styles.selectionGroup}>
                    <div className={styles.selectionHeader}>
                      <label className={styles.selectionLabel}>
                        <Book size={14} />
                        Select Book
                      </label>
                      <button 
                        onClick={() => setShowBookList(!showBookList)}
                        className={styles.toggleBookList}
                      >
                        {showBookList ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </button>
                    </div>
                    
                    {!showBookList ? (
                      <select
                        value={selectedBook}
                        onChange={(e) => handleBookSelect(e.target.value)}
                        className={styles.selection}
                      >
                        <option value="">Choose a book</option>
                        <optgroup label="Old Testament">
                          {oldTestamentBooks.map(book => (
                            <option key={book.id} value={book.id}>
                              {book.name}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="New Testament">
                          {newTestamentBooks.map(book => (
                            <option key={book.id} value={book.id}>
                              {book.name}
                            </option>
                          ))}
                        </optgroup>
                      </select>
                    ) : (
                      <div className={styles.bookList}>
                        <div className={styles.testamentSection}>
                          <h5 className={styles.testamentTitle}>Old Testament</h5>
                          <div className={styles.bookGrid}>
                            {oldTestamentBooks.map(book => (
                              <button
                                key={book.id}
                                onClick={() => handleBookSelect(book.id)}
                                className={`${styles.bookButton} ${
                                  selectedBook === book.id ? styles.bookButtonActive : ''
                                }`}
                              >
                                {book.abbreviation}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className={styles.testamentSection}>
                          <h5 className={styles.testamentTitle}>New Testament</h5>
                          <div className={styles.bookGrid}>
                            {newTestamentBooks.map(book => (
                              <button
                                key={book.id}
                                onClick={() => handleBookSelect(book.id)}
                                className={`${styles.bookButton} ${
                                  selectedBook === book.id ? styles.bookButtonActive : ''
                                }`}
                              >
                                {book.abbreviation}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Chapter Selection */}
                  {chapters.length > 0 && (
                    <div className={styles.selectionGroup}>
                      <label className={styles.selectionLabel}>
                        <Layers size={14} />
                        {getBookName(selectedBook)} - Select Chapter
                      </label>
                      <div className={styles.chapterGrid}>
                        {chapters.map(chapter => (
                          <button
                            key={chapter}
                            onClick={() => handleChapterSelect(chapter)}
                            disabled={isLoading}
                            className={`${styles.chapterButton} ${
                              selectedChapter === chapter ? styles.chapterButtonActive : ''
                            } ${isLoading ? styles.chapterButtonDisabled : ''}`}
                          >
                            {chapter}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Saved Verses */}
              {activeTab === 'saved' && (
                <div className={styles.savedVersesList}>
                  <div className={styles.savedHeader}>
                    <BookmarkCheck size={20} />
                    <h4>Your Saved Verses</h4>
                  </div>
                  {savedVerses.length > 0 ? (
                    <div className={styles.savedList}>
                      {savedVerses.map((verse) => (
                        <div key={verse.id} className={styles.savedVerse}>
                          <div className={styles.savedVerseContent}>
                            <h5 className={styles.savedReference}>{verse.reference}</h5>
                            <p className={styles.savedText}>"{verse.text.slice(0, 80)}..."</p>
                          </div>
                          <div className={styles.savedActions}>
                            <button
                              onClick={() => removeSavedVerse(verse.id)}
                              className={styles.savedAction}
                              title="Remove"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className={styles.noSavedVerses}>
                      <Bookmark size={32} />
                      <p>No saved verses yet</p>
                      <span>Save verses while reading to see them here</span>
                    </div>
                  )}
                </div>
              )}

              {/* Search Results in Nav */}
              {activeTab === 'search' && searchResults.length > 0 && (
                <div className={styles.searchResultsNav}>
                  <div className={styles.resultsHeader}>
                    <Search size={16} />
                    <h4>Search Results</h4>
                    <span className={styles.resultsCount}>{searchResults.length}</span>
                  </div>
                  <div className={styles.resultsListNav}>
                    {searchResults.slice(0, 5).map((result, index) => (
                      <div key={index} className={styles.resultItemNav}>
                        <div className={styles.resultReferenceNav}>{result.reference}</div>
                        <div className={styles.resultTextNav}>"{result.text.slice(0, 60)}..."</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>

          {/* Main Reader Area */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className={styles.reader}
            ref={readerRef}
          >
            {/* Bible Reader */}
            {activeTab === 'bible' && (
              <div className={styles.readerCard}>
                {isLoading ? (
                  <div className={styles.loadingState}>
                    <Loader size={48} className={styles.spinner} />
                    <p>Loading Bible verses...</p>
                    <span>Fetching from {selectedVersion.toUpperCase()} translation</span>
                  </div>
                ) : verses.length > 0 ? (
                  <div className={styles.readerContent}>
                    {/* Reader Header with Navigation */}
                    <div className={styles.readerHeader}>
                      <div className={styles.passageInfo}>
                        <h2 className={styles.passageTitle}>
                          {getBookName(selectedBook)} {selectedChapter}
                        </h2>
                        <div className={styles.passageMeta}>
                          <span className={styles.passageVersion}>
                            {versions.find(v => v.id === selectedVersion)?.fullName}
                          </span>
                          <span className={styles.verseCount}>{verses.length} verses</span>
                        </div>
                      </div>
                      
                      <div className={styles.readerControls}>
                        {/* Chapter Navigation */}
                        <div className={styles.chapterNavigation}>
                          <button 
                            onClick={() => navigateChapter('prev')}
                            disabled={parseInt(selectedChapter) <= 1}
                            className={styles.chapterNavButton}
                            title="Previous chapter"
                          >
                            ←
                          </button>
                          <span className={styles.chapterIndicator}>
                            Ch. {selectedChapter}
                          </span>
                          <button 
                            onClick={() => navigateChapter('next')}
                            disabled={parseInt(selectedChapter) >= chapters.length}
                            className={styles.chapterNavButton}
                            title="Next chapter"
                          >
                            →
                          </button>
                        </div>

                        {/* Reader Actions */}
                        <div className={styles.readerActions}>
                          <button 
                            className={styles.actionButton}
                            onClick={() => speakVerse({ 
                              reference: `${getBookName(selectedBook)} ${selectedChapter}`, 
                              text: verses.map(v => v.text).join(' ') 
                            })}
                            title="Listen to chapter"
                          >
                            <Volume2 size={18} />
                          </button>
                          <button 
                            className={styles.actionButton}
                            onClick={() => shareVerse({ 
                              reference: `${getBookName(selectedBook)} ${selectedChapter}`, 
                              text: verses.map(v => v.text).join(' ') 
                            })}
                            title="Share chapter"
                          >
                            <Share2 size={18} />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Verses */}
                    <div 
                      className={styles.verses}
                      style={{ '--font-size': `${fontSize}px` }}
                    >
                      {verses.map((verse, index) => (
                        <motion.div
                          key={`${verse.verse}-${index}`}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.03 }}
                          className={`${styles.verse} ${
                            highlightedVerse === verse.verse ? styles.verseHighlighted : ''
                          }`}
                          ref={el => verseRefs.current[verse.verse] = el}
                          onClick={() => setHighlightedVerse(
                            highlightedVerse === verse.verse ? null : verse.verse
                          )}
                        >
                          <div className={styles.verseContent}>
                            <span className={styles.verseNumber}>{verse.verse}</span>
                            <p className={styles.verseText}>{verse.text}</p>
                          </div>
                          <div className={styles.verseActions}>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                saveVerse(verse);
                              }}
                              className={styles.saveButton}
                              title="Save verse"
                            >
                              <Bookmark size={16} />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                speakVerse(verse);
                              }}
                              className={styles.actionButtonSmall}
                              title="Listen to verse"
                            >
                              <Volume2 size={14} />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                shareVerse(verse);
                              }}
                              className={styles.actionButtonSmall}
                              title="Share verse"
                            >
                              <Share2 size={14} />
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </div>

                    {/* Chapter Footer */}
                    <div className={styles.chapterFooter}>
                      <div className={styles.chapterProgress}>
                        <div className={styles.progressBar}>
                          <div 
                            className={styles.progressFill}
                            style={{ width: '100%' }}
                          ></div>
                        </div>
                        <span>Chapter Complete</span>
                      </div>
                      <div className={styles.chapterNav}>
                        <button 
                          onClick={() => navigateChapter('prev')}
                          disabled={parseInt(selectedChapter) <= 1}
                          className={styles.navButton}
                        >
                          ← Previous
                        </button>
                        <button 
                          onClick={() => navigateChapter('next')}
                          disabled={parseInt(selectedChapter) >= chapters.length}
                          className={styles.navButton}
                        >
                          Next →
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className={styles.emptyState}>
                    <BookOpen size={64} className={styles.emptyIcon} />
                    <h3 className={styles.emptyTitle}>Welcome to Your Digital Bible</h3>
                    <p className={styles.emptyDescription}>
                      Select a book and chapter from the navigation to begin reading God's Word
                    </p>
                    <div className={styles.emptyFeatures}>
                      <div className={styles.feature}>
                        <Search size={20} />
                        <span>Search across all translations</span>
                      </div>
                      <div className={styles.feature}>
                        <Bookmark size={20} />
                        <span>Save your favorite verses</span>
                      </div>
                      <div className={styles.feature}>
                        <Volume2 size={20} />
                        <span>Listen to audio reading</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Saved Verses View */}
            {activeTab === 'saved' && (
              <div className={styles.readerCard}>
                <div className={styles.savedHeaderFull}>
                  <div className={styles.savedHeaderContent}>
                    <BookmarkCheck size={32} />
                    <div>
                      <h2>Your Saved Verses</h2>
                      <p>Verses you've saved for meditation and study</p>
                    </div>
                  </div>
                  <div className={styles.savedStats}>
                    <span className={styles.savedCount}>{savedVerses.length} verses</span>
                  </div>
                </div>
                
                {savedVerses.length > 0 ? (
                  <div className={styles.savedVersesGrid}>
                    {savedVerses.map((verse) => (
                      <div key={verse.id} className={styles.savedVerseCard}>
                        <div className={styles.savedVerseHeader}>
                          <h4 className={styles.savedVerseReference}>{verse.reference}</h4>
                          <button
                            onClick={() => removeSavedVerse(verse.id)}
                            className={styles.removeSavedButton}
                            title="Remove verse"
                          >
                            <X size={16} />
                          </button>
                        </div>
                        <p className={styles.savedVerseText}>"{verse.text}"</p>
                        <div className={styles.savedVerseFooter}>
                          <div className={styles.savedVerseMeta}>
                            <span className={styles.savedVersion}>{verse.version}</span>
                            <span className={styles.savedDate}>
                              {new Date(verse.savedAt).toLocaleDateString()}
                            </span>
                          </div>
                          <div className={styles.savedVerseActions}>
                            <button
                              onClick={() => speakVerse(verse)}
                              className={styles.savedVerseAction}
                              title="Listen to verse"
                            >
                              <Volume2 size={16} />
                            </button>
                            <button
                              onClick={() => shareVerse(verse)}
                              className={styles.savedVerseAction}
                              title="Share verse"
                            >
                              <Share2 size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className={styles.emptySavedState}>
                    <Bookmark size={80} className={styles.emptyIcon} />
                    <h3>No Saved Verses Yet</h3>
                    <p>Start reading and save your favorite verses for later reflection and study</p>
                    <button 
                      onClick={() => setActiveTab('bible')}
                      className={styles.startReadingButton}
                    >
                      Start Reading
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Search Results View */}
            {activeTab === 'search' && searchResults.length > 0 && (
              <div className={styles.readerCard}>
                <div className={styles.searchResultsHeader}>
                  <div className={styles.resultsInfo}>
                    <Search size={24} />
                    <div>
                      <h2>Search Results</h2>
                      <p>Found {searchResults.length} results for "{searchQuery}"</p>
                    </div>
                  </div>
                  <button 
                    className={styles.clearResults}
                    onClick={clearSearch}
                  >
                    Clear Search
                  </button>
                </div>
                
                <div className={styles.searchResultsList}>
                  {searchResults.map((result, index) => (
                    <div key={index} className={styles.searchResultItem}>
                      <div className={styles.resultContent}>
                        <h4 className={styles.resultReference}>{result.reference}</h4>
                        <p className={styles.resultText}>"{result.text}"</p>
                      </div>
                      <div className={styles.resultFooter}>
                        <span className={styles.resultVersion}>{result.version}</span>
                        <button
                          onClick={() => saveVerse(result)}
                          className={styles.resultSaveButton}
                        >
                          <Bookmark size={16} />
                          Save
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div 
          className={styles.mobileOverlay}
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
    </div>
  );
};

export default Bible;