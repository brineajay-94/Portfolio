import express, { Request, Response } from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { Project, Task, Booking, Payment, Course, ChatMessage, SharedFile, TeamMember } from './src/types';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize AI Client helper (lazy initialize or handle missing keys)
let ai: GoogleGenAI | null = null;
const API_KEY = process.env.GEMINI_API_KEY;

if (API_KEY && API_KEY !== 'MY_GEMINI_API_KEY') {
  try {
    ai = new GoogleGenAI({
      apiKey: API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    console.log('Gemini AI successfully initialized server-side.');
  } catch (err) {
    console.error('Error initializing Gemini AI:', err);
  }
} else {
  console.log('Gemini API key is unconfigured or a placeholder. Running AI module in high-fidelity offline mode.');
}

// ---------------- SERVER STORAGE DATABASE (IN-MEMORY PERSISTENCE) ----------------

let projects: Project[] = [
  {
    projectId: 'p1',
    title: 'E-Commerce Flutter App (Kathmandu Groceries)',
    clientId: 'c1',
    clientName: 'Nirajan Shrestha',
    status: 'in_progress',
    deadline: '2026-06-30',
    progress: 65,
    description: 'A modern, high-performance grocery delivery app built on Flutter Web/Mobile using Supabase backend and eSewa payment integration. The design leverages beautiful dark glassmorphism and real-time order tracking.',
    techStack: ['Flutter', 'Dart', 'Supabase', 'eSewa', 'Riverpod'],
  },
  {
    projectId: 'p2',
    title: 'Finance Tracker SaaS Web Portal',
    clientId: 'c1',
    clientName: 'Nirajan Shrestha',
    status: 'review',
    deadline: '2026-05-28',
    progress: 95,
    description: 'Intelligent multi-currency accounting portal tailored for freelance consultants, including automations and local payment processors (Khalti, Stripe). Fully integrated with charting dashboards.',
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Vite', 'Recharts', 'Express'],
  },
  {
    projectId: 'p3',
    title: 'Real Estate Finder App',
    clientId: 'c2',
    clientName: 'Aria Thapa',
    status: 'completed',
    deadline: '2026-04-15',
    progress: 100,
    description: 'An elegant property search app focusing on premium locations in Nepal, with Interactive Maps API, geolocation clustering, and real-time WhatsApp integration.',
    techStack: ['Flutter', 'Google Maps API', 'Firebase Auth', 'Cloud Firestore', 'Node.js'],
  },
];

let tasks: Task[] = [
  {
    taskId: 't1',
    projectId: 'p1',
    projectTitle: 'E-Commerce Flutter App (Kathmandu Groceries)',
    title: 'Integrate eSewa and Khalti Payment Gateway SDKs',
    description: 'Implement the local routing logic to toggle Nepali payment gateways, handling success/failure signature verification hashes on our API routes securely.',
    assignedTo: 'Ajay Kafle',
    assignedAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    status: 'in_progress',
    priority: 'high',
    deadline: '2026-05-30',
    comments: [
      {
        id: 'tc1',
        authorName: 'Nirajan Shrestha',
        authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        text: 'Please check the verification payload structures, their newer API endpoints are strict.',
        date: '2026-05-23T14:30:00Z',
      },
      {
        id: 'tc2',
        authorName: 'Ajay Kafle',
        authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        text: 'Understood, Nirajan. I am setting up the signature hash validation manually using crypto.',
        date: '2026-05-24T08:15:00Z',
      },
    ],
  },
  {
    taskId: 't2',
    projectId: 'p1',
    projectTitle: 'E-Commerce Flutter App (Kathmandu Groceries)',
    title: 'Design Glassmorphic Home Dashboard and Category Grid View',
    description: 'Construct the visual UI components using Material 3 specifications. High emphasis on shadows and backdrop-filter blurring, with micro-animations.',
    assignedTo: 'Jenish Nepal',
    assignedAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    status: 'pending',
    priority: 'medium',
    deadline: '2026-06-10',
    comments: [],
  },
  {
    taskId: 't3',
    projectId: 'p2',
    projectTitle: 'Finance Tracker SaaS Web Portal',
    title: 'Generate Client Financial PDF Report Generator',
    description: 'Ensure the export features align with structural data components, providing elegant styling.',
    assignedTo: 'Ajay Kafle',
    assignedAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    status: 'review',
    priority: 'medium',
    deadline: '2026-05-26',
    comments: [],
  },
  {
    taskId: 't4',
    projectId: 'p2',
    projectTitle: 'Finance Tracker SaaS Web Portal',
    title: 'Design and Set Up Secure PostgreSQL Schema',
    description: 'Optimize queries for monthly aggregation metrics to eliminate frontend calculation overhead.',
    assignedTo: 'Ajay Kafle',
    assignedAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    status: 'completed',
    priority: 'high',
    deadline: '2026-05-15',
    comments: [],
  },
];

let bookings: Booking[] = [
  {
    bookingId: 'b1',
    userId: 'c1',
    userName: 'Nirajan Shrestha',
    email: 'nirajan@kathmandugrocer.com',
    date: '2026-05-26',
    timeSlot: '14:00 - 14:45',
    meetingType: 'freelance',
    status: 'scheduled',
    zoomLink: 'https://zoom.us/j/9876543210',
    description: 'E-Commerce milestone feedback and finalizing the Khalti signature hash logic sync.',
  },
  {
    bookingId: 'b2',
    userId: 'c2',
    userName: 'Aria Thapa',
    email: 'aria.thapa@gmail.com',
    date: '2026-05-28',
    timeSlot: '10:00 - 10:30',
    status: 'scheduled',
    meetingType: 'consultation',
    zoomLink: 'https://zoom.us/j/1234567890',
    description: 'Consultation about adding cross-platform support for Real Estate app.',
  },
];

let payments: Payment[] = [
  {
    paymentId: 'pay1',
    userId: 'c1',
    userName: 'Nirajan Shrestha',
    projectTitle: 'E-Commerce Flutter App (Kathmandu Groceries)',
    amount: 120000,
    currency: 'NPR',
    status: 'completed',
    gateway: 'esewa',
    date: '2026-05-10',
    invoiceNumber: 'INV-2026-001',
  },
  {
    paymentId: 'pay2',
    userId: 'c1',
    userName: 'Nirajan Shrestha',
    projectTitle: 'Finance Tracker SaaS Web Portal',
    amount: 800,
    currency: 'USD',
    status: 'completed',
    gateway: 'stripe',
    date: '2026-05-15',
    invoiceNumber: 'INV-2026-002',
  },
  {
    paymentId: 'pay3',
    userId: 'c1',
    userName: 'Nirajan Shrestha',
    projectTitle: 'E-Commerce Flutter App (Kathmandu Groceries)',
    amount: 150000,
    currency: 'NPR',
    status: 'pending',
    gateway: 'khalti',
    date: '2026-05-24',
    invoiceNumber: 'INV-2026-003',
  },
];

let courses: Course[] = [
  {
    courseId: 'c_fl1',
    title: 'Flutter Masterclass: Advanced Riverpod & Clean Architecture',
    description: 'Master enterprise-level Flutter apps. Learn clean architecture, repository patterns, custom state management with Riverpod, and responsive visual layout structures.',
    thumbnail: 'https://images.unsplash.com/photo-1618401471353-b98aedd07871?w=600&auto=format&fit=crop&q=80',
    lessonsCount: 6,
    duration: '4h 15m',
    category: 'Flutter',
    progress: 33,
    lessons: [
      { id: 'l1', title: 'Why Clean Architecture and Structural Boundaries Matter', duration: '35m', isCompleted: true },
      { id: 'l2', title: 'Riverpod 2.0 StateNotifier vs Generator Model Providers', duration: '45m', isCompleted: true },
      { id: 'l3', title: 'Creating Custom Responsive Layout Wrappers', duration: '50m', isCompleted: false },
      { id: 'l4', title: 'Connecting to Local Storage with Isar and Hive Databases', duration: '40m', isCompleted: false },
      { id: 'l5', title: 'Integrating Nepali Local SMS/OTP Gateways', duration: '55m', isCompleted: false },
      { id: 'l6', title: 'Deploying Flutter Web with Custom Firebase CDNs', duration: '30m', isCompleted: false },
    ],
  },
  {
    courseId: 'c_web1',
    title: 'Full-Stack Glassmorphic Portals with Vite & Tailwind',
    description: 'Learn the visual theory and practical implementation of modern SaaS portals using Tailwind CSS container blurs, responsive multi-screens, and custom backend hooks.',
    thumbnail: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=600&auto=format&fit=crop&q=80',
    lessonsCount: 4,
    duration: '2h 50m',
    category: 'Web Development',
    progress: 0,
    lessons: [
      { id: 'w1', title: 'Glassmorphic Visual Guidelines & Design Systems', duration: '40m', isCompleted: false },
      { id: 'w2', title: 'Configuring Tailwind Theme Attributes and Fonts', duration: '45m', isCompleted: false },
      { id: 'w3', title: 'Stateful Syncing: Express Server & Client Bridges', duration: '55m', isCompleted: false },
      { id: 'w4', title: 'Custom Animated Staggers with Framer Motion', duration: '30m', isCompleted: false },
    ],
  },
];

let sharedFiles: SharedFile[] = [
  {
    id: 'f1',
    name: 'Kathmandu_Groceries_UI_Wireframes.pdf',
    size: '14.2 MB',
    uploadedBy: 'Nirajan Shrestha',
    uploadedRole: 'client',
    date: '2026-05-12',
  },
  {
    id: 'f2',
    name: 'Khalti_Sandbox_Credentials_Nepal.json',
    size: '4.5 KB',
    uploadedBy: 'Ajay Kafle',
    uploadedRole: 'admin',
    date: '2026-05-20',
  },
];

let teamMembers: TeamMember[] = [
  { id: 'tm1', name: 'Ajay Kafle', email: 'ajaykafle254@gmail.com', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80', role: 'Lead Full-Stack Developer', skills: ['Flutter', 'React', 'Firebase', 'Gemini AI', 'Node.js'], status: 'active' },
  { id: 'tm2', name: 'Jenish Nepal', email: 'jenish.nepal@gmail.com', avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80', role: 'UI/UX Designer', skills: ['Figma', 'Material Design 3', 'Tailwind', 'Motion'], status: 'active' },
  { id: 'tm3', name: 'Alka Shrestha', email: 'alka.tech@gmail.com', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80', role: 'Flutter QA Tester', skills: ['Driver integration', 'Dart unit tests', 'Appium'], status: 'offline' },
];

let teamChats: { id: string; author: string; avatar: string; text: string; date: string }[] = [
  { id: 'tc_1', author: 'Ajay Kafle', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80', text: 'Hey team, I updated the milestone payments dashboard! Payments should now update dynamically on status change.', date: '2026-05-24T06:00:00Z' },
  { id: 'tc_2', author: 'Jenish Nepal', avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80', text: 'That looks sleek. I have finished the high-fidelity UI layout for grocery item listing. Pushed mock designs to shared documents!', date: '2026-05-24T07:12:00Z' },
];

// ---------------- REST API CONTROLLERS ----------------

// 1. Projects
app.get('/api/projects', (req: Request, res: Response) => {
  res.json(projects);
});

app.post('/api/projects', (req: Request, res: Response) => {
  const newProj: Project = {
    projectId: 'p' + (projects.length + 1),
    progress: 0,
    status: 'pending',
    ...req.body,
  };
  projects.push(newProj);
  res.status(201).json(newProj);
});

app.put('/api/projects/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const index = projects.findIndex(p => p.projectId === id);
  if (index !== -1) {
    projects[index] = { ...projects[index], ...req.body };
    res.json(projects[index]);
  } else {
    res.status(404).json({ error: 'Project not found' });
  }
});

// 2. Tasks / Kanban
app.get('/api/tasks', (req: Request, res: Response) => {
  res.json(tasks);
});

app.post('/api/tasks', (req: Request, res: Response) => {
  const newTask: Task = {
    taskId: 't' + (tasks.length + 1),
    comments: [],
    ...req.body,
  };
  tasks.push(newTask);
  res.status(201).json(newTask);
});

app.put('/api/tasks/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const index = tasks.findIndex(t => t.taskId === id);
  if (index !== -1) {
    tasks[index] = { ...tasks[index], ...req.body };
    res.json(tasks[index]);
  } else {
    res.status(404).json({ error: 'Task not found' });
  }
});

app.post('/api/tasks/:id/comments', (req: Request, res: Response) => {
  const { id } = req.params;
  const { authorName, authorAvatar, text } = req.body;
  const index = tasks.findIndex(t => t.taskId === id);
  if (index !== -1) {
    const newComment = {
      id: 'tc_' + Date.now(),
      authorName,
      authorAvatar: authorAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      text,
      date: new Date().toISOString(),
    };
    tasks[index].comments.push(newComment);
    res.status(201).json(tasks[index]);
  } else {
    res.status(404).json({ error: 'Task not found' });
  }
});

// 3. Bookings
app.get('/api/bookings', (req: Request, res: Response) => {
  res.json(bookings);
});

app.post('/api/bookings', (req: Request, res: Response) => {
  const newBook: Booking = {
    bookingId: 'b' + (bookings.length + 1),
    status: 'scheduled',
    zoomLink: 'https://zoom.us/j/' + Math.floor(1000000000 + Math.random() * 9000000000),
    ...req.body,
  };
  bookings.push(newBook);
  res.status(201).json(newBook);
});

app.put('/api/bookings/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const index = bookings.findIndex(b => b.bookingId === id);
  if (index !== -1) {
    bookings[index] = { ...bookings[index], ...req.body };
    res.json(bookings[index]);
  } else {
    res.status(404).json({ error: 'Booking not found' });
  }
});

// 4. Payments
app.get('/api/payments', (req: Request, res: Response) => {
  res.json(payments);
});

app.post('/api/payments', (req: Request, res: Response) => {
  const newPay: Payment = {
    paymentId: 'pay' + (payments.length + 1),
    date: new Date().toISOString().split('T')[0],
    invoiceNumber: `INV-2026-${String(payments.length + 1).padStart(3, '0')}`,
    ...req.body,
  };
  payments.push(newPay);

  // Automatically trigger a project's progress or billing adjustments in a full-stack context
  res.status(201).json(newPay);
});

// 5. Courses & Lessons
app.get('/api/courses', (req: Request, res: Response) => {
  res.json(courses);
});

app.put('/api/courses/:courseId/lessons/:lessonId', (req: Request, res: Response) => {
  const { courseId, lessonId } = req.params;
  const { isCompleted } = req.body;
  const courseIdx = courses.findIndex(c => c.courseId === courseId);
  if (courseIdx !== -1) {
    const lessonIdx = courses[courseIdx].lessons.findIndex(l => l.id === lessonId);
    if (lessonIdx !== -1) {
      courses[courseIdx].lessons[lessonIdx].isCompleted = isCompleted;

      // Calculate new progress percentage
      const completedCount = courses[courseIdx].lessons.filter(l => l.isCompleted).length;
      courses[courseIdx].progress = Math.round((completedCount / courses[courseIdx].lessons.length) * 100);

      res.json(courses[courseIdx]);
    } else {
      res.status(404).json({ error: 'Lesson not found' });
    }
  } else {
    res.status(404).json({ error: 'Course not found' });
  }
});

// 6. File Shared Document Station
app.get('/api/files', (req: Request, res: Response) => {
  res.json(sharedFiles);
});

app.post('/api/files', (req: Request, res: Response) => {
  const newFile: SharedFile = {
    id: 'f' + (sharedFiles.length + 1),
    date: new Date().toISOString().split('T')[0],
    ...req.body,
  };
  sharedFiles.push(newFile);
  res.status(201).json(newFile);
});

// 7. Team Workspace
app.get('/api/team', (req: Request, res: Response) => {
  res.json(teamMembers);
});

app.get('/api/team/chats', (req: Request, res: Response) => {
  res.json(teamChats);
});

app.post('/api/team/chats', (req: Request, res: Response) => {
  const { author, avatar, text } = req.body;
  const newChat = {
    id: 'tc_' + Date.now(),
    author,
    avatar: avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    text,
    date: new Date().toISOString(),
  };
  teamChats.push(newChat);
  res.status(201).json(newChat);
});

// 8. System-level Analytics Summary (Admin)
app.get('/api/analytics', (req: Request, res: Response) => {
  const totalRevenueNPR = payments
    .filter(p => p.status === 'completed' && p.currency === 'NPR')
    .reduce((sum, p) => sum + p.amount, 0);

  const totalRevenueUSD = payments
    .filter(p => p.status === 'completed' && p.currency === 'USD')
    .reduce((sum, p) => sum + p.amount, 0);

  const conversionRate = 12.8; // mock metric based on analytics logs

  res.json({
    totalProjectsCount: projects.length,
    activeProjectsCount: projects.filter(p => p.status === 'in_progress' || p.status === 'review').length,
    completedProjectsCount: projects.filter(p => p.status === 'completed').length,
    upcomingBookingsCount: bookings.filter(b => b.status === 'scheduled').length,
    totalRevenueNPR,
    totalRevenueUSD,
    conversionRate,
    growthPercentage: 24.5,
  });
});

// ---------------- GEMINI AI CHAT ENGINE ----------------

app.post('/api/gemini/chat', async (req: Request, res: Response) => {
  const { chatHistory, message } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message input is required' });
  }

  // Fallback high-fidelity offline mode if AI is not setup
  if (!ai) {
    const offlineAnswers = [
      `I'm currently running in Ajay Kafle's Developer Platform high-fidelity simulation mode (to activate my real-time Gemini AI response engine, please add a valid GEMINI_API_KEY inside the **Settings > Secrets** panel in AI Studio!).

However, here is an professional overview related to your prompt:
Ajay Kafle is a pre-eminent Nepal-based Flutter and Full-Stack web app engineer. He designs stunning mobile apps (cross-platform iOS & Android), real-time Supabase/Firebase integrations, eSewa & Khalti payment triggers, and high-performance React dashboard platforms.

Would you like me to guide you on formatting custom freelance estimates, drafting app wireframe specs, or reviewing lessons?`,
      `Excellent question. Flutter Web is highly optimized in the modern Material 3 architecture using CanvasKit rendering. I highly recommend pairing Flutter with a Firebase backend (Firestore, Cloud Functions) or Supabase.

For Nepali businesses, integrating custom widgets with **eSewa** or **Khalti** using cryptographic signature parameters is crucial for secure transactions. Our portal handles this seamlessly in the projects tracker. Let me know if you would like me to detail a customized proposal script.`,
      `To build high-performance dashboard interfaces like the one you are exploring right now, we combine:
• **Vite & React 19** for blazing fast frontend updates
• **Tailwind CSS blur parameters** for premium, eye-safe glassmorphic overlays
• **Node.js Express logic** for state preservation
• **Gemini AI embeddings** for developer assistant controls.

What specific coding block or project milestone can I assist you with today?`,
    ];

    // Select response based on message keywords
    let selectedAnswer = offlineAnswers[0];
    const cleanMsg = message.toLowerCase();
    if (cleanMsg.includes('flutter') || cleanMsg.includes('nepal') || cleanMsg.includes('esewa') || cleanMsg.includes('khalti')) {
      selectedAnswer = offlineAnswers[1];
    } else if (cleanMsg.includes('code') || cleanMsg.includes('build') || cleanMsg.includes('react') || cleanMsg.includes('glass')) {
      selectedAnswer = offlineAnswers[2];
    }

    // Small timeout to simulate network latency
    setTimeout(() => {
      res.json({ text: selectedAnswer });
    }, 1000);
    return;
  }

  try {
    // Map history elements into format compliant with @google/genai contents
    const contents = chatHistory ? chatHistory.map((item: ChatMessage) => ({
      role: item.role === 'model' ? 'model' : 'user',
      parts: [{ text: item.text }],
    })) : [];

    contents.push({
      role: 'user',
      parts: [{ text: message }],
    });

    const developerPrompt = `You are a premium virtual AI consultant and project estimator integrated into the "Ajay Kafle Developer Platform" SaaS dashboard.
Ajay Kafle is an elite Lead Software Engineer expert in Flutter mobile development, Material 3, Firebase Backend architecture, Supabase databases, React, web portals, and local payment integration tools (such as Khalti, eSewa, Stripe, and PayPal).
Your goals are to:
1. Enthusiastically help current or prospective clients with project scoping, technical consultations, design architectures, and budgeting.
2. Provide real-world Flutter or React code blocks or architectural solutions when asked.
3. Help users draft structured proposals or estimation spreadsheets (incorporating Nepalese NPR or international USD standards where appropriate).
4. Actively maintain a friendly, top-tier SaaS voice. Make responses concise, structured with bullet points, and high-contrast in markdown.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: contents,
      config: {
        systemInstruction: developerPrompt,
      },
    });

    res.json({ text: response.text });
  } catch (err: any) {
    console.error('Gemini API call failed:', err);
    res.status(500).json({
      error: 'Gemini request failed.',
      text: `Hello! I encountered an error communicating with the premium server layer. Please ensure your **Settings > Secrets** panel contains the correct API credentials. Detailed error: ${err.message || err}`,
    });
  }
});

// ---------------- VITE MIDDLEWARE BOOTSTRAPPING ----------------

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('Vite middleware mounted in development mode.');
  } else {
    // Production static asset server of React bundled static files
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('Serving production-built assets from /dist.');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Ajay Kafle Platform running full-stack on http://localhost:${PORT}`);
    console.log(`Bind successful on host 0.0.0.0:3000.`);
  });
}

startServer();
