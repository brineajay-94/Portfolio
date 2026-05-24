import React, { useState, useEffect } from 'react';
import {
  Sparkles, Bot, Terminal, Calendar, CreditCard, BookOpen, Layers, Users, 
  FolderKanban, LogIn, ExternalLink, Globe, Phone, Mail, MapPin, Award, 
  CheckCircle2, ChevronRight, PlusCircle, Bookmark, ShieldAlert, FileText, 
  Send, Trash, Clock, Check, Menu, X, ArrowUpRight, CheckSquare, 
  MessageSquare, User, Briefcase, FileDown, Star, Landmark, HelpCircle
} from 'lucide-react';
import { Project, Task, Booking, Payment, Course, SharedFile, TeamMember, UserRole } from './types';
import AIWidget from './components/AIWidget';

export default function App() {
  // Navigation & Role State
  const [activeRole, setActiveRole] = useState<UserRole>('guest');
  const [activeSection, setActiveSection] = useState<string>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Core Stateful DB
  const [projectsList, setProjectsList] = useState<Project[]>([]);
  const [tasksList, setTasksList] = useState<Task[]>([]);
  const [bookingsList, setBookingsList] = useState<Booking[]>([]);
  const [paymentsList, setPaymentsList] = useState<Payment[]>([]);
  const [coursesList, setCoursesList] = useState<Course[]>([]);
  const [filesList, setFilesList] = useState<SharedFile[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [teamChats, setTeamChats] = useState<{ id: string; author: string; avatar: string; text: string; date: string }[]>([]);
  const [analytics, setAnalytics] = useState<any>({
    totalProjectsCount: 0,
    activeProjectsCount: 0,
    completedProjectsCount: 0,
    upcomingBookingsCount: 0,
    totalRevenueNPR: 0,
    totalRevenueUSD: 0,
    conversionRate: 0,
    growthPercentage: 0
  });

  // Client Dashboard Active Project Selection
  const [selectedProjectId, setSelectedProjectId] = useState<string>('p1');

  // Input States for New Actions
  const [newBookingDate, setNewBookingDate] = useState('2026-05-25');
  const [newBookingSlot, setNewBookingSlot] = useState('11:00 - 11:45');
  const [newBookingType, setNewBookingType] = useState<'consultation' | 'freelance' | 'support' | 'training'>('consultation');
  const [newBookingDesc, setNewBookingDesc] = useState('');
  const [isBookedSuccess, setIsBookedSuccess] = useState(false);

  // New Project Form (Admin)
  const [newProjTitle, setNewProjTitle] = useState('');
  const [newProjClient, setNewProjClient] = useState('');
  const [newProjDesc, setNewProjDesc] = useState('');
  const [newProjDeadline, setNewProjDeadline] = useState('2026-08-31');
  const [newProjTech, setNewProjTech] = useState('');

  // Local Task Input
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskAssigned, setNewTaskAssigned] = useState('Ajay Kafle');
  const [newTaskPriority, setNewTaskPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [newTaskProjId, setNewTaskProjId] = useState('p1');

  // Interactive Payment Dialog state
  const [paymentAmount, setPaymentAmount] = useState<number>(35000);
  const [paymentGateway, setPaymentGateway] = useState<'stripe' | 'khalti' | 'esewa' | 'paypal'>('khalti');
  const [paySuccessMsg, setPaySuccessMsg] = useState(false);

  // Team text message state
  const [chatInput, setChatInput] = useState('');

  // Portfolio Filters
  const [portfolioFilter, setPortfolioFilter] = useState<string>('All');

  // Contact client form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMsg, setContactMsg] = useState('');
  const [contactSent, setContactSent] = useState(false);

  // Current session mock user details based on activeRole
  const getSessionUser = () => {
    switch (activeRole) {
      case 'admin':
        return { name: 'Ajay Kafle', role: 'admin', email: 'ajaykafle254@gmail.com' };
      case 'team_member':
        return { name: 'Jenish Nepal', role: 'team_member', email: 'jenish.nepal@gmail.com' };
      case 'client':
        return { name: 'Nirajan Shrestha', role: 'client', email: 'nirajan@kathmandugrocer.com' };
      default:
        return { name: 'Guest Client', role: 'guest', email: 'guest@greetings.com' };
    }
  };

  const currentUser = getSessionUser();

  // Load backend variables on initialization
  const fetchAllData = async () => {
    try {
      const [projRes, taskRes, bookRes, payRes, courseRes, fileRes, teamRes, chatRes, analyticsRes] = await Promise.all([
        fetch('/api/projects'),
        fetch('/api/tasks'),
        fetch('/api/bookings'),
        fetch('/api/payments'),
        fetch('/api/courses'),
        fetch('/api/files'),
        fetch('/api/team'),
        fetch('/api/team/chats'),
        fetch('/api/analytics')
      ]);

      setProjectsList(await projRes.json());
      setTasksList(await taskRes.json());
      setBookingsList(await bookRes.json());
      setPaymentsList(await payRes.json());
      setCoursesList(await courseRes.json());
      setFilesList(await fileRes.json());
      setTeamMembers(await teamRes.json());
      setTeamChats(await chatRes.json());
      setAnalytics(await analyticsRes.json());
    } catch (err) {
      console.error('Failed to retrieve server-side portfolio data', err);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Sync section triggers when active role changes to provide optimal UI defaults
  useEffect(() => {
    if (activeRole === 'guest') {
      setActiveSection('home');
    } else {
      setActiveSection('dashboard');
    }
  }, [activeRole]);

  // Handle client-side appointment submission
  const handleAddNewBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: activeRole === 'client' ? 'c1' : 'guest_uuid',
          userName: currentUser.name,
          email: currentUser.email,
          date: newBookingDate,
          timeSlot: newBookingSlot,
          meetingType: newBookingType,
          description: newBookingDesc || 'No custom details supplied.'
        })
      });

      if (response.ok) {
        setIsBookedSuccess(true);
        setNewBookingDesc('');
        fetchAllData();
        setTimeout(() => setIsBookedSuccess(false), 5000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle addition of standard project by admin
  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjTitle || !newProjClient) return;
    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newProjTitle,
          clientId: 'client_auto_' + Date.now(),
          clientName: newProjClient,
          deadline: newProjDeadline,
          description: newProjDesc,
          techStack: newProjTech ? newProjTech.split(',').map(s => s.trim()) : ['Flutter', 'Firebase']
        })
      });
      if (response.ok) {
        setNewProjTitle('');
        setNewProjClient('');
        setNewProjDesc('');
        setNewProjTech('');
        fetchAllData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Modify task state directly in Kanban
  const updateTaskStatus = async (taskId: string, newStatus: Task['status']) => {
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (response.ok) {
        fetchAllData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Add Comment to Task
  const handleAddTaskComment = async (taskId: string, commentText: string) => {
    if (!commentText.trim()) return;
    try {
      const response = await fetch(`/api/tasks/${taskId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName: currentUser.name,
          authorAvatar: activeRole === 'admin' 
            ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
            : 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
          text: commentText
        })
      });
      if (response.ok) {
        fetchAllData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Add Project Task (Admin)
  const handleAddNewTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle) return;
    const targetProj = projectsList.find(p => p.projectId === newTaskProjId);
    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: newTaskProjId,
          projectTitle: targetProj ? targetProj.title : 'Undefined Project',
          title: newTaskTitle,
          assignedTo: newTaskAssigned,
          status: 'pending',
          priority: newTaskPriority,
          deadline: '2026-07-15'
        })
      });
      if (response.ok) {
        setNewTaskTitle('');
        fetchAllData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Simulate local payment Gateway execution
  const triggerPaymentAction = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'c1',
          userName: currentUser.name,
          projectTitle: 'E-Commerce Flutter App (Kathmandu Groceries)',
          amount: paymentAmount,
          currency: paymentGateway === 'stripe' || paymentGateway === 'paypal' ? 'USD' : 'NPR',
          status: 'completed',
          gateway: paymentGateway
        })
      });
      if (response.ok) {
        setPaySuccessMsg(true);
        fetchAllData();
        setTimeout(() => setPaySuccessMsg(false), 6000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Send internal chat in Team messaging workspace
  const handleSendTeamChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    try {
      const response = await fetch('/api/team/chats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          author: currentUser.name,
          text: chatInput,
          avatar: activeRole === 'admin' 
            ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
            : 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80'
        })
      });
      if (response.ok) {
        setChatInput('');
        fetchAllData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Simulate File drag and drop upload
  const handleSimulateFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    try {
      const response = await fetch('/api/files', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: file.name,
          size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
          uploadedBy: currentUser.name,
          uploadedRole: activeRole
        })
      });
      if (response.ok) {
        fetchAllData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Form mock email contact submission
  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSent(true);
    setContactName('');
    setContactEmail('');
    setContactMsg('');
    setTimeout(() => setContactSent(false), 5000);
  };

  return (
    <div id="elegant-platform-root" className="min-h-screen bg-[#070709] text-slate-100 selection:bg-purple-600 selection:text-white font-sans flex flex-col relative">
      
      {/* Visual background spotlights for Elegant Dark theme */}
      <div className="absolute top-0 left-0 w-full h-[600px] radial-spotlight pointer-events-none z-0"></div>
      <div className="absolute bottom-10 right-0 w-[500px] h-[500px] radial-mint-spotlight pointer-events-none z-0"></div>

      {/* MULTI-ROLE ACCENT METADATA RIBBON */}
      <div className="bg-[#111115] border-b border-white/5 py-2.5 px-4 z-10 text-xs flex flex-wrap items-center justify-between gap-3 text-slate-300">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping"></span>
          <span>Role-Based Sandbox Simulator:</span>
          <span className="text-slate-400">Currently acting as</span>
          <span className="font-semibold bg-blue-500/10 text-blue-400 px-2.5 py-0.5 rounded-md border border-blue-500/20 uppercase text-[10px]">
            {activeRole.replace('_', ' ')}
          </span>
        </div>

        {/* Dynamic Role Switcher Toggles */}
        <div id="role-selector-pills" className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-lg border border-white/5">
          <button
            onClick={() => setActiveRole('guest')}
            className={`px-3 py-1 rounded-md text-[11px] font-medium transition duration-150 ${activeRole === 'guest' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
          >
            Guest (Portfolio)
          </button>
          <button
            onClick={() => setActiveRole('client')}
            className={`px-3 py-1 rounded-md text-[11px] font-medium transition duration-150 ${activeRole === 'client' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
          >
            Client Panel
          </button>
          <button
            onClick={() => setActiveRole('team_member')}
            className={`px-3 py-1 rounded-md text-[11px] font-medium transition duration-150 ${activeRole === 'team_member' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
          >
            Team Workspace
          </button>
          <button
            onClick={() => setActiveRole('admin')}
            className={`px-3 py-1 rounded-md text-[11px] font-medium transition duration-150 ${activeRole === 'admin' ? 'bg-pink-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
          >
            Admin Dashboard
          </button>
        </div>
      </div>

      {/* CORE FRAMEWORK CONTAINER */}
      <div className="flex-1 flex flex-col lg:flex-row z-10 w-full max-w-[1600px] mx-auto overflow-hidden">
        
        {/* SIDE BAR / NAVIGATION */}
        <aside id="main-navigation-sidebar" className="w-full lg:w-72 bg-[#0e0e11] border-b lg:border-b-0 lg:border-r border-white/5 flex flex-col shrink-0">
          <div className="p-6">
            <div className="flex items-center justify-between lg:mb-8">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center font-black text-white shadow-xl shadow-blue-900/15">
                  AK
                </div>
                <div>
                  <h1 className="text-base font-bold tracking-tight text-white leading-tight">Ajay Kafle</h1>
                  <p className="text-[10px] text-blue-400 tracking-wider uppercase font-semibold">Flutter & Web Architect</p>
                </div>
              </div>
              
              {/* Mobile menu toggle */}
              <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="lg:hidden p-2 text-slate-400 hover:text-white hover:bg-slate-900 rounded-lg">
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

            {/* NAV LINKS MAPPER */}
            <nav className={`lg:flex flex-col gap-1.5 mt-6 lg:mt-0 ${mobileMenuOpen ? 'flex' : 'hidden lg:flex'}`}>
              
              {/* Guest / Public Portfolio Menu Paths */}
              {activeRole === 'guest' && (
                <>
                  <p className="text-[10px] text-slate-500 font-semibold tracking-widest uppercase mb-2 mt-4">Public Showcase</p>
                  <button
                    onClick={() => setActiveSection('home')}
                    className={`flex items-center gap-3 w-full text-left px-3 py-2.5 rounded-xl text-xs transition font-medium ${activeSection === 'home' ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
                  >
                    <Globe className="w-4 h-4" />
                    <span>Home Introductions</span>
                  </button>
                  <button
                    onClick={() => setActiveSection('portfolio')}
                    className={`flex items-center gap-3 w-full text-left px-3 py-2.5 rounded-xl text-xs transition font-medium ${activeSection === 'portfolio' ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
                  >
                    <Briefcase className="w-4 h-4" />
                    <span>Featured Portfolio</span>
                  </button>
                  <button
                    onClick={() => setActiveSection('services_pricing')}
                    className={`flex items-center gap-3 w-full text-left px-3 py-2.5 rounded-xl text-xs transition font-medium ${activeSection === 'services_pricing' ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
                  >
                    <Layers className="w-4 h-4" />
                    <span>Services & Pricing</span>
                  </button>
                  <button
                    onClick={() => setActiveSection('tutorials')}
                    className={`flex items-center gap-3 w-full text-left px-3 py-2.5 rounded-xl text-xs transition font-medium ${activeSection === 'tutorials' ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Tutorials / Masterclass</span>
                  </button>
                  <button
                    onClick={() => setActiveSection('booking')}
                    className={`flex items-center gap-3 w-full text-left px-3 py-2.5 rounded-xl text-xs transition font-medium ${activeSection === 'booking' ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Schedule Appt</span>
                  </button>
                </>
              )}

              {/* Client Center Menu Paths */}
              {activeRole === 'client' && (
                <>
                  <p className="text-[10px] text-slate-500 font-semibold tracking-widest uppercase mb-2 mt-4">Client Dashboard</p>
                  <button
                    onClick={() => setActiveSection('dashboard')}
                    className={`flex items-center gap-3 w-full text-left px-3 py-2.5 rounded-xl text-xs transition font-medium ${activeSection === 'dashboard' ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
                  >
                    <Layers className="w-4 h-4" />
                    <span>Project Overview</span>
                  </button>
                  <button
                    onClick={() => setActiveSection('payments')}
                    className={`flex items-center gap-3 w-full text-left px-3 py-2.5 rounded-xl text-xs transition font-medium ${activeSection === 'payments' ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Invoice & Pay Gates</span>
                  </button>
                  <button
                    onClick={() => setActiveSection('shared_files')}
                    className={`flex items-center gap-3 w-full text-left px-3 py-2.5 rounded-xl text-xs transition font-medium ${activeSection === 'shared_files' ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
                  >
                    <FileText className="w-4 h-4" />
                    <span>Documents Desk</span>
                  </button>
                </>
              )}

              {/* Team Workspace Menu Paths */}
              {activeRole === 'team_member' && (
                <>
                  <p className="text-[10px] text-slate-500 font-semibold tracking-widest uppercase mb-2 mt-4">Team Workspace</p>
                  <button
                    onClick={() => setActiveSection('dashboard')}
                    className={`flex items-center gap-3 w-full text-left px-3 py-2.5 rounded-xl text-xs transition font-medium ${activeSection === 'dashboard' ? 'bg-purple-600/10 text-purple-400 border border-purple-500/20' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
                  >
                    <FolderKanban className="w-4 h-4" />
                    <span>Kanban Sprint board</span>
                  </button>
                  <button
                    onClick={() => setActiveSection('team_room')}
                    className={`flex items-center gap-3 w-full text-left px-3 py-2.5 rounded-xl text-xs transition font-medium ${activeSection === 'team_room' ? 'bg-purple-600/10 text-purple-400 border border-purple-500/20' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Shared Messaging logs</span>
                  </button>
                </>
              )}

              {/* Admin Panel Actions */}
              {activeRole === 'admin' && (
                <>
                  <p className="text-[10px] text-slate-500 font-semibold tracking-widest uppercase mb-2 mt-4">Executive Dashboard</p>
                  <button
                    onClick={() => setActiveSection('dashboard')}
                    className={`flex items-center gap-3 w-full text-left px-3 py-2.5 rounded-xl text-xs transition font-medium ${activeSection === 'dashboard' ? 'bg-pink-600/10 text-pink-400 border border-pink-500/20' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
                  >
                    <Layers className="w-4 h-4" />
                    <span>Overview & Stats</span>
                  </button>
                  <button
                    onClick={() => setActiveSection('projects_admin_panel')}
                    className={`flex items-center gap-3 w-full text-left px-3 py-2.5 rounded-xl text-xs transition font-medium ${activeSection === 'projects_admin_panel' ? 'bg-pink-600/10 text-pink-400 border border-pink-500/20' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
                  >
                    <FolderKanban className="w-4 h-4" />
                    <span>Pipeline Control</span>
                  </button>
                  <button
                    onClick={() => setActiveSection('bookings_admin_panel')}
                    className={`flex items-center gap-3 w-full text-left px-3 py-2.5 rounded-xl text-xs transition font-medium ${activeSection === 'bookings_admin_panel' ? 'bg-pink-600/10 text-pink-400 border border-pink-500/20' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Customer Appts ({bookingsList.length})</span>
                  </button>
                  <button
                    onClick={() => setActiveSection('courses')}
                    className={`flex items-center gap-3 w-full text-left px-3 py-2.5 rounded-xl text-xs transition font-medium ${activeSection === 'courses' ? 'bg-pink-600/10 text-pink-400 border border-pink-500/20' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Course Curriculum</span>
                  </button>
                </>
              )}

              {/* SHARED AI INTELLIGENT COMPONENT */}
              <p className="text-[10px] text-slate-500 font-semibold tracking-widest uppercase mb-2 mt-6">Smart Utilities</p>
              <button
                onClick={() => setActiveSection('ai_advisor')}
                className={`flex items-center gap-3 w-full text-left px-3 py-2.5 rounded-xl text-xs transition font-medium ${activeSection === 'ai_advisor' ? 'bg-purple-600/15 text-purple-400 border border-purple-500/30' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
              >
                <Bot className="w-4 h-4 text-purple-400" />
                <span className="flex items-center gap-1.5">
                  Gemini Agent
                  <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse"></span>
                </span>
              </button>
            </nav>
          </div>

          {/* Premium Developer Branding Bio */}
          <div className="mt-auto p-5 border-t border-white/5 bg-slate-950/40 text-xs gap-3 flex flex-col">
            <div className="flex items-center gap-2">
              <span className="p-1 rounded bg-blue-500/10 text-blue-400 text-[10px] uppercase font-bold tracking-tight">Vite SPA</span>
              <span className="text-slate-500">•</span>
              <span className="text-slate-400">Node JS server</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">Designed matching Material 3 structures & custom canvas filters for optimal eye safety.</p>
          </div>
        </aside>

        {/* CONTAINER WORK DESK */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          
          {/* TOP DYNAMIC BREADCRUMB HEADER */}
          <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-5">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                <span>Platform Framework</span>
                <span>/</span>
                <span className="capitalize">{activeRole.replace('_', ' ')} Space</span>
                <span>/</span>
                <span className="capitalize text-slate-200">{activeSection.replace('_', ' ')}</span>
              </div>
              <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
                {activeRole === 'guest' && <span>Ajay Kafle Portfolio Suite</span>}
                {activeRole === 'admin' && <span>Operational Control Deck</span>}
                {activeRole === 'client' && <span>Client Project Hub</span>}
                {activeRole === 'team_member' && <span>Collab Board Workspace</span>}
                {activeSection === 'ai_advisor' && <span className="text-purple-400 flex items-center gap-1.5"><Sparkles className="w-5 h-5" /> Gemini Artificial Intelligence Agent</span>}
              </h2>
            </div>

            {/* Simulated Live Metadata */}
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-semibold text-slate-300 font-mono">May 2026</p>
                <p className="text-[10px] text-slate-500">Kathmandu, Nepal (GMT +5:45)</p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-[#15151a] border border-white/10 flex items-center justify-center font-bold text-slate-300">
                {currentUser.name[0]}
              </div>
            </div>
          </header>

          {/* I. PUBLIC WEBSITE VIEWS (GUEST ROLE) */}
          {activeRole === 'guest' && (
            <div className="space-y-12 animate-fadeIn">
              
              {/* PAGE: HOME */}
              {activeSection === 'home' && (
                <div className="space-y-12">
                  
                  {/* Hero Layout */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-4">
                    <div className="lg:col-span-7 space-y-6">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-medium">
                        <Award className="w-3.5 h-3.5" />
                        <span>Lead Flutter & Full-Stack Architect</span>
                      </div>
                      <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
                        Formulating high performance cross-platform apps with <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">absolute precision.</span>
                      </h1>
                      <p className="text-sm md:text-base text-slate-300 leading-relaxed max-w-xl">
                        I configure highly interactive Flutter Web/Mobile apps and scalable backend servers. Specializing in advanced state management, secure payment pathways, server-side integrations, and responsive visual interfaces.
                      </p>
                      
                      <div className="flex flex-wrap items-center gap-3 pt-2">
                        <button onClick={() => setActiveSection('booking')} className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition flex items-center gap-2 shadow-lg shadow-blue-900/10">
                          <Calendar className="w-4 h-4" />
                          <span>Initiate Freelance Consultation</span>
                        </button>
                        <button onClick={() => setActiveSection('portfolio')} className="px-5 py-3 rounded-xl bg-[#121214] hover:bg-slate-800 border border-white/10 text-slate-200 text-xs font-semibold transition">
                          <span>Explore Portfolio</span>
                        </button>
                      </div>

                      {/* Brief Trust Stat Row */}
                      <div className="grid grid-cols-3 gap-4 pt-6 mt-6 border-t border-white/5 text-xs text-slate-400">
                        <div>
                          <p className="text-lg font-bold text-white">45+</p>
                          <p>Completed Apps</p>
                        </div>
                        <div>
                          <p className="text-lg font-bold text-white">99%</p>
                          <p>Customer Rating</p>
                        </div>
                        <div>
                          <p className="text-lg font-bold text-white">2.5M+</p>
                          <p>App Users</p>
                        </div>
                      </div>
                    </div>

                    <div className="lg:col-span-5 flex justify-center">
                      <div className="relative w-80 h-80">
                        {/* Decorative glass canvas ring pattern */}
                        <div className="absolute inset-0 rounded-full border-2 border-dashed border-purple-500/20 animate-spin" style={{ animationDuration: '40s' }}></div>
                        <div className="absolute inset-4 rounded-full border border-blue-500/10 animate-spin" style={{ animationDuration: '20s' }}></div>
                        
                        {/* High-contrast stylized visual developer card */}
                        <div className="absolute inset-8 rounded-3xl bg-slate-900/90 border border-white/10 shadow-2xl p-6 flex flex-col justify-between overflow-hidden">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono text-purple-400">NEPAL / DEVELOPER</span>
                            <span className="w-2.5 h-2.5 rounded-full bg-teal-500"></span>
                          </div>
                          
                          <div className="space-y-2">
                            <p className="text-xs text-slate-400 font-mono">import 'package:flutter/material.dart';</p>
                            <h3 className="text-2xl font-bold text-white tracking-tight">Ajay Kafle</h3>
                            <p className="text-xs text-slate-300 flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                              <span>Mobile, Web & Server Solutions</span>
                            </p>
                          </div>

                          <div className="pt-4 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                            <span>Status: Available</span>
                            <span className="text-blue-400">Nepal-Based</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Certifications and technologies row */}
                  <div className="glass-panel p-6 rounded-2xl border border-white/5 space-y-4">
                    <h3 className="text-xs uppercase tracking-widest text-slate-400 font-semibold text-center">Engineered with Top Industry Frameworks</h3>
                    <div className="flex flex-wrap justify-center items-center gap-8 md:gap-12 opacity-80 text-xs font-semibold text-slate-300">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded bg-blue-400"></span>
                        <span>Flutter SDK</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded bg-indigo-400"></span>
                        <span>React / TypeScript</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded bg-yellow-400"></span>
                        <span>Google Gemini AI</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded bg-orange-400"></span>
                        <span>Firebase Admin</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded bg-emerald-400"></span>
                        <span>Supabase Backend</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded bg-rose-400"></span>
                        <span>crypto/eSewa security</span>
                      </div>
                    </div>
                  </div>

                  {/* Testimonial slider simulation */}
                  <div>
                    <h3 className="text-sm font-semibold text-white mb-6 uppercase tracking-wider text-center">What client partnerships achieve</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-3">
                        <div className="flex items-center gap-1 text-yellow-500">
                          <Star className="w-4 h-4 fill-current" />
                          <Star className="w-4 h-4 fill-current" />
                          <Star className="w-4 h-4 fill-current" />
                          <Star className="w-4 h-4 fill-current" />
                          <Star className="w-4 h-4 fill-current" />
                        </div>
                        <p className="text-xs text-slate-300 italic">"Ajay delivered the grocery delivery platform on budget, with Khalti payment and order updates working directly. The dashboard layout is so clean!"</p>
                        <div className="text-xs">
                          <p className="font-semibold text-white">Nirajan Shrestha</p>
                          <p className="text-[10px] text-slate-500">Founder, Kathmandu Grocer</p>
                        </div>
                      </div>

                      <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-3">
                        <div className="flex items-center gap-1 text-yellow-500">
                          <Star className="w-4 h-4 fill-current" />
                          <Star className="w-4 h-4 fill-current" />
                          <Star className="w-4 h-4 fill-current" />
                          <Star className="w-4 h-4 fill-current" />
                          <Star className="w-4 h-4 fill-current" />
                        </div>
                        <p className="text-xs text-slate-300 italic">"Excellent understanding of Firebase backend structures and responsive web views. He handled the continuous delivery setup gracefully."</p>
                        <div className="text-xs">
                          <p className="font-semibold text-white">Aria Thapa</p>
                          <p className="text-[10px] text-slate-500">Tech Lead, RealEstate Nepal</p>
                        </div>
                      </div>

                      <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-3">
                        <div className="flex items-center gap-1 text-yellow-500">
                          <Star className="w-4 h-4 fill-current" />
                          <Star className="w-4 h-4 fill-current" />
                          <Star className="w-4 h-4 fill-current" />
                          <Star className="w-4 h-4 fill-current" />
                          <Star className="w-4 h-4 fill-current" />
                        </div>
                        <p className="text-xs text-slate-300 italic">"We partnered to integrate Gemini API key triggers with our Flutter Web applications. He was helpful, technical, and responsive."</p>
                        <div className="text-xs">
                          <p className="font-semibold text-white">Devon Miller</p>
                          <p className="text-[10px] text-slate-500">Operations, GreenGrid SaaS</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Contact form block */}
                  <div className="glass-panel p-6 rounded-2xl border border-white/5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div>
                        <h3 className="text-lg font-bold text-white mb-2">Initiate Contact</h3>
                        <p className="text-xs text-slate-400 mb-6 font-medium leading-relaxed">
                          Whether it is a custom mobile framework, e-commerce project layout, payment processors, or API systems, reach out for quick responses.
                        </p>
                        
                        <div className="space-y-4 text-xs text-slate-300 pl-1">
                          <div className="flex items-center gap-3">
                            <Mail className="w-4 h-4 text-blue-400" />
                            <span>ajaykafle254@gmail.com</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <Phone className="w-4 h-4 text-blue-400" />
                            <span>+977 980-0000000</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <MapPin className="w-4 h-4 text-blue-400" />
                            <span>Koteshwor, Kathmandu, Nepal</span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <form onSubmit={handleContactSubmit} className="space-y-4">
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Your Name</label>
                              <input
                                type="text"
                                required
                                value={contactName}
                                onChange={(e) => setContactName(e.target.value)}
                                className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white uppercase focus:border-blue-500 outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Your Email</label>
                              <input
                                type="email"
                                required
                                value={contactEmail}
                                onChange={(e) => setContactEmail(e.target.value)}
                                className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-blue-500 outline-none"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Message Description</label>
                            <textarea
                              required
                              rows={3}
                              value={contactMsg}
                              onChange={(e) => setContactMsg(e.target.value)}
                              className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-blue-500 outline-none"
                            ></textarea>
                          </div>
                          
                          <button type="submit" className="w-full py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 rounded-xl text-xs font-semibold text-white tracking-wide transition">
                            Send Secure Message
                          </button>
                          
                          {contactSent && (
                            <div className="p-3 bg-teal-500/10 border border-teal-500/20 rounded-xl text-teal-400 text-xs text-center">
                              ✓ Thank you! Your message estimation was cached in server simulation logs.
                            </div>
                          )}
                        </form>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* PAGE: PORTFOLIO */}
              {activeSection === 'portfolio' && (
                <div className="space-y-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-bold text-white">Developer Project Portfolio</h3>
                      <p className="text-xs text-slate-400">Filter based on target execution language and tools</p>
                    </div>

                    {/* Filter controllers */}
                    <div id="portfolio-filters" className="flex flex-wrap gap-2">
                      {['All', 'Flutter', 'Web', 'Firebase', 'eSewa'].map((filter) => (
                        <button
                          key={filter}
                          onClick={() => setPortfolioFilter(filter)}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition duration-150 ${portfolioFilter === filter ? 'bg-blue-600 text-white' : 'bg-[#121214] border border-white/5 text-slate-400 hover:text-slate-200'}`}
                        >
                          {filter}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Portfolio Grid Layout */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {projectsList
                      .filter((p) => {
                        if (portfolioFilter === 'All') return true;
                        return p.techStack.some(t => t.toLowerCase().includes(portfolioFilter.toLowerCase()));
                      })
                      .map((proj) => (
                        <div key={proj.projectId} className="glass-panel p-5 rounded-2xl border border-white/5 space-y-4 hover:border-blue-500/30 transition flex flex-col justify-between h-72">
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-mono font-semibold bg-white/5 text-blue-400 px-2 py-0.5 rounded-md">
                                {proj.projectId.toUpperCase()}
                              </span>
                              <span className="text-[10px] uppercase font-bold text-teal-400 flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-teal-500"></span>
                                {proj.status}
                              </span>
                            </div>
                            
                            <h4 className="text-sm font-bold text-white leading-tight">{proj.title}</h4>
                            <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed font-normal">{proj.description}</p>
                          </div>

                          <div className="pt-4 border-t border-white/5">
                            {/* Tech pills */}
                            <div className="flex flex-wrap gap-1.5 mb-3">
                              {proj.techStack.map((tech, idx) => (
                                <span key={idx} className="text-[9px] bg-slate-900 text-slate-300 border border-white/5 px-2 py-0.5 rounded">
                                  {tech}
                                </span>
                              ))}
                            </div>
                            
                            <div className="flex items-center justify-between text-xs text-blue-400">
                              <span className="text-[10px] text-slate-500 font-mono">Due: {proj.deadline}</span>
                              <a href="#" className="flex items-center gap-1 font-semibold hover:underline">
                                <span>Preview code</span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* PAGE: SERVICES & PRICING */}
              {activeSection === 'services_pricing' && (
                <div className="space-y-8">
                  <div>
                    <h3 className="text-lg font-bold text-white text-center">Engineered Service Modules</h3>
                    <p className="text-xs text-slate-400 text-center mt-1">High fidelity solutions priced logically for SME businesses and developers</p>
                  </div>

                  {/* Modern grid service specs */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center font-bold text-sm">F</div>
                      <h4 className="text-xs uppercase tracking-wider font-semibold text-white">Flutter Native UI</h4>
                      <p className="text-[11px] text-slate-400 leading-relaxed">Cross-platform development for high velocity production starts. Designed utilizing clean bloc, state notifier, and responsive layouts.</p>
                    </div>

                    <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-3">
                      <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold text-sm">W</div>
                      <h4 className="text-xs uppercase tracking-wider font-semibold text-white">Full-Stack Web App</h4>
                      <p className="text-[11px] text-slate-400 leading-relaxed">Integrated dashboards built on React 19 and custom Express servers. Fully configured with analytics pipelines, PDF exports, and charts.</p>
                    </div>

                    <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-3">
                      <div className="w-8 h-8 rounded-lg bg-yellow-500/10 text-yellow-500 flex items-center justify-center font-bold text-sm">A</div>
                      <h4 className="text-xs uppercase tracking-wider font-semibold text-white">Intelligent AI Engines</h4>
                      <p className="text-[11px] text-slate-400 leading-relaxed">Leveraging the latest Gemini models server-side safely to automate estimate generation, client intake responses, and proposals.</p>
                    </div>

                    <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-3">
                      <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-400 flex items-center justify-center font-bold text-sm">K</div>
                      <h4 className="text-xs uppercase tracking-wider font-semibold text-white">Local Gateway APIs</h4>
                      <p className="text-[11px] text-slate-400 leading-relaxed">Secure integration of Nepali payment aggregators like eSewa and Khalti using strict backend checksum verification hashes.</p>
                    </div>
                  </div>

                  {/* Pricing Tiers Plan */}
                  <div className="mt-8 space-y-6">
                    <h3 className="text-sm uppercase tracking-widest text-slate-400 font-bold text-center">Project Plan Models</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
                      {/* Standard tier */}
                      <div className="glass-panel p-6 rounded-2xl border border-white/5 space-y-6 flex flex-col justify-between">
                        <div className="space-y-4">
                          <p className="text-xs uppercase tracking-widest font-bold text-slate-400">Micro App Startup</p>
                          <h2 className="text-3xl font-bold text-white tracking-widest font-mono">NPR 45,000+</h2>
                          <p className="text-xs text-slate-400 leading-relaxed">Best suited for local cafes or single grocery outlets looking to launch a fast web display app.</p>
                          <ul className="text-xs space-y-2 text-slate-300">
                            <li className="flex items-center gap-2">✓ 1-Screen Flutter Web mockup</li>
                            <li className="flex items-center gap-2">✓ Local storage storage</li>
                            <li className="flex items-center gap-2">✓ Google Map simple coordinates</li>
                          </ul>
                        </div>
                        <button onClick={() => setActiveSection('booking')} className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 font-semibold rounded-xl transition">
                          Book discovery discussion
                        </button>
                      </div>

                      {/* Professional Tier */}
                      <div className="glass-panel p-6 rounded-2xl border border-indigo-500/30 bg-indigo-950/10 space-y-6 flex flex-col justify-between relative shadow-xl">
                        <span className="absolute top-0 right-6 translate-y-[-50%] bg-indigo-600 text-white text-[9px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded-full">POPULAR CHOICE</span>
                        <div className="space-y-4">
                          <p className="text-xs uppercase tracking-widest font-bold text-indigo-400">Interactive SaaS Platform</p>
                          <h2 className="text-3xl font-bold text-white tracking-widest font-mono">NPR 120,000+</h2>
                          <p className="text-xs text-slate-300 leading-relaxed font-normal">Highly interactive, full scale development for retail, real estate, or payment companies.</p>
                          <ul className="text-xs space-y-2 text-slate-200">
                            <li className="flex items-center gap-2">✓ Up to 8 high-contrast screens</li>
                            <li className="flex items-center gap-2">✓ eSewa / Khalti Secure integrations</li>
                            <li className="flex items-center gap-2">✓ Real-time Firebase Cloud Storage</li>
                            <li className="flex items-center gap-2">✓ Advanced technical SEO optimization</li>
                          </ul>
                        </div>
                        <button onClick={() => setActiveSection('booking')} className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-xs text-white font-bold rounded-xl transition shadow">
                          Get secure contract started
                        </button>
                      </div>

                      {/* AI-Powered Platform Tier */}
                      <div className="glass-panel p-6 rounded-2xl border border-white/5 space-y-6 flex flex-col justify-between">
                        <div className="space-y-4">
                          <p className="text-xs uppercase tracking-widest font-bold text-slate-400">AI Enabled Enterprise</p>
                          <h2 className="text-3xl font-bold text-white tracking-widest font-mono">NPR 250,000+</h2>
                          <p className="text-xs text-slate-400 leading-relaxed">Scale enterprise frameworks with integrated Gemini smart chat, and multi-user team pipelines.</p>
                          <ul className="text-xs space-y-2 text-slate-300">
                            <li className="flex items-center gap-2">✓ Complete Custom dashboard layout</li>
                            <li className="flex items-center gap-2">✓ Gemini API model embeddings</li>
                            <li className="flex items-center gap-2">✓ Automated payments generation</li>
                            <li className="flex items-center gap-2">✓ Secure multi-role authority system</li>
                          </ul>
                        </div>
                        <button onClick={() => setActiveSection('booking')} className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 font-semibold rounded-xl transition">
                          Discuss complete enterprise solution
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* PAGE: TUTORIALS / APPS */}
              {activeSection === 'tutorials' && (
                <div className="space-y-6 animate-fadeIn">
                  <div>
                    <h3 className="text-base font-bold text-white">Flutter & Web Architecture Course Modules</h3>
                    <p className="text-xs text-slate-400 mt-1">Enhance development competencies using clean stateful modules and modern structures.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {coursesList.map((course) => (
                      <div key={course.courseId} className="glass-panel rounded-2xl border border-white/5 overflow-hidden flex flex-col">
                        <img src={course.thumbnail} alt={course.title} className="w-full h-40 object-cover opacity-75" />
                        
                        <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] uppercase tracking-wide font-bold text-blue-400">{course.category}</span>
                              <span className="text-[10px] text-slate-500 font-mono font-semibold">{course.duration}</span>
                            </div>
                            <h4 className="text-sm font-bold text-white leading-snug">{course.title}</h4>
                            <p className="text-xs text-slate-400 leading-relaxed">{course.description}</p>
                          </div>

                          <div className="space-y-3 pt-4 border-t border-white/5 text-xs text-slate-300">
                            <div className="flex justify-between items-center text-[11px]">
                              <span>Lessons Included ({course.lessonsCount})</span>
                              <span className="text-blue-400 font-semibold">{course.progress}% Completed</span>
                            </div>

                            <div className="w-full bg-slate-900 border border-white/5 h-2 rounded-full overflow-hidden">
                              <div className="bg-blue-500 h-full rounded-full transition-all duration-300" style={{ width: `${course.progress}%` }}></div>
                            </div>
                            
                            <div className="space-y-1.5 pt-2">
                              {course.lessons.slice(0, 3).map((lesson, idx) => (
                                <div key={lesson.id} className="flex items-center justify-between p-2 rounded bg-slate-950/40 border border-white/5 text-[11px]">
                                  <span className="flex items-center gap-1.5 truncate">
                                    {lesson.isCompleted ? <CheckCircle2 className="w-3.5 h-3.5 text-teal-400 shrink-0" /> : <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />}
                                    <span className="truncate">{lesson.title}</span>
                                  </span>
                                  <span className="text-slate-500 font-mono text-[9px] shrink-0">{lesson.duration}</span>
                                </div>
                              ))}
                              {course.lessonsCount > 3 && (
                                <p className="text-[10px] text-slate-500 italic text-right">+ {course.lessonsCount - 3} more technical chapters</p>
                              )}
                            </div>
                          </div>
                          
                          <button onClick={() => alert('Register as Client to access complete enterprise masterclass exercises!')} className="w-full py-2 bg-blue-600/10 text-blue-400 hover:bg-blue-600 hover:text-white transition duration-200 border border-blue-500/15 text-xs font-semibold rounded-xl">
                            Register & Access Course
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* PAGE: BOOKING SLOTS */}
              {activeSection === 'booking' && (
                <div className="max-w-2xl mx-auto glass-panel p-6 rounded-2xl border border-white/5 space-y-6">
                  <div className="text-center">
                    <h3 className="text-base font-bold text-white">Interactive Booking Scheduler</h3>
                    <p className="text-xs text-slate-400 mt-1">Schedule dynamic Google Meet or Zoom consultations regarding freelance app estimates.</p>
                  </div>

                  <form onSubmit={handleAddNewBooking} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Target Appointment Date</label>
                        <input
                          type="date"
                          value={newBookingDate}
                          onChange={(e) => setNewBookingDate(e.target.value)}
                          className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-blue-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Select Available Time Slot</label>
                        <select
                          value={newBookingSlot}
                          onChange={(e) => setNewBookingSlot(e.target.value)}
                          className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-blue-500 outline-none"
                        >
                          <option value="09:00 - 09:45">09:00 AM - 09:45 AM</option>
                          <option value="11:00 - 11:45">11:00 AM - 11:45 AM</option>
                          <option value="14:00 - 14:45">02:00 PM - 02:45 PM</option>
                          <option value="16:00 - 16:45">04:00 PM - 04:45 PM</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Meeting Consultant Type</label>
                        <select
                          value={newBookingType}
                          onChange={(e) => setNewBookingType(e.target.value as any)}
                          className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-blue-500 outline-none"
                        >
                          <option value="consultation">Initial Idea Consultation</option>
                          <option value="freelance">Freelance/Project Scoping</option>
                          <option value="support">Active Code Support</option>
                          <option value="training">Flutter Developer Training</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Customer Email</label>
                        <input
                          type="email"
                          disabled
                          placeholder={currentUser.email}
                          className="w-full bg-slate-900 border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-500 cursor-not-allowed uppercase"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Project description & notes</label>
                      <textarea
                        rows={3}
                        value={newBookingDesc}
                        onChange={(e) => setNewBookingDesc(e.target.value)}
                        placeholder="Brief overview of Flutter features or payment gateway triggers desired..."
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-blue-500 outline-none"
                      ></textarea>
                    </div>

                    <button type="submit" className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition shadow">
                      Secure Instant Invitation
                    </button>

                    {isBookedSuccess && (
                      <div className="p-3 bg-teal-500/10 border border-teal-500/20 rounded-xl text-teal-400 text-xs text-center font-medium">
                        ✓ Appointment booked in sandbox simulation! Check "Admin Panel" or client meeting logs to inspect your confirmation.
                      </div>
                    )}
                  </form>
                </div>
              )}
            </div>
          )}

          {/* II. ADMIN DASHBOARD VIEW (ADMIN ROLE) */}
          {activeRole === 'admin' && (
            <div className="space-y-6 animate-fadeIn">
              
              {/* PAGE: ADMIN OVERVIEW */}
              {activeSection === 'dashboard' && (
                <div className="space-y-6">
                  {/* Analytic Indicator Row */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                      <p className="text-[10px] text-slate-500 font-bold uppercase">Total Pipeline Projects</p>
                      <h3 className="text-xl md:text-2xl font-bold text-white mt-1 font-mono">{analytics.totalProjectsCount}</h3>
                      <p className="text-[10px] text-teal-400 mt-1">✓ Active tracking synced</p>
                    </div>

                    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                      <p className="text-[10px] text-slate-500 font-bold uppercase">Aggregated NPR Cashflow</p>
                      <h3 className="text-xl md:text-2xl font-bold text-teal-400 mt-1 font-mono">NPR {analytics.totalRevenueNPR?.toLocaleString()}</h3>
                      <p className="text-[10px] text-teal-500 mt-1">✓ Verified transactions</p>
                    </div>

                    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                      <p className="text-[10px] text-slate-500 font-bold uppercase">USD Invoice Receipts</p>
                      <h3 className="text-xl md:text-2xl font-bold text-indigo-400 mt-1 font-mono">${analytics.totalRevenueUSD}</h3>
                      <p className="text-[10px] text-slate-500 mt-1">Stripe, PayPal sync</p>
                    </div>

                    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                      <p className="text-[10px] text-slate-500 font-bold uppercase">Lead Conversion Growth</p>
                      <h3 className="text-xl md:text-2xl font-bold text-pink-400 mt-1 font-mono">+{analytics.growthPercentage}%</h3>
                      <p className="text-[10px] text-pink-400 mt-1">Last 30-day analytics</p>
                    </div>
                  </div>

                  {/* Operational Layout */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Project Pipeline List */}
                    <div className="lg:col-span-2 glass-panel p-5 rounded-2xl border border-white/5 space-y-4">
                      <h3 className="text-xs uppercase tracking-wider text-slate-400 font-bold">Client Project Control Pipeline</h3>
                      
                      <div className="space-y-3">
                        {projectsList.map((project) => (
                          <div key={project.projectId} className="p-4 rounded-xl bg-slate-900 border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                              <h4 className="text-xs font-bold text-white uppercase">{project.title}</h4>
                              <p className="text-[10px] text-slate-400 mt-0.5">Client: {project.clientName} | Deadline: {project.deadline}</p>
                            </div>
                            
                            <div className="flex items-center gap-3">
                              <div className="text-right">
                                <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded ${
                                  project.status === 'completed' ? 'bg-teal-500/10 text-teal-400' :
                                  project.status === 'review' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-blue-500/10 text-blue-400'
                                }`}>
                                  {project.status}
                                </span>
                                <p className="text-[10px] font-mono text-slate-400 mt-1 font-semibold">{project.progress}% completed</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Quick Payment Log Inspector */}
                    <div className="glass-panel p-5 rounded-2xl border border-white/5 space-y-4">
                      <h3 className="text-xs uppercase tracking-wider text-slate-400 font-bold">Global Received Payments</h3>
                      
                      <div className="space-y-3">
                        {paymentsList.map((pay) => (
                          <div key={pay.paymentId} className="p-3 rounded-lg bg-slate-950/50 border border-white/5 flex items-center justify-between text-xs">
                            <div>
                              <p className="font-semibold text-white">{pay.userName}</p>
                              <p className="text-[10px] text-slate-500">{pay.gateway.toUpperCase()} • {pay.date}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-mono font-bold text-teal-400">{pay.amount} {pay.currency}</p>
                              <span className="text-[8px] bg-teal-500/10 text-teal-400 px-1 py-0.5 rounded font-mono uppercase">COMPLETED</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* PAGE: PIPELINE MANAGEMENT */}
              {activeSection === 'projects_admin_panel' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Create project card form */}
                  <div className="glass-panel p-5 rounded-2xl border border-white/5 space-y-4">
                    <h3 className="text-xs font-bold text-purple-400 uppercase tracking-widest flex items-center gap-1.5">
                      <PlusCircle className="w-4 h-4" />
                      Add Brand New Active Project
                    </h3>
                    
                    <form onSubmit={handleCreateProject} className="space-y-3 text-xs">
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase mb-1 font-bold">Project / App Title</label>
                        <input
                          type="text"
                          required
                          value={newProjTitle}
                          onChange={(e) => setNewProjTitle(e.target.value)}
                          placeholder="e.g. Kathmandu Transport Rider app"
                          className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white outline-none focus:border-purple-500"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] text-slate-400 uppercase mb-1 font-bold">Client Name/Company</label>
                          <input
                            type="text"
                            required
                            value={newProjClient}
                            onChange={(e) => setNewProjClient(e.target.value)}
                            className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white outline-none focus:border-purple-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-400 uppercase mb-1 font-bold">Target Deadline</label>
                          <input
                            type="date"
                            value={newProjDeadline}
                            onChange={(e) => setNewProjDeadline(e.target.value)}
                            className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] text-slate-400 uppercase mb-1 font-bold">Tech Stack (comma separated)</label>
                          <input
                            type="text"
                            value={newProjTech}
                            onChange={(e) => setNewProjTech(e.target.value)}
                            placeholder="Flutter, Riverpod, Khalti"
                            className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white outline-none focus:border-purple-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-400 uppercase mb-1 font-bold">Initial Milestone Cost (NPR)</label>
                          <input
                            type="number"
                            placeholder="95000"
                            className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase mb-1 font-bold">App specification overview</label>
                        <textarea
                          rows={3}
                          value={newProjDesc}
                          onChange={(e) => setNewProjDesc(e.target.value)}
                          placeholder="Provide the exact target objectives..."
                          className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white outline-none focus:border-purple-500"
                        ></textarea>
                      </div>

                      <button type="submit" className="w-full py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl transition shadow">
                        Instantiate Project Record
                      </button>
                    </form>
                  </div>

                  {/* Add task card form */}
                  <div className="glass-panel p-5 rounded-2xl border border-white/5 space-y-4">
                    <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-1.5">
                      <CheckSquare className="w-4 h-4" />
                      Add Project Specific Task
                    </h3>

                    <form onSubmit={handleAddNewTask} className="space-y-3 text-xs">
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase mb-1 font-bold">Select Parent Project</label>
                        <select
                          value={newTaskProjId}
                          onChange={(e) => setNewTaskProjId(e.target.value)}
                          className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white outline-none"
                        >
                          {projectsList.map((p) => (
                            <option key={p.projectId} value={p.projectId}>{p.title}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase mb-1 font-bold">Task Objective Description</label>
                        <input
                          type="text"
                          required
                          value={newTaskTitle}
                          onChange={(e) => setNewTaskTitle(e.target.value)}
                          placeholder="e.g. Set up sandbox routing parameters"
                          className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white outline-none focus:border-indigo-500"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] text-slate-400 uppercase mb-1 font-bold">Assignee Developer</label>
                          <select
                            value={newTaskAssigned}
                            onChange={(e) => setNewTaskAssigned(e.target.value)}
                            className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white outline-none"
                          >
                            <option value="Ajay Kafle">Ajay Kafle (Lead)</option>
                            <option value="Jenish Nepal">Jenish Nepal (Design)</option>
                            <option value="Alka Shrestha">Alka Shrestha (QA)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-400 uppercase mb-1 font-bold">Task Priority State</label>
                          <select
                            value={newTaskPriority}
                            onChange={(e) => setNewTaskPriority(e.target.value as any)}
                            className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white outline-none"
                          >
                            <option value="high">High priority</option>
                            <option value="medium">Medium priority</option>
                            <option value="low">Low priority</option>
                          </select>
                        </div>
                      </div>

                      <button type="submit" className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition shadow">
                        Formulate and Assign Task
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* PAGE: BOOKING ADMIN */}
              {activeSection === 'bookings_admin_panel' && (
                <div className="glass-panel p-5 rounded-2xl border border-white/5 space-y-4">
                  <h3 className="text-xs uppercase tracking-wider text-slate-400 font-bold mb-4">Users Time-Slot Bookings</h3>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-300">
                      <thead className="bg-slate-900 text-[10px] uppercase font-bold text-slate-400">
                        <tr>
                          <th className="p-3">Customer</th>
                          <th className="p-3">Date/Time</th>
                          <th className="p-3">Consultant Category</th>
                          <th className="p-3">Specifications Dialed</th>
                          <th className="p-3">Virtual Zoom/Meet Link</th>
                          <th className="p-3">Simulator Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {bookingsList.map((book) => (
                          <tr key={book.bookingId} className="hover:bg-white/5">
                            <td className="p-3 uppercase">
                              <p className="font-semibold text-white">{book.userName}</p>
                              <p className="text-[10px] text-slate-400">{book.email}</p>
                            </td>
                            <td className="p-3 font-mono">
                              <p>{book.date}</p>
                              <p className="text-[10px] text-blue-400 mt-0.5">{book.timeSlot}</p>
                            </td>
                            <td className="p-3 capitalize">{book.meetingType}</td>
                            <td className="p-3 max-w-xs truncate" title={book.description}>{book.description}</td>
                            <td className="p-3 text-indigo-400 hover:underline">
                              <a href={book.zoomLink} target="_blank" rel="noreferrer" className="flex items-center gap-1">
                                <span>Zoom link</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </td>
                            <td className="p-3">
                              <div className="flex gap-1">
                                <button onClick={() => alert('Approval email simulation is triggered.')} className="bg-teal-500/10 text-teal-400 px-2.5 py-1 rounded text-[10px] font-semibold">
                                  Approve
                                </button>
                                <button onClick={() => alert('Appointment canceled.')} className="bg-rose-500/10 text-rose-400 px-2.5 py-1 rounded text-[10px] font-semibold">
                                  Rescind
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* CURRICULUM ADMIN VIEW */}
              {activeSection === 'courses' && (
                <div className="space-y-6">
                  <h3 className="text-xs uppercase tracking-wider text-slate-400 font-bold">Course Masterclass Progress Controls</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {coursesList.map((course) => (
                      <div key={course.courseId} className="glass-panel p-5 rounded-2xl border border-white/5 space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold text-white uppercase">{course.title}</h4>
                          <span className="text-[10px] bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded uppercase font-bold">{course.category}</span>
                        </div>
                        
                        <div className="space-y-2">
                          {course.lessons.map((lesson) => (
                            <div key={lesson.id} className="flex items-center justify-between p-2 rounded bg-slate-900/60 text-xs">
                              <span>{lesson.title}</span>
                              <button
                                onClick={async () => {
                                  try {
                                    await fetch(`/api/courses/${course.courseId}/lessons/${lesson.id}`, {
                                      method: 'PUT',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify({ isCompleted: !lesson.isCompleted })
                                    });
                                    fetchAllData();
                                  } catch (err) {
                                    console.error(err);
                                  }
                                }}
                                className={`px-2.5 py-1 rounded text-[9px] font-semibold ${lesson.isCompleted ? 'bg-teal-500/15 text-teal-400 border border-teal-500/25' : 'bg-slate-800 text-slate-400'}`}
                              >
                                {lesson.isCompleted ? 'Completed ✓' : 'Mark Completed'}
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* III. CLIENT PANEL VIEW (CLIENT ROLE) */}
          {activeRole === 'client' && (
            <div className="space-y-6 animate-fadeIn">
              
              {/* PAGE: PROJECT OVERVIEW */}
              {activeSection === 'dashboard' && (
                <div className="space-y-6">
                  {/* Select active client project dropdown */}
                  <div className="flex items-center justify-between bg-slate-900 p-4 rounded-xl border border-white/5">
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-semibold">Track Active Project Progress</p>
                      <h3 className="text-sm font-bold text-white mt-0.5">Nirajan Shrestha's Active Operations</h3>
                    </div>
                    <div>
                      <select
                        value={selectedProjectId}
                        onChange={(e) => setSelectedProjectId(e.target.value)}
                        className="bg-slate-950 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white outline-none"
                      >
                        {projectsList.filter(p => p.clientId === 'c1').map((p) => (
                          <option key={p.projectId} value={p.projectId}>{p.title}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Selected Project Specific Layout details */}
                  {projectsList.find(p => p.projectId === selectedProjectId) ? (() => {
                    const activeProj = projectsList.find(p => p.projectId === selectedProjectId)!;
                    const activeProjTasks = tasksList.filter(t => t.projectId === activeProj.projectId);

                    return (
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* Progress dashboard element */}
                        <div className="lg:col-span-8 glass-panel p-6 rounded-2xl border border-white/5 space-y-6">
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="text-[10px] bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded font-bold uppercase">{activeProj.status}</span>
                              <h3 className="text-md font-bold text-white mt-1.5 leading-tight">{activeProj.title}</h3>
                            </div>
                            
                            <div className="text-right">
                              <p className="text-xs text-slate-500 font-medium">Est. Completion</p>
                              <p className="text-xs font-semibold text-white font-mono">{activeProj.deadline}</p>
                            </div>
                          </div>

                          {/* Graphical bar progress indicator with backdrop blurring */}
                          <div className="space-y-2">
                            <div className="flex justify-between items-center text-xs text-slate-300">
                              <span>Overall Development Percentage</span>
                              <span className="font-bold text-teal-400">{activeProj.progress}% Completed</span>
                            </div>
                            <div className="w-full bg-slate-950 border border-white/10 h-3 rounded-full overflow-hidden">
                              <div className="bg-teal-500 h-full rounded-full transition-all duration-300" style={{ width: `${activeProj.progress}%` }}></div>
                            </div>
                          </div>

                          <div className="text-xs space-y-3">
                            <p className="text-slate-500 uppercase font-bold text-[10px]">Project Scope specifications</p>
                            <p className="text-slate-300 leading-relaxed bg-[#070709] p-4 rounded-xl border border-white/5">{activeProj.description}</p>
                          </div>

                          {/* Render associated tasks list */}
                          <div className="space-y-3 pt-2">
                            <p className="text-slate-500 uppercase font-bold text-[10px]">Associated Task Deliverables ({activeProjTasks.length})</p>
                            <div className="space-y-2">
                              {activeProjTasks.map((t) => (
                                <div key={t.taskId} className="p-3 bg-slate-950 rounded-xl border border-white/5 flex items-center justify-between text-xs">
                                  <div className="space-y-1">
                                    <p className="font-semibold text-white">{t.title}</p>
                                    <p className="text-[10px] text-slate-500">Assignee: {t.assignedTo} | Priority: <span className="uppercase text-purple-400">{t.priority}</span></p>
                                  </div>
                                  <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded ${
                                    t.status === 'completed' ? 'bg-teal-500/10 text-teal-400' :
                                    t.status === 'review' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-blue-500/10 text-blue-400'
                                  }`}>
                                    {t.status}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Payment & invoice summary */}
                        <div className="lg:col-span-4 space-y-6">
                          <div className="glass-panel p-5 rounded-2xl border border-white/5 space-y-4">
                            <h3 className="text-xs uppercase tracking-wider text-indigo-400 font-bold">Completed Transmitted Payments</h3>
                            
                            <div className="space-y-2.5">
                              {paymentsList.filter(p => p.projectTitle.includes(activeProj.title) || p.projectTitle === activeProj.title).map((milestone) => (
                                <div key={milestone.paymentId} className="p-3 rounded-xl bg-slate-950 border border-white/5 space-y-2 text-xs">
                                  <div className="flex justify-between items-center">
                                    <span className="font-medium text-slate-400">{milestone.invoiceNumber}</span>
                                    <span className="text-[9px] bg-teal-500/10 text-teal-400 px-1.5 py-0.5 rounded font-bold uppercase">{milestone.status}</span>
                                  </div>
                                  <div className="flex justify-between items-center">
                                    <span className="font-bold text-white">{milestone.amount} {milestone.currency}</span>
                                    <span className="text-[10px] text-slate-500">{milestone.date}</span>
                                  </div>
                                  <p className="text-[9px] text-slate-600 truncate">Gateway: {milestone.gateway.toUpperCase()}</p>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Quick sandbox meetings card */}
                          <div className="glass-panel p-5 rounded-2xl border border-white/5 space-y-4">
                            <h3 className="text-xs uppercase tracking-wider text-slate-400 font-bold">Upcoming Progress Meetings</h3>
                            
                            <div className="space-y-3 text-xs">
                              {bookingsList.map((book) => (
                                <div key={book.bookingId} className="p-3 bg-slate-900 border border-white/5 rounded-xl space-y-1">
                                  <div className="flex justify-between">
                                    <span className="font-semibold text-white capitalize">{book.meetingType}</span>
                                    <span className="text-[9px] text-indigo-400 font-semibold">{book.timeSlot}</span>
                                  </div>
                                  <p className="text-[10px] text-slate-400">{book.date}</p>
                                  <a href={book.zoomLink} target="_blank" rel="noreferrer" className="text-[10px] text-blue-400 hover:underline inline-flex items-center gap-1 pt-1.5 font-semibold">
                                    <span>Launch video zoom session</span>
                                    <ExternalLink className="w-2.5 h-2.5" />
                                  </a>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })() : <p className="text-slate-400 text-sm">Please select an active project record.</p>}
                </div>
              )}

              {/* PAGE: PAYMENTS WITH INTEGRATIONS */}
              {activeSection === 'payments' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Digital gateway simulation widget */}
                  <div className="lg:col-span-5 glass-panel p-6 rounded-2xl border border-white/5 space-y-6">
                    <div>
                      <h3 className="text-base font-bold text-white mb-1">Nepali Payment Gateway integrations</h3>
                      <p className="text-xs text-slate-400">Simulate local eSewa & Khalti aggregate transactions alongside global Stripe processors.</p>
                    </div>

                    <form onSubmit={triggerPaymentAction} className="space-y-4 text-xs">
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1">Simulation Invoice Milestone Amount</label>
                        <select
                          value={paymentAmount}
                          onChange={(e) => setPaymentAmount(parseInt(e.target.value))}
                          className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white outline-none"
                        >
                          <option value={35000}>NPR 35,000 (Initial UI layout build)</option>
                          <option value={75000}>NPR 75,000 (Milestone payment two)</option>
                          <option value={500}>USD 500 (API database provisioning)</option>
                        </select>
                      </div>

                      {/* Payment gateway icons choice */}
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase font-bold mb-2">Select Active Payment Gateway</label>
                        <div id="payment-gateways-selector" className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => setPaymentGateway('khalti')}
                            className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition ${
                              paymentGateway === 'khalti' ? 'bg-purple-950/20 border-purple-500 text-purple-400' : 'bg-slate-950 border-white/5 text-slate-400 hover:text-slate-300'
                            }`}
                          >
                            <span className="font-bold text-sm tracking-wide">KHALTI</span>
                            <span className="text-[9px] text-slate-500">Nepal gateway</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setPaymentGateway('esewa')}
                            className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition ${
                              paymentGateway === 'esewa' ? 'bg-emerald-950/20 border-emerald-500 text-emerald-400' : 'bg-slate-950 border-white/5 text-slate-400 hover:text-slate-300'
                            }`}
                          >
                            <span className="font-bold text-sm tracking-wide">eSEWA</span>
                            <span className="text-[9px] text-slate-500">Fonepay network</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setPaymentGateway('stripe')}
                            className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition ${
                              paymentGateway === 'stripe' ? 'bg-blue-950/20 border-blue-500 text-blue-400' : 'bg-slate-950 border-white/5 text-slate-400 hover:text-slate-300'
                            }`}
                          >
                            <span className="font-bold text-sm tracking-wide">STRIPE</span>
                            <span className="text-[9px] text-slate-500">USD transactions</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setPaymentGateway('paypal')}
                            className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition ${
                              paymentGateway === 'paypal' ? 'bg-indigo-950/20 border-indigo-500 text-indigo-400' : 'bg-slate-950 border-white/5 text-slate-400 hover:text-slate-300'
                            }`}
                          >
                            <span className="font-bold text-sm tracking-wide">PAYPAL</span>
                            <span className="text-[9px] text-slate-500">Global billing</span>
                          </button>
                        </div>
                      </div>

                      <button type="submit" className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition shadow">
                        Approve Sandbox Payment Transact
                      </button>

                      {paySuccessMsg && (
                        <div className="p-3 bg-teal-500/10 border border-teal-500/20 rounded-xl text-teal-400 text-[11px] text-center font-normal leading-relaxed">
                          ✓ Payment verified! The digital checkout signature has been verified and registered within the Express payments database.
                        </div>
                      )}
                    </form>
                  </div>

                  {/* Payment history list */}
                  <div className="lg:col-span-7 glass-panel p-5 rounded-2xl border border-white/5 space-y-4">
                    <h3 className="text-xs uppercase tracking-wider text-slate-400 font-bold mb-4">Payment Verification History logs</h3>
                    
                    <div className="space-y-3">
                      {paymentsList.map((p) => (
                        <div key={p.paymentId} className="p-4 rounded-xl bg-slate-900 border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                          <div>
                            <p className="font-bold text-white uppercase">{p.projectTitle}</p>
                            <p className="text-[10px] text-slate-400 mt-1">Invoice: {p.invoiceNumber} | Gateway: <span className="uppercase text-blue-400">{p.gateway}</span></p>
                          </div>
                          
                          <div className="text-right">
                            <p className="font-mono font-bold text-teal-400 text-sm">{p.amount} {p.currency}</p>
                            <div className="flex items-center gap-1 justify-end mt-1 text-[10px] text-slate-500">
                              <span className="w-1.5 h-1.5 rounded-full bg-teal-500"></span>
                              <span>Completed</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* PAGE: DOCUMENTS FILES UPLOADS */}
              {activeSection === 'shared_files' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* File upload drag drop block */}
                  <div className="lg:col-span-5 glass-panel p-6 rounded-2xl border border-white/5 flex flex-col justify-between h-80 relative">
                    <div>
                      <h3 className="text-sm font-bold text-white mb-1">Cross-platform Documents Station</h3>
                      <p className="text-xs text-slate-400 leading-relaxed">Drag-and-drop credentials parameters, figma wireframes, PDF specifications securely.</p>
                    </div>

                    <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-white/10 rounded-2xl p-6 bg-slate-950/40 text-center relative hover:border-blue-500/40 transition">
                      <FileDown className="w-8 h-8 text-slate-500 animate-bounce mb-2" />
                      <p className="text-xs text-slate-300 font-medium font-sans">Choose files or drop parameters here</p>
                      <p className="text-[10px] text-slate-500 mt-1">JPEG, PDF, ZIP, JSON up to 15MB</p>
                      
                      <input
                        type="file"
                        onChange={handleSimulateFileUpload}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Documents list desk */}
                  <div className="lg:col-span-7 glass-panel p-5 rounded-2xl border border-white/5 space-y-4">
                    <h3 className="text-xs uppercase tracking-wider text-slate-400 font-bold mb-4">Shared Client File Repository</h3>
                    
                    <div className="space-y-3">
                      {filesList.map((file) => (
                        <div key={file.id} className="p-3 bg-slate-900 border border-white/5 rounded-xl flex items-center justify-between text-xs">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
                              <FileText className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="font-semibold text-white">{file.name}</p>
                              <p className="text-[10px] text-slate-500">Uploaded by: {file.uploadedBy} ({file.uploadedRole.replace('_', ' ')}) | Date: {file.date}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-mono text-[10px] text-slate-400">{file.size}</p>
                            <button onClick={() => alert('File downloadable in sandbox node simulator.')} className="text-blue-400 hover:underline hover:text-blue-300 text-[10px] inline-flex items-center gap-0.5 mt-1 font-semibold">
                              <span>Download</span>
                              <FileDown className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* IV. TEAM WORKSPACE SPRINT BOARD (TEAM ROLE) */}
          {activeRole === 'team_member' && (
            <div className="space-y-6 animate-fadeIn">
              
              {/* PAGE: SPRINT BOARD */}
              {activeSection === 'dashboard' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-bold text-white uppercase tracking-wider">Active Sprint Kanban Desk</h3>
                      <p className="text-xs text-slate-400">Manage sprint pipelines, toggle priority levels, or add client remarks instantly.</p>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="flex items-center gap-1 text-slate-400">
                        <span className="w-2 h-2 rounded bg-purple-500"></span>
                        <span>Team room chat operational</span>
                      </span>
                    </div>
                  </div>

                  {/* KANBAN GRID COLUMNS (Four Columns) */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {/* Column 1: PENDING */}
                    <div className="bg-slate-900 p-4 rounded-2xl border border-white/5 flex flex-col gap-3 min-h-[500px]">
                      <div className="flex justify-between items-center pb-2 border-b border-white/5">
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Pending Tasks</span>
                        <span className="text-[10px] bg-white/5 text-slate-300 px-2 py-0.5 rounded font-bold">
                          {tasksList.filter(t => t.status === 'pending').length}
                        </span>
                      </div>

                      <div className="space-y-3">
                        {tasksList.filter(t => t.status === 'pending').map((task) => (
                          <div key={task.taskId} className="p-4 bg-slate-950 border border-white/5 rounded-xl space-y-3 text-xs relative group hover:border-purple-500/30 transition duration-150">
                            <div className="flex items-center justify-between">
                              <span className="text-[9px] uppercase font-bold text-slate-500 font-mono">ID: {task.taskId.toUpperCase()}</span>
                              <span className={`text-[8px] uppercase font-bold px-1.5 py-0.5 rounded ${
                                task.priority === 'high' ? 'bg-rose-500/10 text-rose-400' : 'bg-slate-800 text-slate-400'
                              }`}>{task.priority}</span>
                            </div>

                            <p className="font-semibold text-white leading-tight">{task.title}</p>
                            <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{task.description}</p>
                            
                            <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                              <span className="text-[10px] text-slate-500">Assignee: {task.assignedTo}</span>
                              <button onClick={() => updateTaskStatus(task.taskId, 'in_progress')} className="bg-purple-600 hover:bg-purple-500 text-white px-2 py-1 rounded text-[9px] font-semibold transition">
                                Begin →
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Column 2: IN PROGRESS */}
                    <div className="bg-slate-900 p-4 rounded-2xl border border-white/5 flex flex-col gap-3 min-h-[500px]">
                      <div className="flex justify-between items-center pb-2 border-b border-white/5">
                        <span className="text-[10px] uppercase font-bold text-blue-400 tracking-wider">In Progress</span>
                        <span className="text-[10px] bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded font-bold">
                          {tasksList.filter(t => t.status === 'in_progress').length}
                        </span>
                      </div>

                      <div className="space-y-3">
                        {tasksList.filter(t => t.status === 'in_progress').map((task) => (
                          <div key={task.taskId} className="p-4 bg-slate-950 border border-white/5 rounded-xl space-y-3 text-xs relative group hover:border-purple-500/30 transition duration-150">
                            <div className="flex items-center justify-between">
                              <span className="text-[9px] uppercase font-bold text-slate-500 font-mono">ID: {task.taskId.toUpperCase()}</span>
                              <span className={`text-[8px] uppercase font-bold px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-400`}>{task.priority}</span>
                            </div>

                            <p className="font-semibold text-white leading-tight">{task.title}</p>
                            
                            {/* Render task comments */}
                            {task.comments && task.comments.length > 0 && (
                              <div className="space-y-1.5 p-2 rounded bg-slate-900 text-[10px] text-slate-400">
                                <p className="font-medium text-[9px] text-slate-500 uppercase">Comments ({task.comments.length})</p>
                                {task.comments.map(c => (
                                  <div key={c.id} className="border-t border-white/5 pt-1 mt-1">
                                    <p className="font-bold text-slate-300">{c.authorName}: <span className="font-normal text-slate-400">{c.text}</span></p>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Comment simulator form */}
                            <div className="pt-2 border-t border-white/5">
                              <form onSubmit={(e) => {
                                e.preventDefault();
                                const form = e.target as HTMLFormElement;
                                const input = form.elements.namedItem('task_comment') as HTMLInputElement;
                                handleAddTaskComment(task.taskId, input.value);
                                form.reset();
                              }} className="flex gap-1.5">
                                <input
                                  type="text"
                                  name="task_comment"
                                  placeholder="Add team feedback..."
                                  className="flex-1 bg-slate-900 border border-white/10 rounded px-2 py-1 text-[10px] text-white outline-none"
                                />
                                <button type="submit" className="bg-slate-800 text-slate-200 px-2 py-1 rounded text-[9px] font-semibold hover:bg-slate-700">Send</button>
                              </form>
                            </div>

                            <div className="pt-2 flex items-center justify-between">
                              <span className="text-[10px] text-slate-500">Assignee: {task.assignedTo}</span>
                              <button onClick={() => updateTaskStatus(task.taskId, 'review')} className="bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 px-2 py-1 rounded text-[9px] font-semibold transition">
                                Submit Review
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Column 3: REVIEW */}
                    <div className="bg-slate-900 p-4 rounded-2xl border border-white/5 flex flex-col gap-3 min-h-[500px]">
                      <div className="flex justify-between items-center pb-2 border-b border-white/5">
                        <span className="text-[10px] uppercase font-bold text-yellow-400 tracking-wider">Review Pipeline</span>
                        <span className="text-[10px] bg-yellow-500/10 text-yellow-400 px-2 py-0.5 rounded font-bold">
                          {tasksList.filter(t => t.status === 'review').length}
                        </span>
                      </div>

                      <div className="space-y-3">
                        {tasksList.filter(t => t.status === 'review').map((task) => (
                          <div key={task.taskId} className="p-4 bg-slate-950 border border-white/5 rounded-xl space-y-3 text-xs relative group hover:border-purple-500/30 transition duration-150">
                            <div className="flex items-center justify-between">
                              <span className="text-[9px] uppercase font-bold text-slate-500 font-mono">ID: {task.taskId.toUpperCase()}</span>
                              <span className="text-[9px] text-yellow-400 font-semibold font-mono">REMARKS OK</span>
                            </div>

                            <p className="font-semibold text-white leading-tight">{task.title}</p>
                            <p className="text-[11px] text-slate-400">{task.description}</p>
                            
                            <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                              <span className="text-[10px] text-slate-500">Assign: {task.assignedTo}</span>
                              <button onClick={() => updateTaskStatus(task.taskId, 'completed')} className="bg-teal-600 hover:bg-teal-500 text-white px-2 py-1 rounded text-[9px] font-semibold transition">
                                Complete ✓
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Column 4: COMPLETED */}
                    <div className="bg-slate-900 p-4 rounded-2xl border border-white/5 flex flex-col gap-3 min-h-[500px]">
                      <div className="flex justify-between items-center pb-2 border-b border-white/5">
                        <span className="text-[10px] uppercase font-bold text-teal-400 tracking-wider">Completed</span>
                        <span className="text-[10px] bg-teal-500/10 text-teal-400 px-2 py-0.5 rounded font-bold">
                          {tasksList.filter(t => t.status === 'completed').length}
                        </span>
                      </div>

                      <div className="space-y-3">
                        {tasksList.filter(t => t.status === 'completed').map((task) => (
                          <div key={task.taskId} className="p-4 bg-slate-950 border border-slate-900 rounded-xl space-y-2 text-xs relative opacity-70">
                            <div className="flex items-center justify-between">
                              <span className="text-[9px] uppercase font-bold text-slate-500 font-mono">ID: {task.taskId.toUpperCase()}</span>
                              <span className="text-[8px] bg-teal-500/10 text-teal-400 px-1 py-0.5 rounded">PASSED QA</span>
                            </div>
                            <p className="font-semibold text-slate-400 leading-tight line-through">{task.title}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* PAGE: TEAM MESSAGING ROOM */}
              {activeSection === 'team_room' && (
                <div className="max-w-3xl mx-auto glass-panel rounded-2xl border border-white/5 overflow-hidden flex flex-col h-[500px]">
                  {/* Header */}
                  <div className="p-4 bg-slate-900 border-b border-white/5 flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-white uppercase">Project Team Chat Feed</h4>
                      <p className="text-[10px] text-slate-500">Live development log remarks for current project models</p>
                    </div>
                    <span className="text-[10px] bg-purple-500/10 text-purple-400 px-2.5 py-0.5 rounded-full border border-purple-500/15">Active Sync</span>
                  </div>

                  {/* Message container */}
                  <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-slate-950/20">
                    {teamChats.map((chat) => (
                      <div key={chat.id} className="flex items-start gap-3 max-w-[85%]">
                        <img src={chat.avatar} alt={chat.author} className="w-8 h-8 rounded-lg object-cover text-xs shrink-0 bg-slate-800" />
                        
                        <div className="p-3 rounded-2xl bg-slate-900 border border-white/5 text-xs">
                          <div className="flex items-center gap-2 mb-1.5 text-slate-400 text-[10px]">
                            <span className="font-semibold text-slate-200">{chat.author}</span>
                            <span className="text-[9px] text-slate-600 font-mono">{new Date(chat.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          <p className="text-slate-200 leading-relaxed font-normal">{chat.text}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Messenger form */}
                  <form onSubmit={handleSendTeamChat} className="p-3 bg-slate-900 border-t border-white/5 flex items-center gap-2">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Comment on recent milestones, pushes, QA failures..."
                      className="flex-1 bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-500 focus:border-purple-500 outline-none"
                    />
                    <button type="submit" className="p-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white transition">
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* V. AI INTEGRATIVE ADVISOR SCREEN (COMMON SYSTEM) */}
          {activeSection === 'ai_advisor' && (
            <div className="space-y-6">
              
              {/* Informational helpful box */}
              <div className="p-4 bg-gradient-to-r from-purple-950/20 to-indigo-950/20 border border-purple-500/25 rounded-2xl flex items-start gap-4">
                <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400 shrink-0">
                  <Terminal className="w-6 h-6 animate-pulse" />
                </div>
                
                <div className="text-xs space-y-1 text-slate-300">
                  <h4 className="font-bold text-white uppercase tracking-wider">Premium Google AI Studio Configuration Details</h4>
                  <p className="leading-relaxed">
                    This intelligent workspace is securely proxied over client-to-server endpoints directly connected to your Gemini API environment variables. The systemInstruction guides the models to provide enterprise Nepali eSewa/Khalti signature formatting, estimations, and standard contracts easily.
                  </p>
                  <div className="pt-2 flex items-center gap-3 text-[10px] text-indigo-400 font-mono selection:bg-slate-900">
                    <span>Target Model: models/gemini-3.5-flash</span>
                    <span>•</span>
                    <span>Env Key: GEMINI_API_KEY</span>
                  </div>
                </div>
              </div>

              {/* Mount the pre-built interactive chat widget component */}
              <AIWidget currentUser={currentUser} />
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
