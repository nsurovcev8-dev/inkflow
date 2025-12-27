
export enum InquiryStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  DECLINED = 'declined',
  DISCUSSING = 'discussing',
  PAYMENT_PENDING = 'payment_pending',
  BOOKED = 'booked',
  COMPLETED = 'completed'
}

export enum BodyPart {
  HEAD = 'HEAD',
  CHEST = 'CHEST',
  BACK = 'BACK',
  ARMS = 'ARMS',
  LEGS = 'LEGS',
  OTHER = 'OTHER'
}

export interface Inquiry {
  id: string;
  clientName: string;
  clientContact: string; // Added contact info
  description: string;
  budget: string;
  sizeCm: number;
  bodyPart: BodyPart;
  photos: string[];
  status: InquiryStatus;
  createdAt: string;
  declineReason?: string;
  quotedPrice?: number;
  currency?: string;
  durationMinutes?: number;
  depositRequired?: number;
  masterComment?: string;
  selectedSlot?: string;
  aiInsights?: {
    style: string;
    complexity: string;
    suggestion: string;
  };
}

export interface HealingMilestone {
  day: number;
  task: string;
  description: string;
}
