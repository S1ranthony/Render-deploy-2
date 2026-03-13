// src/pages/Events/Events.jsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Calendar, MapPin, Clock, Users, Plus, Filter, Search,
  ChevronRight, Share2, Heart, ExternalLink,
  Edit, Trash2, CheckCircle, X, Download, QrCode, Star,
  Bell, ChevronDown, Loader, Copy, User, Phone, Mail,
  Grid, List, MessageCircle, Video, Music, BookOpen,
  Globe, Coffee, Trophy, Award, Gift, Mic, Camera,
  TrendingUp, BarChart3, Settings, Users as UsersIcon,
  Eye, EyeOff, CalendarDays, CheckSquare, Square,
  MoreVertical, Sparkles, Target, Shield, Zap,
  ArrowRight, Check, XCircle, AlertCircle,
  FileText, Code
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useCommunity } from '../../contexts/CommunityContext';
import styles from './Events.module.css';

const Events = () => {
  const { currentUser } = useAuth();
  const { events: contextEvents = [], addEvent, updateEvent, deleteEvent, rsvpToEvent } = useCommunity();
  
  // State management
  const [activeFilter, setActiveFilter] = useState('all');
  const [showEventForm, setShowEventForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [rsvpStatus, setRsvpStatus] = useState({});
  const [favorites, setFavorites] = useState({});
  const [editingEvent, setEditingEvent] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [showExportOptions, setShowExportOptions] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [viewMode, setViewMode] = useState('grid');
  const [copiedEventId, setCopiedEventId] = useState(null);
  const [showShareOptions, setShowShareOptions] = useState(null);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [selectedTags, setSelectedTags] = useState([]);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [stats, setStats] = useState({
    totalEvents: 0,
    upcomingEvents: 0,
    totalRSVPs: 0,
    activeMembers: 0
  });
  
  // Form data
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    endTime: '',
    location: '',
    category: 'service',
    maxAttendees: '',
    image: '',
    tags: [],
    isFeatured: false,
    contactEmail: '',
    contactPhone: '',
    registrationLink: '',
    registrationRequired: false,
    organizer: '',
    duration: '',
    price: 'Free',
    recurrence: 'once',
    requirements: []
  });

  const exportRef = useRef(null);
  const shareRef = useRef(null);
  const filtersRef = useRef(null);

  // Check screen size for responsive design
  const [isMobile, setIsMobile] = useState(false);
  
  // ========== HELPER FUNCTIONS ==========
  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'Invalid Date';
      
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      if (date.toDateString() === today.toDateString()) {
        return 'Today';
      } else if (date.toDateString() === tomorrow.toDateString()) {
        return 'Tomorrow';
      } else {
        return date.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric'
        });
      }
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Invalid Date';
    }
  };

  const isUpcoming = (dateString) => {
    try {
      const eventDate = new Date(dateString);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return eventDate >= today;
    } catch (error) {
      console.error('Error checking if upcoming:', error);
      return false;
    }
  };

  const getTimeUntilEvent = (dateString) => {
    try {
      const eventDate = new Date(dateString);
      const now = new Date();
      const diffTime = eventDate - now;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays < 0) return 'Past event';
      if (diffDays === 0) return 'Today';
      if (diffDays === 1) return 'Tomorrow';
      if (diffDays < 7) return `${diffDays} days`;
      if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks`;
      return `${Math.floor(diffDays / 30)} months`;
    } catch (error) {
      console.error('Error getting time until event:', error);
      return 'Unknown';
    }
  };

  const getEventCapacity = (event) => {
    if (!event.maxAttendees) return 'Unlimited seats';
    const remaining = event.maxAttendees - (event.attendees || 0);
    if (remaining <= 0) return 'Full';
    if (remaining < 10) return `${remaining} seats left`;
    return `${remaining} available seats`;
  };

  const getCapacityColor = (percentage) => {
    if (percentage >= 90) return '#ef4444';
    if (percentage >= 70) return '#f59e0b';
    return '#10b981';
  };

  const exportEvents = (format) => {
    try {
      const data = filteredEvents.map(event => ({
        Title: event.title,
        Date: event.date,
        Time: event.time,
        Location: event.location,
        Category: event.category,
        Capacity: event.maxAttendees || 'Unlimited',
        Organizer: event.organizer || '',
        Price: event.price || 'Free'
      }));

      if (data.length === 0) {
        alert('No events to export');
        return;
      }

      let content;
      if (format === 'csv') {
        const headers = Object.keys(data[0]).join(',');
        const rows = data.map(row => Object.values(row).map(val => `"${val}"`).join(','));
        content = [headers, ...rows].join('\n');
        downloadFile(content, 'church-events.csv', 'text/csv');
      } else if (format === 'json') {
        content = JSON.stringify(data, null, 2);
        downloadFile(content, 'church-events.json', 'application/json');
      }
    } catch (error) {
      console.error('Error exporting events:', error);
      alert('Failed to export events');
    }
  };

  const downloadFile = (content, filename, type) => {
    try {
      const blob = new Blob([content], { type });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading file:', error);
      alert('Failed to download file');
    }
  };

  const resetFormData = () => {
    setFormData({
      title: '',
      description: '',
      date: '',
      time: '',
      endTime: '',
      location: '',
      category: 'service',
      maxAttendees: '',
      image: '',
      tags: [],
      isFeatured: false,
      contactEmail: '',
      contactPhone: '',
      registrationLink: '',
      registrationRequired: false,
      organizer: '',
      duration: '',
      price: 'Free',
      recurrence: 'once',
      requirements: []
    });
  };
  // ========== END HELPER FUNCTIONS ==========

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (exportRef.current && !exportRef.current.contains(event.target)) {
        setShowExportOptions(false);
      }
      if (shareRef.current && !shareRef.current.contains(event.target)) {
        setShowShareOptions(null);
      }
      if (filtersRef.current && !filtersRef.current.contains(event.target)) {
        setShowAdvancedFilters(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Categories with icons
  const categories = [
    { 
      key: 'all', 
      label: 'All Events', 
      icon: Calendar, 
      color: '#667eea',
      description: 'Browse all church events'
    },
    { 
      key: 'upcoming', 
      label: 'Upcoming', 
      icon: Clock, 
      color: '#10b981',
      description: 'Events happening soon'
    },
    { 
      key: 'service', 
      label: 'Worship Services', 
      icon: Music, 
      color: '#8b5cf6',
      description: 'Weekly worship gatherings'
    },
    { 
      key: 'study', 
      label: 'Bible Studies', 
      icon: BookOpen, 
      color: '#3b82f6',
      description: 'Group Bible studies'
    },
    { 
      key: 'youth', 
      label: 'Youth Ministry', 
      icon: UsersIcon, 
      color: '#f59e0b',
      description: 'Youth-focused events'
    },
    { 
      key: 'outreach', 
      label: 'Outreach', 
      icon: Globe, 
      color: '#06b6d4',
      description: 'Community service events'
    },
    { 
      key: 'fellowship', 
      label: 'Fellowship', 
      icon: Coffee, 
      color: '#ec4899',
      description: 'Social gatherings'
    },
    { 
      key: 'conference', 
      label: 'Conferences', 
      icon: Mic, 
      color: '#ef4444',
      description: 'Special conferences'
    },
    { 
      key: 'online', 
      label: 'Online Meetings', 
      icon: Video, 
      color: '#14b8a6',
      description: 'Virtual events'
    },
    { 
      key: 'special', 
      label: 'Special Events', 
      icon: Sparkles, 
      color: '#f97316',
      description: 'Unique celebrations'
    }
  ];

  // Sort options
  const sortOptions = [
    { value: 'date', label: 'Date (Soonest)', icon: Calendar },
    { value: 'date-desc', label: 'Date (Latest)', icon: Calendar },
    { value: 'popularity', label: 'Most Popular', icon: TrendingUp },
    { value: 'name', label: 'Event Name', icon: BookOpen },
    { value: 'capacity', label: 'Available Seats', icon: Users }
  ];

  // All available tags
  const allTags = [
    'worship', 'prayer', 'bible', 'youth', 'family', 'men', 'women',
    'community', 'outreach', 'fellowship', 'music', 'teaching',
    'virtual', 'in-person', 'free', 'registration', 'food', 'kids'
  ];

  // Enhanced dynamic events data
  const mockEvents = [
    {
      id: 1,
      title: "Sunday Morning Worship",
      description: "Join us for an inspiring worship experience with contemporary music and powerful preaching. All are welcome!",
      date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
      time: "10:00 AM",
      endTime: "12:00 PM",
      location: "Main Sanctuary",
      category: "service",
      attendees: 156,
      maxAttendees: 250,
      image: "🙏",
      icon: Music,
      tags: ["worship", "music", "teaching", "family"],
      isFeatured: true,
      organizer: "Pastor John Smith",
      duration: "2 hours",
      contactEmail: "worship@church.com",
      contactPhone: "(555) 123-4567",
      registrationRequired: false,
      price: "Free",
      recurrence: "weekly",
      capacityPercentage: 62,
      requirements: ["All ages welcome", "Nursery available"],
      status: "active"
    },
    {
      id: 2,
      title: "Bible Study: Gospel of John",
      description: "Deep dive into the Gospel of John. Discover the depths of Jesus' ministry and teachings in this interactive study.",
      date: new Date(Date.now() + 259200000).toISOString().split('T')[0], // 3 days from now
      time: "7:00 PM",
      endTime: "8:30 PM",
      location: "Fellowship Hall",
      category: "study",
      attendees: 32,
      maxAttendees: 50,
      image: "📖",
      icon: BookOpen,
      tags: ["bible", "study", "teaching", "discussion"],
      isFeatured: false,
      organizer: "Elder Sarah Johnson",
      duration: "1.5 hours",
      registrationLink: "https://forms.church.com/register",
      price: "Free",
      recurrence: "weekly",
      capacityPercentage: 64,
      requirements: ["Bring your Bible", "Study guide provided"],
      status: "active"
    },
    {
      id: 3,
      title: "Youth Night: Games & Devotion",
      description: "An exciting evening for youth with games, worship, and relevant Bible teaching. Pizza included!",
      date: new Date(Date.now() + 432000000).toISOString().split('T')[0], // 5 days from now
      time: "6:30 PM",
      endTime: "9:00 PM",
      location: "Youth Center",
      category: "youth",
      attendees: 48,
      maxAttendees: 60,
      image: "👥",
      icon: UsersIcon,
      tags: ["youth", "games", "fellowship", "music"],
      isFeatured: true,
      organizer: "Youth Pastor Mike Chen",
      duration: "2.5 hours",
      contactEmail: "youth@church.com",
      price: "$5",
      recurrence: "bi-weekly",
      capacityPercentage: 80,
      requirements: ["Ages 13-18", "Permission slip required"],
      status: "active"
    },
    {
      id: 4,
      title: "Community Outreach: Food Drive",
      description: "Serve our local community by packing and distributing food boxes to families in need.",
      date: new Date(Date.now() + 604800000).toISOString().split('T')[0], // 7 days from now
      time: "9:00 AM",
      endTime: "1:00 PM",
      location: "Community Center & Various Locations",
      category: "outreach",
      attendees: 67,
      maxAttendees: 100,
      image: "🌍",
      icon: Globe,
      tags: ["community", "outreach", "service", "volunteer"],
      isFeatured: true,
      organizer: "Outreach Ministry Team",
      duration: "4 hours",
      contactPhone: "(555) 987-6543",
      registrationRequired: true,
      registrationLink: "https://forms.church.com/outreach",
      price: "Free",
      capacityPercentage: 67,
      requirements: ["Comfortable clothing", "Service heart"],
      status: "active"
    },
    {
      id: 5,
      title: "Men's Conference: Building Leaders",
      description: "Annual men's conference focusing on leadership, faith, and brotherhood. Guest speakers and workshops.",
      date: new Date(Date.now() + 1209600000).toISOString().split('T')[0], // 14 days from now
      time: "8:00 AM",
      endTime: "5:00 PM",
      location: "Conference Center",
      category: "conference",
      attendees: 89,
      maxAttendees: 150,
      image: "🎯",
      icon: Target,
      tags: ["men", "conference", "leadership", "workshop"],
      isFeatured: true,
      organizer: "Men's Ministry Department",
      duration: "All day",
      contactEmail: "mens@church.com",
      registrationRequired: true,
      registrationLink: "https://forms.church.com/mensconference",
      price: "$25",
      capacityPercentage: 59,
      requirements: ["Registration required", "Lunch included"],
      status: "active"
    },
    {
      id: 6,
      title: "Online Prayer Meeting",
      description: "Join our virtual prayer meeting from anywhere. Connect with others in prayer and intercession.",
      date: new Date(Date.now() + 172800000).toISOString().split('T')[0], // 2 days from now
      time: "7:00 PM",
      endTime: "8:00 PM",
      location: "Zoom Meeting",
      category: "online",
      attendees: 42,
      maxAttendees: 100,
      image: "💻",
      icon: Video,
      tags: ["online", "prayer", "virtual", "community"],
      isFeatured: false,
      organizer: "Prayer Ministry Team",
      duration: "1 hour",
      registrationLink: "https://zoom.church.com/prayer",
      price: "Free",
      recurrence: "weekly",
      capacityPercentage: 42,
      requirements: ["Zoom app installed", "Stable internet"],
      status: "active"
    },
    {
      id: 7,
      title: "Family Fellowship Picnic",
      description: "Bring the whole family for food, games, and fellowship in the park. Grills and games provided!",
      date: new Date(Date.now() + 864000000).toISOString().split('T')[0], // 10 days from now
      time: "12:00 PM",
      endTime: "4:00 PM",
      location: "Central Park",
      category: "fellowship",
      attendees: 120,
      maxAttendees: 200,
      image: "👨‍👩‍👧‍👦",
      icon: Coffee,
      tags: ["family", "fellowship", "food", "outdoor"],
      isFeatured: true,
      organizer: "Family Ministry",
      duration: "4 hours",
      contactEmail: "family@church.com",
      price: "Free",
      capacityPercentage: 60,
      requirements: ["Bring a dish to share", "Blankets/chairs welcome"],
      status: "active"
    },
    {
      id: 8,
      title: "Christmas Eve Candlelight Service",
      description: "Special Christmas Eve service with carols, candle lighting, and celebration of Christ's birth.",
      date: "2024-12-24",
      time: "7:00 PM",
      endTime: "9:00 PM",
      location: "Main Sanctuary",
      category: "special",
      attendees: 280,
      maxAttendees: 300,
      image: "🎄",
      icon: Gift,
      tags: ["special", "holiday", "music", "family"],
      isFeatured: true,
      organizer: "Worship Ministry",
      duration: "2 hours",
      contactEmail: "christmas@church.com",
      price: "Free",
      capacityPercentage: 93,
      requirements: ["All welcome", "Candles provided"],
      status: "upcoming"
    }
  ];

  // Load events from context or mock data
  const events = contextEvents.length > 0 ? contextEvents : mockEvents;

  // Initialize from localStorage and calculate stats
  useEffect(() => {
    try {
      const savedRsvp = JSON.parse(localStorage.getItem('eventRsvps')) || {};
      const savedFavorites = JSON.parse(localStorage.getItem('eventFavorites')) || {};
      setRsvpStatus(savedRsvp);
      setFavorites(savedFavorites);
      
      // Calculate stats
      const upcoming = events.filter(e => isUpcoming(e.date)).length;
      const totalRSVPs = Object.values(savedRsvp).filter(status => status === 'going').length;
      setStats({
        totalEvents: events.length,
        upcomingEvents: upcoming,
        totalRSVPs: totalRSVPs,
        activeMembers: Math.floor(events.reduce((sum, e) => sum + (e.attendees || 0), 0) / 3)
      });
    } catch (error) {
      console.error('Error loading event data:', error);
    }
  }, [events]);

  // Save RSVP to localStorage
  const saveRsvp = (eventId, status) => {
    try {
      const newRsvpStatus = { ...rsvpStatus, [eventId]: status };
      setRsvpStatus(newRsvpStatus);
      localStorage.setItem('eventRsvps', JSON.stringify(newRsvpStatus));
      
      // Update stats
      const totalRSVPs = Object.values(newRsvpStatus).filter(s => s === 'going').length;
      setStats(prev => ({ ...prev, totalRSVPs }));
    } catch (error) {
      console.error('Error saving RSVP:', error);
    }
  };

  const toggleFavorite = (eventId) => {
    try {
      const newFavorites = { ...favorites, [eventId]: !favorites[eventId] };
      setFavorites(newFavorites);
      localStorage.setItem('eventFavorites', JSON.stringify(newFavorites));
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  // Interactive RSVP function
  const handleRsvp = async (eventId, eventData) => {
    if (!currentUser) {
      alert('Please log in to RSVP to events');
      return;
    }
    
    try {
      const currentStatus = rsvpStatus[eventId];
      let newStatus;
      
      if (currentStatus === 'going') {
        newStatus = 'none';
      } else if (currentStatus === 'interested') {
        newStatus = 'going';
      } else {
        // Check if event requires registration
        if (eventData?.registrationRequired && !eventData?.registrationLink) {
          alert('This event requires registration. Please use the registration link.');
          return;
        }
        newStatus = 'going';
      }
      
      saveRsvp(eventId, newStatus);
      
      if (rsvpToEvent) {
        await rsvpToEvent(eventId, newStatus);
      }
    } catch (error) {
      console.error('Error handling RSVP:', error);
      alert('Failed to update RSVP status');
    }
  };

  // Copy event link with visual feedback
  const copyEventLink = async (eventId) => {
    try {
      const link = `${window.location.origin}/events/${eventId}`;
      await navigator.clipboard.writeText(link);
      setCopiedEventId(eventId);
      setTimeout(() => setCopiedEventId(null), 2000);
    } catch (error) {
      console.error('Error copying link:', error);
      alert('Failed to copy link to clipboard');
    }
  };

  // Enhanced share function with multiple options
  const shareEvent = async (event, platform = null) => {
    try {
      const text = `Join me at ${event.title} on ${formatDate(event.date)} at ${event.time}!`;
      const url = `${window.location.origin}/events/${event.id}`;
      
      const shareData = {
        title: event.title,
        text: text,
        url: url
      };

      switch (platform) {
        case 'copy':
          await navigator.clipboard.writeText(`${text}\n${url}`);
          alert('Event link copied to clipboard!');
          break;
        case 'whatsapp':
          window.open(`https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`, '_blank');
          break;
        case 'facebook':
          window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text)}`, '_blank');
          break;
        case 'twitter':
          window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank');
          break;
        default:
          if (navigator.share) {
            try {
              await navigator.share(shareData);
            } catch (shareError) {
              if (shareError.name !== 'AbortError') {
                // Fallback to copy
                await navigator.clipboard.writeText(`${text}\n${url}`);
                alert('Event link copied to clipboard!');
              }
            }
          } else {
            await navigator.clipboard.writeText(`${text}\n${url}`);
            alert('Event link copied to clipboard!');
          }
      }
      setShowShareOptions(null);
    } catch (error) {
      console.error('Error sharing event:', error);
      alert('Failed to share event');
    }
  };

  // Generate QR Code
  const generateQRCode = (eventId) => {
    try {
      const url = `${window.location.origin}/events/${eventId}`;
      window.open(`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(url)}`, '_blank');
    } catch (error) {
      console.error('Error generating QR code:', error);
      alert('Failed to generate QR code');
    }
  };

  // Filter and sort events
  const filteredEvents = React.useMemo(() => {
    try {
      return events
        .filter(event => {
          if (activeTab === 'past') return !isUpcoming(event.date);
          if (activeTab === 'upcoming') return isUpcoming(event.date);
          if (activeFilter === 'all') return true;
          if (activeFilter === 'favorites') return favorites[event.id];
          if (activeFilter === 'featured') return event.isFeatured;
          return event.category === activeFilter;
        })
        .filter(event => {
          const query = searchQuery.toLowerCase();
          return (
            event.title.toLowerCase().includes(query) ||
            event.description.toLowerCase().includes(query) ||
            event.location.toLowerCase().includes(query) ||
            (event.tags && event.tags.some(tag => tag.toLowerCase().includes(query))) ||
            (event.organizer && event.organizer.toLowerCase().includes(query))
          );
        })
        .filter(event => {
          if (selectedTags.length === 0) return true;
          return event.tags?.some(tag => selectedTags.includes(tag));
        })
        .sort((a, b) => {
          switch (sortBy) {
            case 'date':
              return new Date(a.date) - new Date(b.date);
            case 'date-desc':
              return new Date(b.date) - new Date(a.date);
            case 'popularity':
              return (b.attendees || 0) - (a.attendees || 0);
            case 'name':
              return a.title.localeCompare(b.title);
            case 'capacity':
              const capacityA = (a.maxAttendees || Infinity) - (a.attendees || 0);
              const capacityB = (b.maxAttendees || Infinity) - (b.attendees || 0);
              return capacityA - capacityB;
            default:
              return 0;
          }
        });
    } catch (error) {
      console.error('Error filtering events:', error);
      return [];
    }
  }, [events, activeTab, activeFilter, favorites, searchQuery, selectedTags, sortBy]);

  // Event form submission with admin validation
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!currentUser || currentUser.role !== 'admin') {
      alert('Only administrators can create or edit events');
      return;
    }
    
    try {
      setIsLoading(true);
      const eventData = {
        ...formData,
        id: editingEvent ? editingEvent.id : Date.now(),
        createdBy: currentUser.uid,
        createdAt: new Date().toISOString(),
        attendees: editingEvent ? editingEvent.attendees || 0 : 0,
        tags: Array.isArray(formData.tags) ? formData.tags : [],
        image: formData.image || '🎉',
        capacityPercentage: 0,
        status: 'active'
      };

      if (editingEvent && updateEvent) {
        await updateEvent(eventData.id, eventData);
        alert('Event updated successfully!');
      } else if (addEvent) {
        await addEvent(eventData);
        alert('Event created successfully!');
      }
      
      setShowEventForm(false);
      setEditingEvent(null);
      resetFormData();
    } catch (error) {
      console.error('Error saving event:', error);
      alert('Failed to save event. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (event) => {
    if (!currentUser || currentUser.role !== 'admin') {
      alert('Only administrators can edit events');
      return;
    }
    
    try {
      setEditingEvent(event);
      setFormData({
        title: event.title || '',
        description: event.description || '',
        date: event.date || '',
        time: event.time || '',
        endTime: event.endTime || '',
        location: event.location || '',
        category: event.category || 'service',
        maxAttendees: event.maxAttendees || '',
        image: event.image || '',
        tags: Array.isArray(event.tags) ? event.tags : [],
        isFeatured: event.isFeatured || false,
        contactEmail: event.contactEmail || '',
        contactPhone: event.contactPhone || '',
        registrationLink: event.registrationLink || '',
        registrationRequired: event.registrationRequired || false,
        organizer: event.organizer || '',
        duration: event.duration || '',
        price: event.price || 'Free',
        recurrence: event.recurrence || 'once',
        requirements: Array.isArray(event.requirements) ? event.requirements : []
      });
      setShowEventForm(true);
    } catch (error) {
      console.error('Error setting edit form:', error);
      alert('Failed to load event data for editing');
    }
  };

  const handleDelete = async (eventId) => {
    if (!currentUser || currentUser.role !== 'admin') {
      alert('Only administrators can delete events');
      return;
    }
    
    try {
      if (deleteEvent) {
        await deleteEvent(eventId);
        alert('Event deleted successfully!');
      }
      setShowDeleteConfirm(null);
    } catch (error) {
      console.error('Error deleting event:', error);
      alert('Failed to delete event');
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Loading events...</p>
      </div>
    );
  }

  return (
    <div className={styles.eventsPage}>
      {/* Header Section */}
      <header className={styles.header}>
        <div className={styles.headerContainer}>
          <div className={styles.headerContent}>
            <div className={styles.headerIcon}>
              <Calendar size={isMobile ? 32 : 48} />
              <div className={styles.headerIconGlow}></div>
            </div>
            <div className={styles.headerText}>
              <h1 className={styles.headerTitle}>Church Events Hub</h1>
              <p className={styles.headerSubtitle}>
                Discover, join, and experience meaningful gatherings with our community
              </p>
            </div>
            
            {/* Admin Panel Link */}
            {currentUser?.role === 'admin' && (
              <Link to="/admin" className={styles.adminButton}>
                <Settings size={20} />
                Admin Panel
              </Link>
            )}
          </div>

          {/* Stats Cards */}
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <div className={styles.statIcon}>
                <Calendar size={24} />
              </div>
              <div>
                <span className={styles.statNumber}>{stats.totalEvents}</span>
                <span className={styles.statLabel}>Total Events</span>
              </div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statIcon}>
                <Clock size={24} />
              </div>
              <div>
                <span className={styles.statNumber}>{stats.upcomingEvents}</span>
                <span className={styles.statLabel}>Upcoming</span>
              </div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statIcon}>
                <Users size={24} />
              </div>
              <div>
                <span className={styles.statNumber}>{stats.totalRSVPs}</span>
                <span className={styles.statLabel}>Confirmed RSVPs</span>
              </div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statIcon}>
                <TrendingUp size={24} />
              </div>
              <div>
                <span className={styles.statNumber}>{stats.activeMembers}</span>
                <span className={styles.statLabel}>Active Members</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className={styles.mainContent}>
        {/* Tabs Navigation */}
        <div className={styles.tabsContainer}>
          <div className={styles.tabs}>
            <button
              className={`${styles.tab} ${activeTab === 'upcoming' ? styles.activeTab : ''}`}
              onClick={() => setActiveTab('upcoming')}
            >
              <Clock size={18} />
              Upcoming Events
              <span className={styles.tabBadge}>{events.filter(e => isUpcoming(e.date)).length}</span>
            </button>
            <button
              className={`${styles.tab} ${activeTab === 'past' ? styles.activeTab : ''}`}
              onClick={() => setActiveTab('past')}
            >
              <Calendar size={18} />
              Past Events
              <span className={styles.tabBadge}>{events.filter(e => !isUpcoming(e.date)).length}</span>
            </button>
            <button
              className={`${styles.tab} ${activeTab === 'favorites' ? styles.activeTab : ''}`}
              onClick={() => setActiveTab('favorites')}
            >
              <Heart size={18} />
              My Favorites
              <span className={styles.tabBadge}>{Object.values(favorites).filter(Boolean).length}</span>
            </button>
          </div>
        </div>

        {/* Controls Section */}
        <div className={styles.controlsSection}>
          {/* Search Bar */}
          <div className={styles.searchContainer}>
            <div className={styles.searchBox}>
              <Search className={styles.searchIcon} size={20} />
              <input
                type="text"
                placeholder="Search events by name, location, or keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={styles.searchInput}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className={styles.clearSearch}
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* View Toggle */}
            <div className={styles.viewToggle}>
              <button
                onClick={() => setViewMode('grid')}
                className={`${styles.viewButton} ${viewMode === 'grid' ? styles.activeView : ''}`}
                title="Grid View"
              >
                <Grid size={18} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`${styles.viewButton} ${viewMode === 'list' ? styles.activeView : ''}`}
                title="List View"
              >
                <List size={18} />
              </button>
            </div>
          </div>

          {/* Advanced Controls */}
          <div className={styles.advancedControls}>
            <div className={styles.sortFilterContainer}>
              {/* Sort Dropdown */}
              <div className={styles.sortWrapper}>
                <Filter size={18} />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className={styles.sortSelect}
                >
                  {sortOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} />
              </div>

              {/* Filter Button */}
              <button
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                className={styles.filterButton}
              >
                <Settings size={18} />
                Filters
                {selectedTags.length > 0 && (
                  <span className={styles.filterBadge}>{selectedTags.length}</span>
                )}
              </button>

              {/* Export Dropdown */}
              <div className={styles.exportWrapper} ref={exportRef}>
                <button
                  onClick={() => setShowExportOptions(!showExportOptions)}
                  className={styles.exportButton}
                >
                  <Download size={18} />
                  Export
                </button>
                {showExportOptions && (
                  <div className={styles.exportDropdown}>
                    <button onClick={() => exportEvents('csv')}>
                      <FileText size={16} />
                      Export as CSV
                    </button>
                    <button onClick={() => exportEvents('json')}>
                      <Code size={16} />
                      Export as JSON
                    </button>
                  </div>
                )}
              </div>

              {/* Admin Create Button */}
              {currentUser?.role === 'admin' && (
                <button
                  onClick={() => {
                    setEditingEvent(null);
                    setShowEventForm(true);
                  }}
                  className={styles.createButton}
                >
                  <Plus size={18} />
                  Create Event
                </button>
              )}
            </div>
          </div>

          {/* Advanced Filters Panel */}
          {showAdvancedFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className={styles.filtersPanel}
              ref={filtersRef}
            >
              <div className={styles.filtersHeader}>
                <h4>Advanced Filters</h4>
                <button
                  onClick={() => setSelectedTags([])}
                  className={styles.clearFilters}
                >
                  Clear All
                </button>
              </div>
              
              <div className={styles.tagsFilter}>
                <p>Filter by Tags:</p>
                <div className={styles.tagsContainer}>
                  {allTags.map(tag => (
                    <button
                      key={tag}
                      onClick={() => {
                        if (selectedTags.includes(tag)) {
                          setSelectedTags(selectedTags.filter(t => t !== tag));
                        } else {
                          setSelectedTags([...selectedTags, tag]);
                        }
                      }}
                      className={`${styles.tagFilter} ${
                        selectedTags.includes(tag) ? styles.selectedTag : ''
                      }`}
                    >
                      #{tag}
                      {selectedTags.includes(tag) && <Check size={12} />}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Category Filters */}
        <div className={styles.categorySection}>
          <div className={styles.categoryScroll}>
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <button
                  key={category.key}
                  onClick={() => setActiveFilter(category.key)}
                  className={`${styles.categoryButton} ${
                    activeFilter === category.key ? styles.activeCategory : ''
                  }`}
                  style={{ '--category-color': category.color }}
                  title={category.description}
                >
                  <div className={styles.categoryIcon}>
                    <Icon size={20} />
                  </div>
                  <span className={styles.categoryLabel}>{category.label}</span>
                  <span className={styles.categoryCount}>
                    {events.filter(e => e.category === category.key).length}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Events Grid/List */}
        <div className={styles.eventsSection}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              {activeFilter === 'all' ? 'All Events' : 
               activeTab === 'favorites' ? 'My Favorite Events' :
               activeTab === 'past' ? 'Past Events' :
               categories.find(c => c.key === activeFilter)?.label}
            </h2>
            <div className={styles.resultsInfo}>
              <span className={styles.resultsCount}>
                {filteredEvents.length} {filteredEvents.length === 1 ? 'event' : 'events'} found
              </span>
              {searchQuery && (
                <span className={styles.searchQuery}>
                  for "{searchQuery}"
                </span>
              )}
            </div>
          </div>

          {filteredEvents.length === 0 ? (
            <div className={styles.emptyState}>
              <Calendar size={64} className={styles.emptyIcon} />
              <h3>No events found</h3>
              <p>Try adjusting your filters or search terms</p>
              {currentUser?.role === 'admin' && (
                <button
                  onClick={() => {
                    setEditingEvent(null);
                    setShowEventForm(true);
                  }}
                  className={styles.createEventButton}
                >
                  <Plus size={20} />
                  Create Your First Event
                </button>
              )}
            </div>
          ) : (
            <div className={`${styles.eventsContainer} ${
              viewMode === 'grid' ? styles.gridView : styles.listView
            }`}>
              <AnimatePresence>
                {filteredEvents.map((event, index) => {
                  const Icon = event.icon || categories.find(c => c.key === event.category)?.icon || Calendar;
                  return (
                    <motion.div
                      key={event.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ delay: index * 0.05 }}
                      className={`${styles.eventCard} ${
                        event.isFeatured ? styles.featuredCard : ''
                      } ${!isUpcoming(event.date) ? styles.pastCard : ''}`}
                      onClick={() => setSelectedEvent(event)}
                    >
                      {/* Featured Badge */}
                      {event.isFeatured && (
                        <div className={styles.featuredBadge}>
                          <Sparkles size={14} />
                          Featured Event
                        </div>
                      )}

                      {/* Past Event Badge */}
                      {!isUpcoming(event.date) && (
                        <div className={styles.pastBadge}>
                          <Calendar size={14} />
                          Past Event
                        </div>
                      )}

                      {/* Card Header */}
                      <div className={styles.cardHeader}>
                        <div className={styles.cardCategory}>
                          <div className={styles.categoryIconWrapper}>
                            <Icon size={20} />
                          </div>
                          <span className={styles.categoryName}>
                            {categories.find(c => c.key === event.category)?.label}
                          </span>
                          <span className={styles.timeIndicator}>
                            {getTimeUntilEvent(event.date)}
                          </span>
                        </div>
                        <div className={styles.cardActions}>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFavorite(event.id);
                            }}
                            className={`${styles.iconButton} ${styles.favoriteButton}`}
                            title={favorites[event.id] ? 'Remove from favorites' : 'Add to favorites'}
                          >
                            <Heart
                              size={20}
                              className={favorites[event.id] ? styles.favoriteActive : ''}
                              fill={favorites[event.id] ? 'currentColor' : 'none'}
                            />
                          </button>
                          
                          <div className={styles.shareWrapper} ref={shareRef}>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setShowShareOptions(showShareOptions === event.id ? null : event.id);
                              }}
                              className={`${styles.iconButton} ${styles.shareButton}`}
                              title="Share event"
                            >
                              <Share2 size={20} />
                            </button>
                            
                            {showShareOptions === event.id && (
                              <div className={styles.shareDropdown}>
                                <button onClick={() => shareEvent(event, 'copy')}>
                                  <Copy size={16} />
                                  Copy Link
                                </button>
                                <button onClick={() => shareEvent(event, 'whatsapp')}>
                                  <MessageCircle size={16} />
                                  WhatsApp
                                </button>
                                <button onClick={() => shareEvent(event, 'facebook')}>
                                  <Users size={16} />
                                  Facebook
                                </button>
                                <button onClick={() => shareEvent(event)}>
                                  <Share2 size={16} />
                                  Share
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Card Content */}
                      <div className={styles.cardContent}>
                        <div className={styles.eventImage}>
                          <div className={styles.imagePlaceholder}>
                            {event.image}
                          </div>
                          <div className={styles.eventStatus}>
                            {isUpcoming(event.date) ? (
                              <span className={styles.upcomingStatus}>
                                <Clock size={14} />
                                Upcoming
                              </span>
                            ) : (
                              <span className={styles.pastStatus}>
                                <Calendar size={14} />
                                Completed
                              </span>
                            )}
                          </div>
                        </div>

                        <div className={styles.eventDetails}>
                          <h3 className={styles.eventTitle}>{event.title}</h3>
                          <p className={styles.eventDescription}>
                            {event.description}
                          </p>

                          <div className={styles.eventMeta}>
                            <div className={styles.metaItem}>
                              <Calendar size={16} />
                              <span>{formatDate(event.date)} • {event.time}</span>
                            </div>
                            <div className={styles.metaItem}>
                              <MapPin size={16} />
                              <span>{event.location}</span>
                            </div>
                            <div className={styles.metaItem}>
                              <User size={16} />
                              <span>Hosted by {event.organizer}</span>
                            </div>
                            {event.duration && (
                              <div className={styles.metaItem}>
                                <Clock size={16} />
                                <span>{event.duration}</span>
                              </div>
                            )}
                          </div>

                          {/* Capacity Bar */}
                          {event.maxAttendees && (
                            <div className={styles.capacitySection}>
                              <div className={styles.capacityHeader}>
                                <span>Event Capacity</span>
                                <span className={styles.capacityText}>
                                  {getEventCapacity(event)}
                                </span>
                              </div>
                              <div className={styles.capacityBar}>
                                <div 
                                  className={styles.capacityFill}
                                  style={{ 
                                    width: `${event.capacityPercentage || 0}%`,
                                    backgroundColor: getCapacityColor(event.capacityPercentage || 0)
                                  }}
                                ></div>
                              </div>
                            </div>
                          )}

                          {/* Tags */}
                          {event.tags && event.tags.length > 0 && (
                            <div className={styles.eventTags}>
                              {event.tags.slice(0, 4).map((tag, index) => (
                                <span key={index} className={styles.tag}>
                                  #{tag}
                                </span>
                              ))}
                              {event.tags.length > 4 && (
                                <span className={styles.moreTags}>
                                  +{event.tags.length - 4} more
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Card Footer */}
                      <div className={styles.cardFooter}>
                        <div className={styles.eventActions}>
                          {isUpcoming(event.date) ? (
                            <>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRsvp(event.id, event);
                                }}
                                className={`${styles.rsvpButton} ${
                                  rsvpStatus[event.id] === 'going' ? styles.goingButton : ''
                                }`}
                              >
                                {rsvpStatus[event.id] === 'going' ? (
                                  <>
                                    <CheckCircle size={18} />
                                    Confirmed
                                  </>
                                ) : (
                                  'RSVP Now'
                                )}
                              </button>
                              
                              <div className={styles.secondaryActions}>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    generateQRCode(event.id);
                                  }}
                                  className={styles.iconAction}
                                  title="QR Code"
                                >
                                  <QrCode size={18} />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    copyEventLink(event.id);
                                  }}
                                  className={styles.iconAction}
                                  title={copiedEventId === event.id ? 'Copied!' : 'Copy Link'}
                                >
                                  {copiedEventId === event.id ? (
                                    <Check size={18} />
                                  ) : (
                                    <Copy size={18} />
                                  )}
                                </button>
                              </div>
                            </>
                          ) : (
                            <button className={styles.watchButton}>
                              <Video size={18} />
                              Watch Recording
                            </button>
                          )}

                          {/* Admin Actions */}
                          {currentUser?.role === 'admin' && (
                            <div className={styles.adminActions}>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEdit(event);
                                }}
                                className={styles.editButton}
                                title="Edit Event"
                              >
                                <Edit size={16} />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setShowDeleteConfirm(event.id);
                                }}
                                className={styles.deleteButton}
                                title="Delete Event"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </main>

      {/* Event Detail Modal */}
      {selectedEvent && (
        <div className={styles.modalOverlay} onClick={() => setSelectedEvent(null)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 50 }}
            onClick={(e) => e.stopPropagation()}
            className={styles.modal}
          >
            <div className={styles.modalHeader}>
              <div className={styles.modalCategory}>
                <div className={styles.modalCategoryIcon}>
                  {selectedEvent.image}
                </div>
                <span>{categories.find(c => c.key === selectedEvent.category)?.label}</span>
              </div>
              <button
                onClick={() => setSelectedEvent(null)}
                className={styles.closeButton}
              >
                <X size={24} />
              </button>
            </div>

            <div className={styles.modalContent}>
              <div className={styles.modalHero}>
                <h2 className={styles.modalTitle}>{selectedEvent.title}</h2>
                <div className={styles.modalMeta}>
                  <div className={styles.modalMetaItem}>
                    <Calendar size={20} />
                    <div>
                      <strong>Date & Time</strong>
                      <p>{formatDate(selectedEvent.date)} • {selectedEvent.time} - {selectedEvent.endTime}</p>
                    </div>
                  </div>
                  <div className={styles.modalMetaItem}>
                    <MapPin size={20} />
                    <div>
                      <strong>Location</strong>
                      <p>{selectedEvent.location}</p>
                    </div>
                  </div>
                  <div className={styles.modalMetaItem}>
                    <User size={20} />
                    <div>
                      <strong>Organizer</strong>
                      <p>{selectedEvent.organizer}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className={styles.modalBody}>
                <div className={styles.modalSection}>
                  <h3 className={styles.modalSectionTitle}>Event Description</h3>
                  <p className={styles.modalDescription}>{selectedEvent.description}</p>
                </div>

                <div className={styles.modalGrid}>
                  <div className={styles.modalCard}>
                    <h4 className={styles.modalCardTitle}>
                      <Users size={20} />
                      Event Details
                    </h4>
                    <div className={styles.detailsList}>
                      <div className={styles.detailItem}>
                        <span className={styles.detailLabel}>Duration:</span>
                        <span className={styles.detailValue}>{selectedEvent.duration}</span>
                      </div>
                      <div className={styles.detailItem}>
                        <span className={styles.detailLabel}>Price:</span>
                        <span className={styles.detailValue}>{selectedEvent.price}</span>
                      </div>
                      <div className={styles.detailItem}>
                        <span className={styles.detailLabel}>Registration:</span>
                        <span className={styles.detailValue}>
                          {selectedEvent.registrationRequired ? 'Required' : 'Not Required'}
                        </span>
                      </div>
                      {selectedEvent.recurrence !== 'once' && (
                        <div className={styles.detailItem}>
                          <span className={styles.detailLabel}>Recurrence:</span>
                          <span className={styles.detailValue}>{selectedEvent.recurrence}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className={styles.modalCard}>
                    <h4 className={styles.modalCardTitle}>
                      <Shield size={20} />
                      Requirements
                    </h4>
                    <div className={styles.requirementsList}>
                      {selectedEvent.requirements?.map((req, index) => (
                        <div key={index} className={styles.requirementItem}>
                          <Check size={16} />
                          <span>{req}</span>
                        </div>
                      )) || (
                        <p className={styles.noRequirements}>No special requirements</p>
                      )}
                    </div>
                  </div>
                </div>

                {selectedEvent.tags && selectedEvent.tags.length > 0 && (
                  <div className={styles.modalTags}>
                    {selectedEvent.tags.map((tag, index) => (
                      <span key={index} className={styles.modalTag}>
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className={styles.modalActions}>
                  {isUpcoming(selectedEvent.date) ? (
                    <button
                      onClick={() => handleRsvp(selectedEvent.id, selectedEvent)}
                      className={`${styles.modalRsvpButton} ${
                        rsvpStatus[selectedEvent.id] === 'going' ? styles.modalGoingButton : ''
                      }`}
                    >
                      {rsvpStatus[selectedEvent.id] === 'going' ? (
                        <>
                          <CheckCircle size={24} />
                          <div>
                            <div>You're Going!</div>
                            <small>Click to cancel</small>
                          </div>
                        </>
                      ) : (
                        <>
                          <CheckCircle size={24} />
                          <div>
                            <div>RSVP Now</div>
                            <small>Confirm your attendance</small>
                          </div>
                        </>
                      )}
                    </button>
                  ) : (
                    <button className={styles.watchRecordingButton}>
                      <Video size={24} />
                      <div>
                        <div>Watch Recording</div>
                        <small>Available now</small>
                      </div>
                    </button>
                  )}

                  <div className={styles.modalSecondaryActions}>
                    <button
                      onClick={() => shareEvent(selectedEvent)}
                      className={styles.shareModalButton}
                    >
                      <Share2 size={20} />
                      Share
                    </button>
                    <button
                      onClick={() => generateQRCode(selectedEvent.id)}
                      className={styles.qrModalButton}
                    >
                      <QrCode size={20} />
                      QR Code
                    </button>
                    <button
                      onClick={() => copyEventLink(selectedEvent.id)}
                      className={styles.copyModalButton}
                    >
                      {copiedEventId === selectedEvent.id ? (
                        <Check size={20} />
                      ) : (
                        <Copy size={20} />
                      )}
                      Copy Link
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Event Form Modal (Admin Only) */}
      {showEventForm && currentUser?.role === 'admin' && (
        <div className={styles.modalOverlay} onClick={() => setShowEventForm(false)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
            className={styles.formModal}
          >
            <div className={styles.modalHeader}>
              <h2>
                {editingEvent ? (
                  <>
                    <Edit size={24} />
                    Edit Event
                  </>
                ) : (
                  <>
                    <Plus size={24} />
                    Create New Event
                  </>
                )}
              </h2>
              <button onClick={() => setShowEventForm(false)} className={styles.closeButton}>
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.formSections}>
                {/* Basic Information */}
                <div className={styles.formSection}>
                  <h3 className={styles.formSectionTitle}>
                    <Calendar size={20} />
                    Basic Information
                  </h3>
                  <div className={styles.formGrid}>
                    <div className={styles.formGroup}>
                      <label>Event Title *</label>
                      <input
                        type="text"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        placeholder="Sunday Worship Service"
                        required
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label>Category *</label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        required
                      >
                        {categories.slice(2).map(cat => (
                          <option key={cat.key} value={cat.key}>
                            {cat.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  
                  <div className={styles.formGroup}>
                    <label>Description *</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={4}
                      placeholder="Describe your event in detail..."
                      required
                      maxLength={500}
                    />
                    <div className={styles.charCount}>
                      {formData.description.length}/500 characters
                    </div>
                  </div>
                </div>

                {/* Date & Time */}
                <div className={styles.formSection}>
                  <h3 className={styles.formSectionTitle}>
                    <Clock size={20} />
                    Date & Time
                  </h3>
                  <div className={styles.formGrid}>
                    <div className={styles.formGroup}>
                      <label>Date *</label>
                      <input
                        type="date"
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        required
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label>Start Time *</label>
                      <input
                        type="time"
                        value={formData.time}
                        onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                        required
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label>End Time</label>
                      <input
                        type="time"
                        value={formData.endTime}
                        onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label>Duration</label>
                      <input
                        type="text"
                        value={formData.duration}
                        onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                        placeholder="2 hours"
                      />
                    </div>
                  </div>
                </div>

                {/* Location & Capacity */}
                <div className={styles.formSection}>
                  <h3 className={styles.formSectionTitle}>
                    <MapPin size={20} />
                    Location & Capacity
                  </h3>
                  <div className={styles.formGrid}>
                    <div className={styles.formGroup}>
                      <label>Location *</label>
                      <input
                        type="text"
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        placeholder="Main Sanctuary"
                        required
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label>Max Capacity</label>
                      <input
                        type="number"
                        value={formData.maxAttendees}
                        onChange={(e) => setFormData({ ...formData, maxAttendees: e.target.value })}
                        placeholder="Leave empty for unlimited"
                        min="1"
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label>Organizer *</label>
                      <input
                        type="text"
                        value={formData.organizer}
                        onChange={(e) => setFormData({ ...formData, organizer: e.target.value })}
                        placeholder="Pastor John Smith"
                        required
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label>Price</label>
                      <input
                        type="text"
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        placeholder="Free"
                      />
                    </div>
                  </div>
                </div>

                {/* Additional Details */}
                <div className={styles.formSection}>
                  <h3 className={styles.formSectionTitle}>
                    <Settings size={20} />
                    Additional Details
                  </h3>
                  <div className={styles.formGrid}>
                    <div className={styles.formGroup}>
                      <label>Contact Email</label>
                      <input
                        type="email"
                        value={formData.contactEmail}
                        onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                        placeholder="contact@church.com"
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label>Contact Phone</label>
                      <input
                        type="tel"
                        value={formData.contactPhone}
                        onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                        placeholder="(555) 123-4567"
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label>Registration Link</label>
                      <input
                        type="url"
                        value={formData.registrationLink}
                        onChange={(e) => setFormData({ ...formData, registrationLink: e.target.value })}
                        placeholder="https://forms.church.com/..."
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label>Recurrence</label>
                      <select
                        value={formData.recurrence}
                        onChange={(e) => setFormData({ ...formData, recurrence: e.target.value })}
                      >
                        <option value="once">One-time event</option>
                        <option value="weekly">Weekly</option>
                        <option value="bi-weekly">Bi-weekly</option>
                        <option value="monthly">Monthly</option>
                      </select>
                    </div>
                  </div>

                  <div className={styles.formGroup}>
                    <label>Tags (comma separated)</label>
                    <input
                      type="text"
                      value={formData.tags.join(', ')}
                      onChange={(e) => setFormData({
                        ...formData,
                        tags: e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag)
                      })}
                      placeholder="worship, prayer, fellowship"
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label>Requirements (one per line)</label>
                    <textarea
                      value={formData.requirements.join('\n')}
                      onChange={(e) => setFormData({
                        ...formData,
                        requirements: e.target.value.split('\n').filter(r => r.trim())
                      })}
                      rows={3}
                      placeholder="Bring your Bible\nAll ages welcome"
                    />
                  </div>

                  {/* Admin-only features */}
                  <div className={styles.adminFeatures}>
                    <div className={styles.checkboxGroup}>
                      <label className={styles.checkboxLabel}>
                        <input
                          type="checkbox"
                          checked={formData.registrationRequired}
                          onChange={(e) => setFormData({ ...formData, registrationRequired: e.target.checked })}
                        />
                        <span className={styles.checkboxCustom}></span>
                        <span>Registration Required</span>
                      </label>
                    </div>
                    
                    <div className={styles.checkboxGroup}>
                      <label className={styles.checkboxLabel}>
                        <input
                          type="checkbox"
                          checked={formData.isFeatured}
                          onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                        />
                        <span className={styles.checkboxCustom}></span>
                        <Star size={18} />
                        <span>Mark as Featured Event</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div className={styles.formActions}>
                <button
                  type="button"
                  onClick={() => setShowEventForm(false)}
                  className={styles.cancelButton}
                >
                  Cancel
                </button>
                <button type="submit" className={styles.submitButton} disabled={isLoading}>
                  {isLoading ? 'Saving...' : editingEvent ? 'Update Event' : 'Create Event'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Delete Confirmation Modal (Admin Only) */}
      {showDeleteConfirm && currentUser?.role === 'admin' && (
        <div className={styles.modalOverlay} onClick={() => setShowDeleteConfirm(null)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
            className={styles.confirmModal}
          >
            <div className={styles.confirmIcon}>
              <Trash2 size={56} />
            </div>
            <h3>Delete Event</h3>
            <p>Are you sure you want to delete this event? This action cannot be undone and will remove all associated data.</p>
            <div className={styles.confirmActions}>
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className={styles.cancelConfirmButton}
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(showDeleteConfirm)}
                className={styles.deleteConfirmButton}
              >
                <Trash2 size={20} />
                Delete Event
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerContent}>
          <div className={styles.footerInfo}>
            <div className={styles.footerLogo}>
              <Calendar size={24} />
              <span>Church Events</span>
            </div>
            <p className={styles.footerDescription}>
              Connecting our community through meaningful gatherings and worship experiences.
            </p>
          </div>
          <div className={styles.footerStats}>
            <div className={styles.footerStat}>
              <Calendar size={18} />
              <div>
                <div className={styles.footerStatNumber}>{events.length}</div>
                <div className={styles.footerStatLabel}>Total Events</div>
              </div>
            </div>
            <div className={styles.footerStat}>
              <Users size={18} />
              <div>
                <div className={styles.footerStatNumber}>{stats.activeMembers}</div>
                <div className={styles.footerStatLabel}>Active Members</div>
              </div>
            </div>
          </div>
          <div className={styles.footerContact}>
            <h4>Need Help?</h4>
            <p>Contact our events team:</p>
            <a href="mailto:events@church.com" className={styles.footerLink}>
              <Mail size={16} />
              events@church.com
            </a>
            <a href="tel:+15551234567" className={styles.footerLink}>
              <Phone size={16} />
              (555) 123-4567
            </a>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <p>© {new Date().getFullYear()} Church Events Hub. All rights reserved.</p>
          {currentUser?.role === 'admin' && (
            <div className={styles.adminFooter}>
              <Settings size={16} />
              <span>Admin Mode Active</span>
            </div>
          )}
        </div>
      </footer>
    </div>
  );
};

export default Events;