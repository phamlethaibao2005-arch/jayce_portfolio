import {
  AudioLines,
  Bell,
  Calculator,
  CircleDot,
  ClipboardCheck,
  CreditCard,
  Database,
  Download,
  FileSpreadsheet,
  FileText,
  Gauge,
  LifeBuoy,
  Lock,
  Mic,
  RefreshCw,
  ScanLine,
  Send,
  ShieldCheck,
  Sparkles,
  Ticket,
  Webhook,
  type LucideIcon,
  type LucideProps,
} from "lucide-react";

// Case-study data refers to icons by key so it can cross the server → client
// boundary as plain strings.
const ICONS: Record<string, LucideIcon> = {
  audio: AudioLines,
  bell: Bell,
  calculator: Calculator,
  "clipboard-check": ClipboardCheck,
  "credit-card": CreditCard,
  database: Database,
  download: Download,
  "file-spreadsheet": FileSpreadsheet,
  "file-text": FileText,
  gauge: Gauge,
  "life-buoy": LifeBuoy,
  lock: Lock,
  mic: Mic,
  refresh: RefreshCw,
  scan: ScanLine,
  send: Send,
  "shield-check": ShieldCheck,
  sparkles: Sparkles,
  ticket: Ticket,
  webhook: Webhook,
};

export function CaseIcon({ name, ...props }: { name: string } & LucideProps) {
  const Icon = ICONS[name] ?? CircleDot;
  return <Icon {...props} />;
}
