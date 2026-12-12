// Table centrale des icônes (clé texte → composant lucide) pour le registre & le shell.
import {
  Newspaper, Building2, Handshake, Target, Flag, Droplet, LayoutGrid, HelpCircle, FileText,
  Scale, FlaskConical, LineChart, MapPin, Landmark, ScrollText, Image, Building, UserCog,
  BarChart3, Receipt, Settings, Coins,
  Plus, Search, Pencil, Trash2, RotateCcw, X, Check, LogOut, ShieldCheck, KeyRound, Lock,
  ChevronRight, ChevronLeft, ChevronDown, Menu, Save, Eye, Languages, Sparkles, AlertTriangle, Home,
  Filter, ArrowLeft, ArrowUp, ArrowDown, Globe, Star, CircleDot, Mail, MailCheck, Upload, Download,
  Bold, Italic, Underline, Heading2, Heading3, List, ListOrdered, Quote,
  Link2, AlignLeft, AlignCenter, AlignRight, Undo2, Redo2, Inbox, type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  Newspaper, Building2, Handshake, Target, Flag, Droplet, LayoutGrid, HelpCircle, FileText,
  Scale, FlaskConical, LineChart, MapPin, Landmark, ScrollText, Image, Building, UserCog,
  BarChart3, Receipt, Settings, Coins,
  Plus, Search, Pencil, Trash2, RotateCcw, X, Check, LogOut, ShieldCheck, KeyRound, Lock,
  ChevronRight, ChevronLeft, ChevronDown, Menu, Save, Eye, Languages, Sparkles, AlertTriangle, Home,
  Filter, ArrowLeft, ArrowUp, ArrowDown, Globe, Star, CircleDot, Mail, MailCheck, Upload, Download,
  Bold, Italic, Underline, Heading2, Heading3, List, ListOrdered, Quote,
  Link2, AlignLeft, AlignCenter, AlignRight, Undo2, Redo2, Inbox,
};

export function Icon({ name, size = 18, className }: { name: string; size?: number; className?: string }) {
  const C = ICONS[name] || CircleDot;
  return <C size={size} className={className} aria-hidden="true" />;
}
