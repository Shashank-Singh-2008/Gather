export type UserRole = 'PARTICIPANT' | 'ORGANIZER' | 'JUDGE' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  username: string;
  role: UserRole;
  avatar: string;
  bio: string;
  location: string;
  skills: string[];
  github?: string;
  linkedin?: string;
  website?: string;
  createdAt: string;
}

export interface EventSpeaker {
  id: string;
  name: string;
  role: string;
  company: string;
  avatar: string;
  bio: string;
}

export interface EventAgendaItem {
  id: string;
  time: string;
  title: string;
  description: string;
  speakerId?: string;
}

export interface TicketTier {
  id: string;
  name: string;
  description: string;
  price: number;
  available: number;
  sold: number;
  perks: string[];
}

export interface Event {
  id: string;
  title: string;
  slug: string;
  tagline: string;
  description: string;
  category: 'Tech' | 'AI' | 'Web3' | 'Design' | 'Open Source' | 'DevOps';
  mode: 'IN_PERSON' | 'ONLINE' | 'HYBRID';
  date: string;
  endDate: string;
  time: string;
  location: string;
  venueName: string;
  address: string;
  bannerImage: string;
  organizerId: string;
  organizerName: string;
  organizerAvatar: string;
  organizerEmail: string;
  capacity: number;
  registeredCount: number;
  isFeatured: boolean;
  status: 'DRAFT' | 'PUBLISHED' | 'COMPLETED' | 'CANCELLED';
  ticketTiers: TicketTier[];
  speakers: EventSpeaker[];
  agenda: EventAgendaItem[];
  rules: string[];
  faqs: { question: string; answer: string }[];
  tags: string[];
  createdAt: string;
}

export interface Registration {
  id: string;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  eventLocation: string;
  userId: string;
  userName: string;
  userEmail: string;
  ticketTierId: string;
  ticketTierName: string;
  pricePaid: number;
  status: 'CONFIRMED' | 'PENDING' | 'CANCELLED';
  checkInStatus: 'CHECKED_IN' | 'NOT_CHECKED_IN';
  checkInTime?: string;
  qrCodeToken: string;
  ticketId: string;
  registeredAt: string;
}

export interface HackathonTrack {
  id: string;
  title: string;
  description: string;
  prizePool: string;
  iconName: string;
}

export interface ProblemStatement {
  id: string;
  title: string;
  trackId: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  deliverables: string[];
}

export interface RubricCriteria {
  id: string;
  name: string;
  description: string;
  weight: number; // percentage, e.g. 25
  maxScore: number; // usually 10
}

export interface Hackathon {
  id: string;
  title: string;
  tagline: string;
  description: string;
  organizerName: string;
  organizerAvatar: string;
  bannerImage: string;
  prizePool: string;
  mode: 'ONLINE' | 'IN_PERSON' | 'HYBRID';
  status: 'UPCOMING' | 'LIVE' | 'JUDGING' | 'COMPLETED';
  registrationDeadline: string;
  startDate: string;
  endDate: string;
  teamSizeMin: number;
  teamSizeMax: number;
  tracks: HackathonTrack[];
  problemStatements: ProblemStatement[];
  rubric: RubricCriteria[];
  sponsors: { name: string; tier: string; logo: string }[];
  judges: { id: string; name: string; title: string; company: string; avatar: string }[];
  rules: string[];
  registeredTeamsCount: number;
  submissionsCount: number;
}

export interface HackathonTeam {
  id: string;
  hackathonId: string;
  name: string;
  leadId: string;
  leadName: string;
  leadEmail: string;
  members: {
    userId: string;
    name: string;
    role: 'Lead' | 'Frontend' | 'Backend' | 'Designer' | 'AI Engineer';
    avatar: string;
  }[];
  trackId?: string;
  inviteCode: string;
  locked: boolean;
  createdAt: string;
}

export interface ProjectSubmission {
  id: string;
  hackathonId: string;
  hackathonTitle: string;
  teamId: string;
  teamName: string;
  title: string;
  tagline: string;
  trackId: string;
  trackTitle: string;
  repoUrl: string;
  demoUrl: string;
  videoUrl?: string;
  pitchDeckUrl?: string;
  description: string;
  challenges: string;
  techStack: string[];
  screenshots: string[];
  submittedAt: string;
  status: 'SUBMITTED' | 'UNDER_REVIEW' | 'EVALUATED';
  averageScore?: number;
}

export interface JudgeEvaluation {
  id: string;
  submissionId: string;
  judgeId: string;
  judgeName: string;
  scores: { [criteriaId: string]: number }; // criteriaId -> score 0..10
  weightedTotal: number;
  privateNotes: string;
  publicFeedback: string;
  evaluatedAt: string;
}

export interface LeaderboardEntry {
  rank: number;
  teamId: string;
  teamName: string;
  projectTitle: string;
  trackTitle: string;
  totalScore: number;
  prizeWon?: string;
  demoUrl: string;
  repoUrl: string;
}

export interface Community {
  id: string;
  name: string;
  handle: string;
  tagline: string;
  description: string;
  category: string;
  location: string;
  avatar: string;
  bannerImage: string;
  membersCount: number;
  eventsCount: number;
  admins: { name: string; role: string; avatar: string }[];
  rules: string[];
  discussionsCount: number;
  isFeatured: boolean;
}

export interface Certificate {
  id: string;
  certificateNumber: string;
  recipientName: string;
  recipientEmail: string;
  eventName: string;
  type: 'PARTICIPATION' | 'WINNER' | 'SPEAKER' | 'ORGANIZER';
  issueDate: string;
  issuerName: string;
  issuerDesignation: string;
  qrVerificationUrl: string;
  awardTitle?: string;
}

export interface InAppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'EVENT' | 'HACKATHON' | 'TICKET' | 'SUBMISSION' | 'SYSTEM';
  read: boolean;
  createdAt: string;
  actionUrl?: string;
}
