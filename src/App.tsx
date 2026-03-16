import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Car, 
  FileText, 
  Bell, 
  LayoutDashboard, 
  Search, 
  Globe, 
  Menu, 
  X,
  Plus,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Clock,
  Trash2,
  Download,
  UploadCloud,
  CreditCard,
  Lock,
  User,
  TrendingUp,
  PieChart,
  BarChart,
  Check,
  Zap,
  Crown,
  Building,
  Share2,
  History,
  Settings,
  MessageSquare,
  Mic,
  Volume2,
  VolumeX,
  Send,
  FileUp,
  Paperclip,
  FileSearch,
  Phone,
  PhoneOff,
  Activity,
  MapPin,
  Scale,
  Database,
  Fingerprint,
  ShieldAlert,
  AlertTriangle,
  Copy,
  Camera,
  RefreshCw,
  ChevronDown,
  LayoutGrid,
  ArrowLeft,
  ExternalLink,
  Calendar,
  Eye,
  Calculator,
  Users,
  Book,
  Truck,
  HeartPulse,
  Map as MapIcon,
  ShieldCheck as ShieldCheckIcon,
  Award,
  BookOpen,
  Briefcase,
  LogOut,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useDropzone } from 'react-dropzone';
import { format } from 'date-fns';
import { cn } from './lib/utils';
import { Language, AuditResult, CarValuationResult, Document, Reminder, CaseReportResult, ScannerResult, DutyCalculatorResult, Notification, Transaction } from './types';
import { 
  analyzeCustomsDocument, 
  estimateCarValue, 
  generalCustomsAudit, 
  analyzeCustomsCaseDocument, 
  scanCustomsDeclarationDocuments,
  customerSupportChat,
  customerSupportChatStream,
  generateSpeech,
  getAiInstance,
  analyzeCustomsCaseExplanation,
  getGlossaryDefinition
} from './services/gemini';
import { Modality } from "@google/genai";
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

// --- Components ---

const SplashScreen = ({ onComplete, lang }: { onComplete: () => void, lang: Language }) => {
  useEffect(() => {
    const timer = setTimeout(onComplete, 2500);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div 
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-primary to-secondary text-white"
    >
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ 
          type: "spring",
          stiffness: 260,
          damping: 20,
          duration: 0.8
        }}
        className="w-32 h-32 bg-white/20 backdrop-blur-xl rounded-3xl flex items-center justify-center shadow-2xl border border-white/30 mb-8"
      >
        <ShieldCheck className="w-16 h-16 text-white" />
      </motion.div>
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="text-center"
      >
        <h1 className="text-4xl font-display font-bold tracking-tight mb-2">
          {lang === 'ar' ? 'فيجن جيت' : 'VisionGate'}
        </h1>
        <div className="flex items-center justify-center gap-2">
          <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
          <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
          <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </motion.div>
    </motion.div>
  );
};

const SidebarItem = ({ 
  icon: Icon, 
  label, 
  active, 
  onClick, 
  lang,
  className
}: { 
  icon: any, 
  label: string, 
  active: boolean, 
  onClick: () => void,
  lang: Language,
  className?: string
}) => (
  <button
    onClick={onClick}
    className={cn(
      "flex items-center w-full px-4 py-3 mb-1 rounded-xl transition-all duration-300 group",
      active 
        ? "bg-primary text-white shadow-lg shadow-primary/20" 
        : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-primary dark:hover:text-white",
      className
    )}
  >
    <Icon className={cn("w-5 h-5 transition-transform duration-300 group-hover:scale-110", lang === 'ar' ? "ml-3" : "mr-3")} />
    <span className="font-medium font-display">{label}</span>
  </button>
);

const Card = ({ children, className, onClick, id }: { children: React.ReactNode, className?: string, onClick?: () => void, id?: string }) => (
  <motion.div 
    id={id}
    whileHover={onClick ? { y: -4, scale: 1.01 } : {}}
    whileTap={onClick ? { scale: 0.98 } : {}}
    onClick={onClick}
    className={cn(
      "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-3xl border shadow-sm dark:shadow-xl overflow-hidden transition-all duration-300", 
      className, 
      onClick && "cursor-pointer hover:shadow-xl hover:border-primary/30"
    )}
  >
    {children}
  </motion.div>
);

const BottomNav = ({ activeTab, setActiveTab, t, lang }: any) => (
  <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 glass border-t border-slate-200 dark:border-slate-800 px-6 py-3 flex items-center justify-between">
    <button onClick={() => setActiveTab('dashboard')} className={cn("flex flex-col items-center gap-1", activeTab === 'dashboard' ? "text-primary" : "text-slate-400")}>
      <LayoutDashboard className="w-6 h-6" />
      <span className="text-[10px] font-bold uppercase">{t.dashboard}</span>
    </button>
    <button onClick={() => setActiveTab('audit')} className={cn("flex flex-col items-center gap-1", activeTab === 'audit' ? "text-primary" : "text-slate-400")}>
      <ShieldCheck className="w-6 h-6" />
      <span className="text-[10px] font-bold uppercase">{t.audit}</span>
    </button>
    <button onClick={() => setActiveTab('cases')} className={cn("flex flex-col items-center gap-1", activeTab === 'cases' ? "text-primary" : "text-slate-400")}>
      <AlertCircle className="w-6 h-6" />
      <span className="text-[10px] font-bold uppercase">{t.cases}</span>
    </button>
    <button onClick={() => setActiveTab('profile')} className={cn("flex flex-col items-center gap-1", activeTab === 'profile' ? "text-primary" : "text-slate-400")}>
      <User className="w-6 h-6" />
      <span className="text-[10px] font-bold uppercase">{t.profile}</span>
    </button>
  </div>
);

const NotificationCenter = ({ notifications, setNotifications, lang, t, darkMode, setActiveTab }: any) => {
  const [isOpen, setIsOpen] = useState(false);
  const unreadCount = notifications.filter((n: any) => !n.read).length;

  const markAllRead = () => {
    setNotifications(notifications.map((n: any) => ({ ...n, read: true })));
  };

  const markRead = (id: string) => {
    setNotifications(notifications.map((n: any) => n.id === id ? { ...n, read: true } : n));
  };

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "p-3 rounded-2xl transition-all relative group",
          darkMode ? "bg-slate-900 text-slate-300 hover:bg-slate-800" : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200"
        )}
      >
        <Bell className={cn("w-6 h-6 transition-transform group-hover:rotate-12", unreadCount > 0 && "animate-pulse text-primary")} />
        {unreadCount > 0 && (
          <span className="absolute top-2 right-2 w-5 h-5 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900">
            {unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
            <motion.div 
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className={cn(
                "absolute end-0 mt-4 w-96 rounded-3xl shadow-2xl z-50 overflow-hidden border",
                darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100"
              )}
            >
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h3 className="font-bold font-display">{t.notifications}</h3>
                {unreadCount > 0 && (
                  <button onClick={markAllRead} className="text-xs text-primary font-bold hover:underline">
                    {t.markAllRead}
                  </button>
                )}
              </div>
              <div className="max-h-[400px] overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-12 text-center">
                    <Bell className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                    <p className="text-slate-400 text-sm">{t.noNotifications}</p>
                  </div>
                ) : (
                  notifications.map((n: any) => (
                    <div 
                      key={n.id} 
                      onClick={() => {
                        markRead(n.id);
                        if (n.relatedId) setActiveTab('transactions');
                      }}
                      className={cn(
                        "p-5 border-b border-slate-50 dark:border-slate-800/50 cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 relative",
                        !n.read && "bg-primary/5"
                      )}
                    >
                      {!n.read && <div className="absolute start-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-primary rounded-full" />}
                      <div className="flex gap-4">
                        <div className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                          n.type === 'warning' ? "bg-amber-100 text-amber-600" : 
                          n.type === 'success' ? "bg-emerald-100 text-emerald-600" : 
                          "bg-blue-100 text-blue-600"
                        )}>
                          {n.type === 'warning' ? <AlertTriangle className="w-5 h-5" /> : 
                           n.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : 
                           <Bell className="w-5 h-5" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm mb-1">{lang === 'ar' ? n.titleAr : n.titleEn}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{lang === 'ar' ? n.messageAr : n.messageEn}</p>
                          <p className="text-[10px] text-slate-400 mt-2 font-medium">{format(new Date(n.date), 'PPp')}</p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 text-center">
                <button onClick={() => setIsOpen(false)} className="text-xs font-bold text-slate-500 hover:text-slate-700">
                  {lang === 'ar' ? 'إغلاق' : 'Close'}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

function TransactionTrackerView({ lang, t, transactions, darkMode }: any) {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-8"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className={cn("text-4xl font-display font-bold", darkMode ? "text-white" : "text-slate-900")}>
            {t.transactions}
          </h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium mt-2">
            {lang === 'ar' ? 'تتبع حالة معاملاتك وملاحظات الجمارك في وقت حقيقي.' : 'Track your transaction status and customs notes in real-time.'}
          </p>
        </div>
        <button className="bg-primary text-white px-8 py-4 rounded-2xl font-bold shadow-xl shadow-primary/20 hover:bg-primary/90 transition-all flex items-center justify-center gap-2">
          <Plus className="w-5 h-5" />
          {lang === 'ar' ? 'معاملة جديدة' : 'New Transaction'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {transactions.map((tr: any) => (
          <Card key={tr.id} className="p-8 group hover:border-primary/50 transition-all duration-500">
            <div className="flex flex-col lg:flex-row gap-8">
              <div className="lg:w-1/4 space-y-4">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center",
                    tr.status === 'approved' ? "bg-emerald-100 text-emerald-600" :
                    tr.status === 'action_required' ? "bg-rose-100 text-rose-600" :
                    "bg-blue-100 text-blue-600"
                  )}>
                    {tr.status === 'approved' ? <CheckCircle2 className="w-6 h-6" /> :
                     tr.status === 'action_required' ? <AlertCircle className="w-6 h-6" /> :
                     <Clock className="w-6 h-6" />}
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{lang === 'ar' ? 'رقم المعاملة' : 'Transaction #'}</p>
                    <p className="text-xl font-display font-bold text-slate-900 dark:text-white">{tr.number}</p>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-600 dark:text-slate-300">{lang === 'ar' ? tr.typeAr : tr.typeEn}</p>
                  <p className="text-xs text-slate-400">{tr.date}</p>
                </div>
              </div>

              <div className="flex-1 space-y-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">{t.progress}</span>
                  <span className="text-sm font-bold text-primary">{tr.progress}%</span>
                </div>
                <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${tr.progress}%` }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    className={cn(
                      "h-full rounded-full",
                      tr.status === 'approved' ? "bg-emerald-500" :
                      tr.status === 'action_required' ? "bg-rose-500" :
                      "bg-primary"
                    )}
                  />
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[1, 2, 3, 4].map((step) => (
                    <div key={step} className={cn(
                      "h-1 rounded-full",
                      tr.progress >= step * 25 ? "bg-primary" : "bg-slate-100 dark:bg-slate-800"
                    )} />
                  ))}
                </div>
              </div>

              <div className="lg:w-1/3 p-6 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-slate-100 dark:border-slate-800 space-y-4">
                <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold">
                  <MessageSquare className="w-5 h-5 text-primary" />
                  {t.notes}
                </div>
                {tr.notesAr || tr.notesEn ? (
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {lang === 'ar' ? tr.notesAr : tr.notesEn}
                  </p>
                ) : (
                  <p className="text-sm text-slate-400 italic">
                    {lang === 'ar' ? 'لا توجد ملاحظات حالياً.' : 'No notes at the moment.'}
                  </p>
                )}
                {tr.status === 'action_required' && (
                  <button className="w-full py-3 bg-rose-500 text-white rounded-xl font-bold text-sm hover:bg-rose-600 transition-all flex items-center justify-center gap-2 shadow-lg shadow-rose-500/20">
                    <UploadCloud className="w-4 h-4" />
                    {lang === 'ar' ? 'رفع المستند المطلوب' : 'Upload Required Doc'}
                  </button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </motion.div>
  );
}

// --- Main App ---

function CalculatorView({ lang }: { lang: Language }) {
  const [itemType, setItemType] = useState('electronics');
  const [value, setValue] = useState('');
  const [origin, setOrigin] = useState('');
  const [result, setResult] = useState<DutyCalculatorResult | null>(null);

  const categories = [
    { id: 'electronics', ar: 'إلكترونيات', en: 'Electronics', rate: 0.05 },
    { id: 'luxury', ar: 'بضائع فاخرة', en: 'Luxury Goods', rate: 0.15 },
    { id: 'clothing', ar: 'ملابس ومنسوجات', en: 'Clothing & Textiles', rate: 0.10 },
    { id: 'food', ar: 'مواد غذائية', en: 'Food Items', rate: 0.00 },
    { id: 'medical', ar: 'مستلزمات طبية', en: 'Medical Supplies', rate: 0.00 },
    { id: 'industrial', ar: 'معدات صناعية', en: 'Industrial Equipment', rate: 0.05 },
    { id: 'general', ar: 'بضائع عامة', en: 'General Goods', rate: 0.10 },
  ];

  const calculate = () => {
    const val = parseFloat(value) || 0;
    const category = categories.find(c => c.id === itemType);
    const dutyRate = category ? category.rate : 0.10;
    const vatRate = 0.05;
    
    const dutyAmount = val * dutyRate;
    const vatAmount = (val + dutyAmount) * vatRate;
    const totalFees = dutyAmount + vatAmount;

    setResult({
      dutyRate: dutyRate * 100,
      dutyAmount,
      vatRate: vatRate * 100,
      vatAmount,
      totalFees,
      currency: 'AED',
      notesAr: 'هذه الحسابات تقديرية بناءً على البيانات المدخلة والقوانين الحالية. قد تختلف الرسوم الفعلية عند التفتيش.',
      notesEn: 'These calculations are estimates based on input data and current regulations. Actual fees may vary upon inspection.'
    });
  };

  const reset = () => {
    setValue('');
    setOrigin('');
    setResult(null);
    setItemType('electronics');
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-4xl mx-auto space-y-8"
    >
      <div className="text-center space-y-4">
        <div className="w-20 h-20 bg-primary/10 text-primary rounded-[2rem] flex items-center justify-center mx-auto shadow-xl shadow-primary/5">
          <Calculator className="w-10 h-10" />
        </div>
        <h2 className="text-4xl font-display font-bold text-slate-900 dark:text-white">
          {lang === 'ar' ? 'حاسبة الرسوم الجمركية الذكية' : 'Smart Customs Duty Calculator'}
        </h2>
        <p className="text-slate-500 dark:text-slate-400 text-lg max-w-xl mx-auto">
          {lang === 'ar' ? 'احسب الرسوم والضرائب المتوقعة لشحناتك في ثوانٍ بناءً على القوانين المحدثة.' : 'Calculate expected duties and taxes for your shipments in seconds based on updated regulations.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="p-8 space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              {lang === 'ar' ? 'فئة البضاعة' : 'Item Category'}
            </label>
            <select 
              value={itemType}
              onChange={(e) => setItemType(e.target.value)}
              className="w-full p-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl font-bold focus:ring-2 focus:ring-primary transition-all"
            >
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{lang === 'ar' ? cat.ar : cat.en}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              {lang === 'ar' ? 'قيمة البضاعة (AED)' : 'Item Value (AED)'}
            </label>
            <div className="relative">
              <input 
                type="number"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="0.00"
                className="w-full p-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl font-bold focus:ring-2 focus:ring-primary transition-all"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">AED</span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              {lang === 'ar' ? 'بلد المنشأ' : 'Country of Origin'}
            </label>
            <input 
              type="text"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              placeholder={lang === 'ar' ? 'مثال: الصين' : 'e.g. China'}
              className="w-full p-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl font-bold focus:ring-2 focus:ring-primary transition-all"
            />
          </div>

          <div className="flex gap-4 pt-4">
            <button 
              onClick={reset}
              className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-2xl font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
            >
              {lang === 'ar' ? 'مسح' : 'Clear'}
            </button>
            <button 
              onClick={calculate}
              className="flex-[2] py-4 bg-primary text-white rounded-2xl font-bold text-lg hover:bg-primary/90 transition-all shadow-xl shadow-primary/20"
            >
              {lang === 'ar' ? 'احسب الآن' : 'Calculate Now'}
            </button>
          </div>
        </Card>

        <AnimatePresence mode="wait">
          {result ? (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="h-full"
            >
              <Card className="p-8 bg-slate-900 text-white border-none h-full flex flex-col relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
                
                <div className="relative z-10 flex flex-col h-full">
                  <h3 className="text-xl font-display font-bold mb-8 flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center">
                      <Calculator className="w-6 h-6 text-primary" />
                    </div>
                    {lang === 'ar' ? 'تفاصيل الرسوم المتوقعة' : 'Estimated Duty Details'}
                  </h3>

                  <div className="space-y-6 flex-1">
                    <div className="flex justify-between items-center pb-4 border-b border-white/10">
                      <span className="text-slate-400 font-medium">{lang === 'ar' ? 'نسبة الرسم الجمركي' : 'Duty Rate'}</span>
                      <span className="font-bold text-lg">{result.dutyRate}%</span>
                    </div>
                    <div className="flex justify-between items-center pb-4 border-b border-white/10">
                      <span className="text-slate-400 font-medium">{lang === 'ar' ? 'قيمة الرسم الجمركي' : 'Duty Amount'}</span>
                      <span className="font-bold text-lg">{result.dutyAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })} {result.currency}</span>
                    </div>
                    <div className="flex justify-between items-center pb-4 border-b border-white/10">
                      <span className="text-slate-400 font-medium">{lang === 'ar' ? 'ضريبة القيمة المضافة' : 'VAT (5%)'}</span>
                      <span className="font-bold text-lg">{result.vatAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })} {result.currency}</span>
                    </div>
                    
                    <div className="mt-auto pt-8">
                      <div className="p-6 bg-primary/10 rounded-2xl border border-primary/20">
                        <div className="flex justify-between items-center">
                          <span className="text-primary font-bold text-lg">{lang === 'ar' ? 'إجمالي الرسوم' : 'Total Fees'}</span>
                          <div className="text-right">
                            <span className="block text-3xl font-display font-bold text-primary">
                              {result.totalFees.toLocaleString(undefined, { minimumFractionDigits: 2 })} {result.currency}
                            </span>
                            <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Estimated</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 flex items-start gap-3 p-4 bg-white/5 rounded-xl border border-white/10">
                    <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <p className="text-[10px] text-slate-400 leading-relaxed italic">
                      {lang === 'ar' ? result.notesAr : result.notesEn}
                    </p>
                  </div>
                </div>
              </Card>
            </motion.div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2.5rem]">
              <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-3xl flex items-center justify-center text-slate-400 mb-6">
                <Calculator className="w-10 h-10" />
              </div>
              <p className="text-slate-500 font-medium">
                {lang === 'ar' ? 'أدخل البيانات المطلوبة لعرض النتائج' : 'Enter the required data to view results'}
              </p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function ExpertMarketplaceView({ lang }: { lang: Language }) {
  const experts = [
    {
      id: 1,
      name: lang === 'ar' ? 'د. أحمد المنصوري' : 'Dr. Ahmed Al Mansoori',
      role: lang === 'ar' ? 'خبير تشريعات جمركية' : 'Customs Legislation Expert',
      rating: 4.9,
      reviews: 128,
      image: 'https://picsum.photos/seed/expert1/200/200',
      specialty: lang === 'ar' ? 'قضايا التهريب والتقييم' : 'Smuggling & Valuation Cases',
      experience: '15+ Years'
    },
    {
      id: 2,
      name: lang === 'ar' ? 'سارة الهاشمي' : 'Sarah Al Hashimi',
      role: lang === 'ar' ? 'مستشار تصنيف HS' : 'HS Classification Consultant',
      rating: 4.8,
      reviews: 95,
      image: 'https://picsum.photos/seed/expert2/200/200',
      specialty: lang === 'ar' ? 'التصنيف الكيميائي والتقني' : 'Chemical & Technical Class.',
      experience: '10+ Years'
    },
    {
      id: 3,
      name: lang === 'ar' ? 'محمد عبدالله' : 'Mohammed Abdullah',
      role: lang === 'ar' ? 'خبير إجراءات تخليص' : 'Clearance Procedures Expert',
      rating: 5.0,
      reviews: 210,
      image: 'https://picsum.photos/seed/expert3/200/200',
      specialty: lang === 'ar' ? 'المنافذ البحرية والجوية' : 'Sea & Air Ports Procedures',
      experience: '20+ Years'
    }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-8"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-4xl font-display font-bold text-slate-900 dark:text-white">
            {lang === 'ar' ? 'سوق الخبراء المعتمدين' : 'Certified Expert Marketplace'}
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">
            {lang === 'ar' ? 'تواصل مع أفضل المستشارين الجمركيين لحل قضاياك المعقدة.' : 'Connect with top customs consultants to solve your complex cases.'}
          </p>
        </div>
        <button className="px-6 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-all flex items-center gap-2">
          <Users className="w-5 h-5" />
          {lang === 'ar' ? 'كن خبيراً معنا' : 'Join as Expert'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {experts.map((expert) => (
          <Card key={expert.id} className="p-8 group hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500 border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-6 mb-8">
              <div className="relative">
                <img src={expert.image} alt={expert.name} className="w-20 h-20 rounded-2xl object-cover shadow-lg" />
                <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-emerald-500 border-4 border-white dark:border-slate-900 rounded-full flex items-center justify-center">
                  <Check className="w-4 h-4 text-white" />
                </div>
              </div>
              <div>
                <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white group-hover:text-primary transition-colors">
                  {expert.name}
                </h3>
                <p className="text-sm text-slate-500 font-medium">{expert.role}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">
                  {lang === 'ar' ? 'الخبرة' : 'Experience'}
                </p>
                <p className="font-bold text-slate-900 dark:text-white">{expert.experience}</p>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">
                  {lang === 'ar' ? 'التقييم' : 'Rating'}
                </p>
                <div className="flex items-center gap-1">
                  <span className="font-bold text-slate-900 dark:text-white">{expert.rating}</span>
                  <span className="text-amber-500">★</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                <Award className="w-4 h-4 text-primary" />
                <span className="font-medium">{expert.specialty}</span>
              </div>
              <button className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2">
                <MessageSquare className="w-5 h-5" />
                {lang === 'ar' ? 'حجز استشارة' : 'Book Consultation'}
              </button>
            </div>
          </Card>
        ))}
      </div>
    </motion.div>
  );
}

function ComplianceHealthView({ lang }: { lang: Language }) {
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [requestSubmitted, setRequestSubmitted] = useState(false);
  const [certType, setCertType] = useState('golden');

  const metrics = [
    {
      label: lang === 'ar' ? 'دقة التصنيف' : 'Classification Accuracy',
      value: 94,
      status: 'excellent',
      desc: lang === 'ar' ? 'تصنيفاتك تتماشى مع المعايير العالمية.' : 'Your classifications align with global standards.'
    },
    {
      label: lang === 'ar' ? 'اكتمال المستندات' : 'Document Completion',
      value: 78,
      status: 'warning',
      desc: lang === 'ar' ? 'بعض الملفات تفتقر لشهادات المنشأ الأصلية.' : 'Some files lack original certificates of origin.'
    },
    {
      label: lang === 'ar' ? 'سرعة التخليص' : 'Clearance Speed',
      value: 88,
      status: 'good',
      desc: lang === 'ar' ? 'أداءك أسرع من المتوسط بـ 12%.' : 'Your performance is 12% faster than average.'
    },
    {
      label: lang === 'ar' ? 'معدل المخالفات' : 'Violation Rate',
      value: 2,
      status: 'excellent',
      desc: lang === 'ar' ? 'معدل منخفض جداً، استمر في هذا الأداء.' : 'Very low rate, keep up this performance.'
    }
  ];

  const handleRequest = (e: React.FormEvent) => {
    e.preventDefault();
    setRequestSubmitted(true);
    setTimeout(() => {
      setShowRequestForm(false);
      setRequestSubmitted(false);
    }, 3000);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-8"
    >
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 bg-emerald-500/10 text-emerald-500 rounded-3xl flex items-center justify-center shadow-xl shadow-emerald-500/10">
          <HeartPulse className="w-10 h-10" />
        </div>
        <div>
          <h2 className="text-4xl font-display font-bold text-slate-900 dark:text-white">
            {lang === 'ar' ? 'تقرير الصحة الجمركية' : 'Customs Health Report'}
          </h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium">
            {lang === 'ar' ? 'تحليل شامل لمستوى امتثالك للقوانين الجمركية.' : 'Comprehensive analysis of your compliance with customs laws.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {metrics.map((m, idx) => (
          <Card key={idx} className="p-8 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-40 h-40 bg-slate-50 dark:bg-slate-800/50 rounded-full -mr-20 -mt-20 group-hover:scale-150 transition-transform duration-700" />
            
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white">{m.label}</h3>
                <div className={cn(
                  "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest",
                  m.status === 'excellent' ? "bg-emerald-100 text-emerald-600" : "bg-amber-100 text-amber-600"
                )}>
                  {m.status === 'excellent' ? (lang === 'ar' ? 'ممتاز' : 'Excellent') : (lang === 'ar' ? 'يحتاج تحسين' : 'Needs Improvement')}
                </div>
              </div>

              <div className="flex items-end gap-4 mb-6">
                <span className="text-6xl font-display font-bold text-slate-900 dark:text-white">{m.value}%</span>
                <div className="flex-1 h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-3">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${m.value}%` }}
                    transition={{ duration: 1, delay: idx * 0.2 }}
                    className={cn(
                      "h-full rounded-full",
                      m.status === 'excellent' ? "bg-emerald-500" : "bg-amber-500"
                    )}
                  />
                </div>
              </div>

              <p className="text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
                {m.desc}
              </p>
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-8 bg-slate-900 text-white border-none">
        <div className="flex flex-col md:flex-row items-center gap-8">
          <div className="w-24 h-24 bg-primary/20 rounded-full flex items-center justify-center shrink-0">
            <ShieldCheckIcon className="w-12 h-12 text-primary" />
          </div>
          <div className="flex-1 space-y-4 text-center md:text-start">
            <h3 className="text-2xl font-display font-bold">
              {lang === 'ar' ? 'احصل على شهادة الامتثال الذهبية' : 'Get the Golden Compliance Certificate'}
            </h3>
            <p className="text-slate-400 font-medium">
              {lang === 'ar' 
                ? 'عند وصولك لمعدل امتثال 95%، ستحصل على شهادة رسمية تمنحك أولوية في التخليص الجمركي.' 
                : 'When you reach a 95% compliance rate, you will receive an official certificate giving you priority in customs clearance.'}
            </p>
            <button 
              onClick={() => setShowRequestForm(true)}
              className="px-8 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-all"
            >
              {lang === 'ar' ? 'طلب الشهادة' : 'Request Certificate'}
            </button>
          </div>
        </div>
      </Card>

      <AnimatePresence>
        {showRequestForm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowRequestForm(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800"
            >
              <div className="p-8">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
                    {lang === 'ar' ? 'طلب شهادة جمركية' : 'Request Customs Certificate'}
                  </h3>
                  <button onClick={() => setShowRequestForm(false)} className="p-2 text-slate-400 hover:text-primary transition-colors">
                    <X className="w-6 h-6" />
                  </button>
                </div>

                {requestSubmitted ? (
                  <div className="py-12 text-center space-y-4">
                    <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-10 h-10" />
                    </div>
                    <h4 className="text-xl font-bold text-slate-900 dark:text-white">
                      {lang === 'ar' ? 'تم إرسال طلبك بنجاح' : 'Request Submitted Successfully'}
                    </h4>
                    <p className="text-slate-500 dark:text-slate-400">
                      {lang === 'ar' ? 'سيتم مراجعة طلبك والرد عليك خلال 24 ساعة.' : 'Your request will be reviewed and we will respond within 24 hours.'}
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleRequest} className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        {lang === 'ar' ? 'نوع الشهادة' : 'Certificate Type'}
                      </label>
                      <select 
                        value={certType}
                        onChange={(e) => setCertType(e.target.value)}
                        className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-primary outline-none font-medium"
                      >
                        <option value="golden">{lang === 'ar' ? 'شهادة الامتثال الذهبية' : 'Golden Compliance Certificate'}</option>
                        <option value="origin">{lang === 'ar' ? 'شهادة منشأ' : 'Certificate of Origin'}</option>
                        <option value="exit">{lang === 'ar' ? 'شهادة خروج' : 'Exit Certificate'}</option>
                        <option value="valuation">{lang === 'ar' ? 'شهادة تقييم سيارة' : 'Car Valuation Certificate'}</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        {lang === 'ar' ? 'ملاحظات إضافية' : 'Additional Notes'}
                      </label>
                      <textarea 
                        rows={4}
                        placeholder={lang === 'ar' ? 'اكتب أي تفاصيل إضافية هنا...' : 'Write any additional details here...'}
                        className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-primary outline-none font-medium resize-none"
                      />
                    </div>

                    <button 
                      type="submit"
                      className="w-full py-4 bg-primary text-white rounded-2xl font-bold text-lg hover:bg-primary/90 transition-all shadow-xl shadow-primary/20"
                    >
                      {lang === 'ar' ? 'إرسال الطلب' : 'Submit Request'}
                    </button>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 border-l-4 border-l-emerald-500">
          <h4 className="font-bold text-slate-900 dark:text-white mb-2">{lang === 'ar' ? 'نصيحة اليوم' : 'Tip of the Day'}</h4>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {lang === 'ar' 
              ? 'تأكد من مطابقة الوصف في الفاتورة مع شهادة المنشأ لتجنب التأخير في التدقيق.' 
              : 'Ensure the description on the invoice matches the certificate of origin to avoid audit delays.'}
          </p>
        </Card>
        <Card className="p-6 border-l-4 border-l-amber-500">
          <h4 className="font-bold text-slate-900 dark:text-white mb-2">{lang === 'ar' ? 'تنبيه تنظيمي' : 'Regulatory Alert'}</h4>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {lang === 'ar' 
              ? 'تحديث جديد في قوانين الاستيراد للمواد الكيميائية يبدأ من الشهر القادم.' 
              : 'New update in chemical import regulations starting next month.'}
          </p>
        </Card>
        <Card className="p-6 border-l-4 border-l-blue-500">
          <h4 className="font-bold text-slate-900 dark:text-white mb-2">{lang === 'ar' ? 'فرصة تحسين' : 'Optimization Opportunity'}</h4>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {lang === 'ar' 
              ? 'يمكنك تقليل رسوم الخدمات بنسبة 10% عبر استخدام نظام الدفع المسبق.' 
              : 'You can reduce service fees by 10% by using the pre-payment system.'}
          </p>
        </Card>
      </div>
    </motion.div>
  );
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [lang, setLang] = useState<Language>('ar');
  const [darkMode, setDarkMode] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<{ email: string; name: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'audit' | 'valuation' | 'vault' | 'reminders' | 'calculator' | 'analytics' | 'profile' | 'pricing' | 'cases' | 'scanner' | 'compliance' | 'experts' | 'transactions' | 'hscode' | 'glossary'>('dashboard');
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [profileImage, setProfileImage] = useState("https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=200&h=200");
  const [userName, setUserName] = useState("VisionGate");
  const [isSupportOpen, setSupportOpen] = useState(false);
  const [isGlobalCallActive, setGlobalCallActive] = useState(false);
  const [subscription, setSubscription] = useState<{ plan: string; billing: 'monthly' | 'yearly' }>({ plan: 'Free', billing: 'monthly' });

  // State for features
  const [userType, setUserType] = useState<'individual' | 'company' | 'provider' | null>(null);
  const [documents, setDocuments] = useState<Document[]>([
    { id: '1', name: 'Customs_Declaration_2024.pdf', type: 'PDF', category: 'declaration', date: '2024-03-01', size: '1.2 MB' },
    { id: '2', name: 'Invoice_Toyota_Camry.jpg', type: 'JPG', category: 'invoice', date: '2024-02-28', size: '450 KB' },
    { id: '3', name: 'Certificate_of_Origin.pdf', type: 'PDF', category: 'certificate', date: '2024-03-05', size: '850 KB' },
  ]);
  const [reminders, setReminders] = useState<Reminder[]>([
    { id: '1', title: 'تجديد رخصة الاستيراد', date: '2024-03-15', priority: 'high', completed: false },
    { id: '2', title: 'مراجعة البيان الجمركي رقم 445', date: '2024-03-10', priority: 'medium', completed: false },
  ]);

  const [notifications, setNotifications] = useState<Notification[]>([
    { 
      id: '1', 
      titleAr: 'ملاحظة على المعاملة #445', 
      titleEn: 'Note on Transaction #445', 
      messageAr: 'يرجى إرفاق شهادة المنشأ الأصلية لتكملة الإجراءات.', 
      messageEn: 'Please attach the original certificate of origin to complete the procedures.', 
      type: 'warning', 
      date: new Date().toISOString(), 
      read: false,
      relatedId: '445'
    },
    { 
      id: '2', 
      titleAr: 'تمت الموافقة على الطلب #321', 
      titleEn: 'Request #321 Approved', 
      messageAr: 'تمت الموافقة على طلب تقييم السيارة بنجاح.', 
      messageEn: 'Car valuation request has been approved successfully.', 
      type: 'success', 
      date: new Date(Date.now() - 86400000).toISOString(), 
      read: true 
    }
  ]);

  const [transactions, setTransactions] = useState<Transaction[]>([
    { 
      id: '1', 
      number: '445', 
      typeAr: 'بيان جمركي', 
      typeEn: 'Customs Declaration', 
      status: 'action_required', 
      date: '2024-03-12', 
      notesAr: 'يرجى إرفاق شهادة المنشأ الأصلية.', 
      notesEn: 'Please attach the original certificate of origin.',
      progress: 65
    },
    { 
      id: '2', 
      number: '321', 
      typeAr: 'تقييم سيارة', 
      typeEn: 'Car Valuation', 
      status: 'approved', 
      date: '2024-03-11', 
      progress: 100
    },
    { 
      id: '3', 
      number: '789', 
      typeAr: 'طلب استشارة', 
      typeEn: 'Consultation Request', 
      status: 'processing', 
      date: '2024-03-12', 
      progress: 40
    }
  ]);

  const t = {
    ar: {
      appName: 'فيجن جيت',
      tagline: 'بوابتك الذكية للاستشارة الجمركية',
      dashboard: 'لوحة التحكم',
      audit: 'الاستشارة الذكية',
      valuation: 'تقييم السيارات',
      vault: 'خزينة المستندات',
      reminders: 'منبه الامتثال',
      upload: 'رفع مستند',
      analyze: 'تحليل البيانات',
      recentDocs: 'المستندات الأخيرة',
      upcomingReminders: 'المواعيد القادمة',
      carDetails: 'تفاصيل السيارة',
      estimate: 'تقدير القيمة',
      search: 'بحث...',
      settings: 'الإعدادات',
      logout: 'تسجيل الخروج',
      login: 'تسجيل الدخول',
      email: 'البريد الإلكتروني',
      password: 'كلمة المرور',
      signIn: 'دخول',
      welcomeBack: 'مرحباً بك مجدداً',
      authSubtitle: 'سجل دخولك للوصول إلى استشاراتك وطلباتك الجمركية',
      dontHaveAccount: 'ليس لديك حساب؟',
      signUp: 'إنشاء حساب',
      guestAccess: 'دخول مجاني (تجريبي)',
      guestSubtitle: 'استكشف مميزات VisionGate بدون تسجيل',
      calculator: 'حاسبة الاستشارة',
      analytics: 'تحليلات الاستشارة',
      profile: 'الملف الشخصي',
      pricing: 'الباقات والأسعار',
      generalAudit: 'استشارة جمركية عامة',
      cases: 'القضايا الجمركية',
      scanner: 'ماسح المستندات',
      scanWithCamera: 'مسح بالكاميرا',
      scanWithCameraDesc: 'استخدم كاميرا الجهاز لتصوير المستند وتحليله فوراً',
      notifications: 'التنبيهات',
      transactions: 'تتبع المعاملات',
      noNotifications: 'لا توجد تنبيهات جديدة',
      markAllRead: 'تحديد الكل كمقروء',
      viewAll: 'عرض الكل',
      urgentAction: 'إجراء عاجل مطلوب',
      transactionStatus: 'حالة المعاملة',
      notes: 'ملاحظات',
      progress: 'نسبة الإنجاز',
      captureImage: 'التقاط الصورة',
      retakeImage: 'إعادة الالتقاط',
      useImage: 'استخدام الصورة',
      cameraError: 'تعذر الوصول إلى الكاميرا. يرجى التأكد من منح الإذن.',
      dropzone: 'اسحب وأفلت الملفات هنا أو انقر للاختيار',
      processing: 'جاري المعالجة...',
      results: 'النتائج',
      hsCode: 'رمز النظام المنسق (HS Code)',
      severity: 'الخطورة',
      high: 'عالية',
      medium: 'متوسطة',
      low: 'منخفضة',
      support: 'خدمة العملاء الذكية',
      supportDesc: 'تحدث مع مساعدنا الذكي للحصول على مساعدة فورية',
      typeMessage: 'اكتب رسالتك هنا...',
      aiThinking: 'جاري التفكير...',
      speak: 'قراءة الرد',
      accuracyVerified: 'دقة 100% مؤكدة',
      welcome: 'أهلاً بك في VisionGate',
      subtitle: 'منصتك المتكاملة للامتثال والتدقيق الجمركي الذكي',
      activeCases: 'القضايا النشطة',
      auditScore: 'مؤشر الامتثال',
      pendingTasks: 'مهام معلقة',
      savedDuties: 'وفورات الرسوم',
      recentActivity: 'النشاط الأخير',
      safe: 'آمن',
      warning: 'تنبيه',
      danger: 'خطر',
      complianceAlarm: 'منبه الامتثال نشط',
      addReminder: 'إضافة تذكير جديد...',
      legalAnalysis: 'التحليل القانوني:',
      recommendations: 'التوصيات القانونية:',
      penalties: 'العقوبات المحتملة:',
      clemencyLetter: 'مسودة رسالة استرحام:',
      legalResponse: 'رد قانوني لتخفيف العقوبة:',
      carValuation: 'تخمين قيمة السيارة والرسوم',
      brand: 'الماركة',
      model: 'الموديل',
      year: 'سنة الصنع',
      origin: 'المنشأ',
      value: 'قيمة السيارة (USD)',
      shipping: 'الشحن',
      insurance: 'التأمين',
      calculate: 'احسب التخمين',
      valuationReport: 'تقرير تخمين القيمة والرسوم',
      totalPayable: 'إجمالي المستحق للدفع',
      customsDuty: 'الرسوم الجمركية (5%)',
      vat: 'ضريبة القيمة المضافة (5%)',
      depreciation: 'نسبة الاستهلاك',
      cifValue: 'قيمة CIF',
      disclaimer: 'ملاحظة: هذه الأرقام تقديرية بناءً على الأنظمة الحالية، والتقييم النهائي يخضع للسلطات الجمركية.',
      vaultTitle: 'خزنة المستندات الرقمية',
      uploadDoc: 'رفع مستند جديد',
      fileName: 'اسم الملف',
      fileType: 'النوع',
      fileSize: 'الحجم',
      date: 'التاريخ',
      actions: 'إجراءات',
      extractHS: 'استخراج HS',
      auditType: 'نوع التدقيق',
      textAudit: 'تدقيق نصي (استفسار)',
      fileAudit: 'تدقيق مستند (فاتورة/بوليصة/بيان/شهادة خروج)',
      declarationScan: 'مسح بيان جمركي (متعدد)',
      startAudit: 'بدء التدقيق الذكي',
      extractedData: 'البيانات المستخرجة',
      issuesFound: 'المشكلات المكتشفة',
      suggestion: 'الاقتراح',
      importer: 'المستورد',
      exporter: 'المصدر',
      totalValue: 'القيمة الإجمالية',
      restrictionAuthority: 'جهة القيد',
      caseAnalysis: 'تحليل القضية الجمركية',
      smartAudit: 'بدء التدقيق الذكي',
      legalArticles: 'مواد القانون الموحد ذات الصلة:',
      copyText: 'نسخ النص',
      back: 'رجوع',
      analyzeOfficial: 'تحليل مستند رسمي',
      generalExplanation: 'شرح عام للقضايا',
      smartConsultation: 'الاستشارة الذكية (شرح قضية)',
      deadlineCalculator: 'حاسبة المواعيد النظامية:',
      receiptDate: 'تاريخ استلام المخالفة',
      calculateDeadline: 'احسب الموعد',
      lastDayObject: 'آخر موعد للاعتراض',
      commonCases: 'قضايا شائعة:',
      advancedCases: 'قضايا متقدمة:',
      seizureReport: 'تقرير تحليل محضر الضبط:',
      settlementPath: 'مسار التصالح',
      objectionPath: 'مسار الاعتراض',
      consultationPath: 'استشارة مختص',
      eventSummary: 'ملخص الواقعة:',
      reportNo: 'رقم المحضر',
      estimatedViolation: 'القيمة المقدرة للمخالفة:',
      expectedProcedures: 'الإجراءات النظامية المتوقعة:',
      copyDraft: 'نسخ المسودة',
      copyResponse: 'نسخ الرد',
      saveReport: 'حفظ التقرير',
      reReadReport: 'إعادة قراءة التقرير',
      forensicAudit: 'نطاق التدقيق الجنائي',
      auditSummary: 'ملخص التدقيق',
      shipmentPath: 'مسار الشحنة والمنفذ',
      complianceRestrictions: 'الامتثال والقيود',
      riskIndex: 'مؤشر الخطورة',
      intelligenceSummary: 'الخلاصة الاستخبارية:',
      tariffHeading: 'بند التعرفة (HS Code)',
      approvedDescription: 'الوصف الفني المعتمد',
      originPort: 'جهة القدوم',
      customsPort: 'المنفذ الجمركي',
      finalDestination: 'جهة المقصد',
      declarationType: 'نوع البيان الجمركي',
      portType: 'نوع المنفذ',
      exitCustoms: 'جمرك الخروج',
      regulatoryRecord: 'سجل الامتثال الرقابي',
      requiredAuthority: 'جهة القيد المطلوبة',
      evasionAnalysis: 'تحليل التهرب من القيد:',
      financialAnalysis: 'تحليل التلاعب المالي:',
      forensicErrors: 'الأخطاء والملاحظات الجنائية:',
      correctiveAction: 'التوصية التصحيحية:',
      exportReport: 'تصدير التقرير',
      certifyResult: 'اعتماد النتيجة',
      waitingProtocol: 'بانتظار تفعيل البروتوكول',
      chatPlaceholder: 'اسأل VisionGate عن أي شيء في الجمارك...',
      voiceActive: 'التحدث نشط...',
      stopVoice: 'إيقاف التحدث',
      pricingTitle: 'خطط الاشتراك والخدمات',
      monthly: 'شهري',
      yearly: 'سنوي',
      save20: 'وفر 20%',
      payPerCase: 'خدمة الدفع لكل قضية (Pay-Per-Case)',
      discoverMore: 'اكتشف المزيد عن PAY-PER-CASE',
      currentPlan: 'خطتك الحالية',
      upgrade: 'ترقية الاشتراك',
      security: 'الأمان',
      billing: 'الفواتير',
      notificationsSettings: 'إعدادات التنبيهات',
      darkMode: 'الوضع الداكن',
      language: 'اللغة',
      providerTools: 'أدوات مقدم الخدمة',
      consultancyCenter: 'مركز الاستشارات الجمركية',
      manageRequests: 'إدارة طلبات الاستشارة',
      expertNetwork: 'شبكة الخبراء المعتمدين',
      revenueAnalytics: 'تحليلات الإيرادات',
      activeRequests: 'طلبات نشطة',
      completedConsultations: 'استشارات مكتملة',
      expertRating: 'تقييم الخبراء',
      totalEarnings: 'إجمالي الأرباح',
      casesSubtitle: 'إدارة وتحليل القضايا والمخالفات الجمركية',
      analyzeOfficialDoc: 'تحليل مستند رسمي (محضر ضبط)',
      analyzeOfficialDocDesc: 'رفع محضر الضبط أو المخالفة لتحليلها قانونياً واستخراج مواد القانون ذات الصلة',
      generalCaseExplanationDesc: 'استعراض وشرح القضايا الجمركية الشائعة والمتقدمة وكيفية التعامل معها',
      smartConsultationDesc: 'اكتب تفاصيل قضيتك وسيقوم المستشار الذكي بتحليلها وتقديم التوصيات',
      encryptedSystemAudit: 'تدقيق نظام مشفر وآمن',
      startNow: 'ابدأ الآن',
      changePhoto: 'تغيير الصورة',
      dubaiCustomsNotice: 'تنويه: تحليل البيان الجمركي مخصص لأنظمة جمارك دبي.',
      hscodeExplorer: 'مستكشف رموز HS',
      hscodeExplorerDesc: 'ابحث عن رموز النظام المنسق والتعرفة الجمركية باستخدام الذكاء الاصطناعي',
      news: 'آخر الأخبار الجمركية',
      exportPDF: 'تصدير PDF',
      searchHS: 'ابحث عن منتج (مثلاً: هواتف ذكية، قطع غيار سيارات...)',
      suggestedHS: 'الرموز المقترحة',
      dutyRate: 'معدل الضريبة',
      glossary: 'قاموس المصطلحات',
      glossaryDesc: 'دليلك الشامل للمصطلحات الجمركية والقانونية.',
      searchGlossary: 'ابحث عن مصطلح (مثلاً: بوليصة شحن، CIF...)',
    },
    en: {
      appName: 'VisionGate',
      tagline: 'Smart Customs Consultancy Gateway',
      dashboard: 'Dashboard',
      audit: 'Smart Consultancy',
      valuation: 'Car Valuation',
      vault: 'Document Vault',
      reminders: 'Compliance Alarm',
      upload: 'Upload Document',
      analyze: 'Analyze Data',
      recentDocs: 'Recent Documents',
      upcomingReminders: 'Upcoming Reminders',
      carDetails: 'Car Details',
      estimate: 'Estimate Value',
      search: 'Search...',
      settings: 'Settings',
      logout: 'Logout',
      login: 'Login',
      email: 'Email',
      password: 'Password',
      signIn: 'Sign In',
      welcomeBack: 'Welcome Back',
      authSubtitle: 'Sign in to access your customs consultations and requests',
      dontHaveAccount: "Don't have an account?",
      signUp: 'Sign Up',
      guestAccess: 'Free Guest Access',
      guestSubtitle: 'Explore VisionGate features without an account',
      calculator: 'Consultancy Calculator',
      analytics: 'Consultancy Analytics',
      profile: 'Profile',
      pricing: 'Plans & Pricing',
      generalAudit: 'General Customs Consultancy',
      cases: 'Customs Cases',
      scanner: 'Document Scanner',
      scanWithCamera: 'Scan with Camera',
      scanWithCameraDesc: 'Use your device camera to capture and analyze documents instantly',
      notifications: 'Notifications',
      transactions: 'Transaction Tracking',
      noNotifications: 'No new notifications',
      markAllRead: 'Mark all as read',
      viewAll: 'View All',
      urgentAction: 'Urgent Action Required',
      transactionStatus: 'Transaction Status',
      notes: 'Notes',
      progress: 'Progress',
      captureImage: 'Capture Image',
      retakeImage: 'Retake',
      useImage: 'Use Image',
      cameraError: 'Unable to access camera. Please ensure permissions are granted.',
      dropzone: 'Drag & drop files here, or click to select',
      processing: 'Processing...',
      results: 'Results',
      hsCode: 'HS Code',
      severity: 'Severity',
      high: 'High',
      medium: 'Medium',
      low: 'Low',
      support: 'AI Customer Support',
      supportDesc: 'Chat with our AI assistant for instant help',
      typeMessage: 'Type your message here...',
      aiThinking: 'AI is thinking...',
      speak: 'Read aloud',
      accuracyVerified: '100% Accuracy Verified',
      welcome: 'Welcome to VisionGate',
      subtitle: 'Your Integrated Platform for Smart Customs Compliance & Audit',
      activeCases: 'Active Cases',
      auditScore: 'Compliance Score',
      pendingTasks: 'Pending Tasks',
      savedDuties: 'Saved Duties',
      recentActivity: 'Recent Activity',
      safe: 'Safe',
      warning: 'Warning',
      danger: 'Danger',
      complianceAlarm: 'Compliance Alarm Active',
      addReminder: 'Add new reminder...',
      legalAnalysis: 'Legal Analysis:',
      recommendations: 'Legal Recommendations:',
      penalties: 'Potential Penalties:',
      clemencyLetter: 'Draft Clemency Letter:',
      legalResponse: 'Legal Response for Fine Reduction:',
      carValuation: 'Car Valuation & Duties',
      brand: 'Brand',
      model: 'Model',
      year: 'Year',
      origin: 'Origin',
      value: 'Car Value (USD)',
      shipping: 'Shipping',
      insurance: 'Insurance',
      calculate: 'Calculate Valuation',
      valuationReport: 'Valuation & Duties Report',
      totalPayable: 'Total Payable',
      customsDuty: 'Customs Duty (5%)',
      vat: 'VAT (5%)',
      depreciation: 'Depreciation Rate',
      cifValue: 'CIF Value',
      disclaimer: 'Note: These figures are estimates based on current regulations. Final valuation is subject to customs authorities.',
      vaultTitle: 'Digital Document Vault',
      uploadDoc: 'Upload New Document',
      fileName: 'File Name',
      fileType: 'Type',
      fileSize: 'Size',
      date: 'Date',
      actions: 'Actions',
      extractHS: 'Extract HS',
      auditType: 'Audit Type',
      textAudit: 'Text Audit (Query)',
      fileAudit: 'Document Audit (Invoice/BOL/Declaration/Exit Cert)',
      declarationScan: 'Declaration Scan (Multi)',
      startAudit: 'Start Smart Audit',
      extractedData: 'Extracted Data',
      issuesFound: 'Issues Found',
      suggestion: 'Suggestion',
      importer: 'Importer',
      exporter: 'Exporter',
      totalValue: 'Total Value',
      restrictionAuthority: 'Restriction Authority',
      caseAnalysis: 'Customs Case Analysis',
      smartAudit: 'Start Smart Audit',
      legalArticles: 'Relevant GCC Unified Law Articles:',
      copyText: 'Copy Text',
      back: 'Back',
      analyzeOfficial: 'Analyze Official Document',
      generalExplanation: 'General Case Explanation',
      smartConsultation: 'Smart Consultation (Case Explanation)',
      deadlineCalculator: 'Legal Deadline Calculator:',
      receiptDate: 'Violation Receipt Date',
      calculateDeadline: 'Calculate Deadline',
      lastDayObject: 'Last Day to Object',
      commonCases: 'Common Cases:',
      advancedCases: 'Advanced Cases:',
      startNow: 'Start Now',
      changePhoto: 'Change Photo',
      seizureReport: 'Seizure Report Analysis:',
      settlementPath: 'Settlement Path',
      objectionPath: 'Objection Path',
      consultationPath: 'Consultation Path',
      eventSummary: 'Event Summary:',
      reportNo: 'Report No',
      estimatedViolation: 'Estimated Violation Value:',
      expectedProcedures: 'Expected Legal Procedures:',
      copyDraft: 'Copy Draft',
      copyResponse: 'Copy Response',
      saveReport: 'Save Report',
      reReadReport: 'Re-read Report',
      forensicAudit: 'Forensic Audit Scope',
      auditSummary: 'Audit Summary',
      shipmentPath: 'Shipment Path',
      complianceRestrictions: 'Compliance & Restrictions',
      riskIndex: 'Risk Index',
      intelligenceSummary: 'Intelligence Summary:',
      tariffHeading: 'HS Code (Tariff Heading)',
      approvedDescription: 'Approved Technical Description',
      originPort: 'Origin Port',
      customsPort: 'Customs Port',
      finalDestination: 'Final Destination',
      declarationType: 'Declaration Type',
      portType: 'Port Type',
      exitCustoms: 'Exit Customs',
      regulatoryRecord: 'Regulatory Compliance Record',
      requiredAuthority: 'Required Restriction Authority',
      evasionAnalysis: 'Restriction Evasion Analysis:',
      financialAnalysis: 'Financial Manipulation Analysis:',
      forensicErrors: 'Forensic Errors & Notes:',
      correctiveAction: 'Corrective Action:',
      exportReport: 'Export Report',
      certifyResult: 'Certify Result',
      waitingProtocol: 'Waiting for Protocol Activation',
      chatPlaceholder: 'Ask VisionGate anything about customs...',
      voiceActive: 'Voice Active...',
      stopVoice: 'Stop Voice',
      pricingTitle: 'Subscription Plans & Services',
      monthly: 'Monthly',
      yearly: 'Yearly',
      save20: 'Save 20%',
      payPerCase: 'Pay-Per-Case Service',
      discoverMore: 'Discover more about PAY-PER-CASE',
      currentPlan: 'Current Plan',
      upgrade: 'Upgrade Subscription',
      security: 'Security',
      billing: 'Billing',
      notificationsSettings: 'Notification Settings',
      darkMode: 'Dark Mode',
      language: 'Language',
      providerTools: 'Provider Tools',
      consultancyCenter: 'Consultancy Center',
      manageRequests: 'Manage Consultancy Requests',
      expertNetwork: 'Certified Expert Network',
      revenueAnalytics: 'Revenue Analytics',
      activeRequests: 'Active Requests',
      completedConsultations: 'Completed Consultations',
      expertRating: 'Expert Rating',
      totalEarnings: 'Total Earnings',
      casesSubtitle: 'Manage and analyze customs cases and violations',
      analyzeOfficialDoc: 'Analyze Official Document (Seizure Report)',
      analyzeOfficialDocDesc: 'Upload a seizure report or violation for legal analysis and GCC law article extraction',
      generalCaseExplanationDesc: 'Browse and explain common and advanced customs cases and how to handle them',
      smartConsultationDesc: 'Write your case details and the smart consultant will analyze and provide recommendations',
      encryptedSystemAudit: 'Encrypted and Secure System Audit',
      dubaiCustomsNotice: 'Note: This customs declaration analysis is specific to Dubai Customs regulations.',
      hscodeExplorer: 'HS Code Explorer',
      hscodeExplorerDesc: 'Search for HS codes and customs tariffs using AI',
      news: 'Customs News',
      exportPDF: 'Export PDF',
      searchHS: 'Search for a product (e.g., smartphones, car parts...)',
      suggestedHS: 'Suggested Codes',
      dutyRate: 'Duty Rate',
      glossary: 'Customs Glossary',
      glossaryDesc: 'Your comprehensive guide to customs and legal terms.',
      searchGlossary: 'Search for a term (e.g., Bill of Lading, CIF...)',
    }
  }[lang];

  const toggleLang = () => setLang(prev => prev === 'ar' ? 'en' : 'ar');

  return (
    <div 
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className={cn(
        "min-h-screen flex transition-colors duration-300", 
        darkMode ? "bg-slate-950 text-white dark" : "bg-[#f8f9fa] text-slate-900",
        lang === 'ar' ? "rtl font-sans" : "ltr font-sans"
      )}
    >
      <AnimatePresence>
        {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} lang={lang} />}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 z-50 transition-all duration-500 shadow-2xl lg:relative lg:shadow-none",
        darkMode ? "bg-slate-900/80 border-slate-800" : "bg-white/80 border-slate-200",
        "start-0 border-e backdrop-blur-xl",
        isSidebarOpen ? "w-72" : "w-0 lg:w-20 overflow-hidden"
      )}>
        <div className="flex flex-col h-full p-6">
          <div className="flex items-center justify-between mb-10 px-2">
            <div className="flex items-center gap-4">
              <motion.div 
                whileHover={{ rotate: 10 }}
                className="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center text-white shadow-xl shadow-primary/20"
              >
                <ShieldCheck className="w-7 h-7" />
              </motion.div>
              {isSidebarOpen && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  <h1 className={cn("text-2xl font-display font-bold leading-tight tracking-tight", darkMode ? "text-white" : "text-slate-900")}>{t.appName}</h1>
                  <p className="text-[10px] text-primary uppercase tracking-[0.2em] font-bold">{t.tagline}</p>
                </motion.div>
              )}
            </div>
            <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="lg:hidden text-slate-400 hover:text-primary transition-colors">
              <X className="w-6 h-6" />
            </button>
          </div>

          <nav className="flex-1 space-y-1">
            <SidebarItem 
              icon={LayoutDashboard} 
              label={t.dashboard} 
              active={activeTab === 'dashboard'} 
              onClick={() => setActiveTab('dashboard')} 
              lang={lang}
            />
            <SidebarItem 
              icon={Calculator} 
              label={lang === 'ar' ? 'الحاسبة الذكية' : 'Smart Calculator'} 
              active={activeTab === 'calculator'} 
              onClick={() => setActiveTab('calculator')} 
              lang={lang}
            />
            <SidebarItem 
              icon={Book} 
              label={t.glossary} 
              active={activeTab === 'glossary'} 
              onClick={() => setActiveTab('glossary')} 
              lang={lang}
            />
            <SidebarItem 
              icon={BookOpen} 
              label={t.hscodeExplorer} 
              active={activeTab === 'hscode'} 
              onClick={() => setActiveTab('hscode')} 
              lang={lang}
            />
            <SidebarItem 
              icon={HeartPulse} 
              label={lang === 'ar' ? 'الصحة الجمركية' : 'Compliance Health'} 
              active={activeTab === 'compliance'} 
              onClick={() => setActiveTab('compliance')} 
              lang={lang}
            />
            <SidebarItem 
              icon={ShieldCheck} 
              label={t.audit} 
              active={activeTab === 'audit'} 
              onClick={() => setActiveTab('audit')} 
              lang={lang}
            />
            <SidebarItem 
              icon={Car} 
              label={t.valuation} 
              active={activeTab === 'valuation'} 
              onClick={() => setActiveTab('valuation')} 
              lang={lang}
            />
            <SidebarItem 
              icon={FileText} 
              label={t.vault} 
              active={activeTab === 'vault'} 
              onClick={() => setActiveTab('vault')} 
              lang={lang}
            />
            <SidebarItem 
              icon={Users} 
              label={lang === 'ar' ? 'سوق الخبراء' : 'Expert Marketplace'} 
              active={activeTab === 'experts'} 
              onClick={() => setActiveTab('experts')} 
              lang={lang}
            />
            <SidebarItem 
              icon={History} 
              label={t.transactions} 
              active={activeTab === 'transactions'} 
              onClick={() => setActiveTab('transactions')} 
              lang={lang}
            />
            <SidebarItem 
              icon={AlertCircle} 
              label={t.cases} 
              active={activeTab === 'cases'} 
              onClick={() => setActiveTab('cases')} 
              lang={lang}
            />
            <SidebarItem 
              icon={UploadCloud} 
              label={t.scanner} 
              active={activeTab === 'scanner'} 
              onClick={() => setActiveTab('scanner')} 
              lang={lang}
            />
            <SidebarItem 
              icon={LayoutDashboard} 
              label={t.analytics} 
              active={activeTab === 'analytics'} 
              onClick={() => setActiveTab('analytics')} 
              lang={lang}
            />
            <SidebarItem 
              icon={LogOut} 
              label={t.logout} 
              active={false} 
              onClick={() => { setIsAuthenticated(false); setUser(null); setUserType(null); setActiveTab('dashboard'); }} 
              lang={lang}
              className="text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20"
            />
          </nav>

          <div className={cn("mt-auto pt-6 border-t", darkMode ? "border-slate-800" : "border-slate-100")}>
            <button 
              onClick={() => setActiveTab('profile')}
              className={cn(
                "flex items-center w-full px-4 py-3 rounded-2xl transition-all duration-300 group",
                activeTab === 'profile' 
                  ? "bg-slate-900 text-white shadow-xl" 
                  : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              )}
            >
              <div className="w-8 h-8 rounded-full overflow-hidden me-3 border-2 border-white shadow-sm transition-transform group-hover:scale-110">
                <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
              </div>
              <span className="font-bold font-display text-sm">{t.profile}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-0">
        {/* Top Header */}
        <header className={cn(
          "h-24 border-b flex items-center justify-between px-8 sticky top-0 z-40 transition-all duration-300 glass",
          darkMode ? "border-slate-800" : "border-slate-200"
        )}>
          <div className="flex items-center gap-6">
            <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl lg:hidden transition-colors">
              <Menu className="w-6 h-6 text-slate-600 dark:text-slate-300" />
            </button>
            <div className="relative hidden md:block group">
              <Search className="absolute top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 start-4 transition-colors group-focus-within:text-primary" />
              <input 
                type="text" 
                placeholder={t.search}
                className={cn(
                  "border rounded-2xl py-3.5 w-80 focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all ps-12 pe-4 font-medium",
                  darkMode ? "bg-slate-900/50 border-slate-800 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                )}
              />
            </div>
          </div>
          
          <div className="flex items-center gap-5">
            <NotificationCenter 
              notifications={notifications} 
              setNotifications={setNotifications} 
              lang={lang} 
              t={t} 
              darkMode={darkMode} 
              setActiveTab={setActiveTab}
            />

            <button 
              onClick={toggleLang}
              className={cn(
                "flex items-center gap-2 px-4 py-2.5 rounded-2xl transition-all font-bold text-sm shadow-sm",
                darkMode ? "bg-slate-900 text-slate-300 hover:bg-slate-800" : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200"
              )}
            >
              <Globe className="w-4 h-4 text-primary" />
              {lang === 'ar' ? 'English' : 'العربية'}
            </button>
            
            <div className="h-10 w-[1px] bg-slate-200 dark:bg-slate-800 hidden sm:block" />

            <div className="flex items-center gap-3">
              <div className="flex flex-col items-end hidden sm:flex">
                <span className={cn("text-sm font-bold font-display", darkMode ? "text-white" : "text-slate-900")}>{userName}</span>
                <span className="text-[10px] text-primary font-bold uppercase tracking-wider">{lang === 'ar' ? 'مستشار جمركي' : 'Customs Consultant'}</span>
              </div>
              <motion.div 
                whileHover={{ scale: 1.05 }}
                className="w-12 h-12 rounded-2xl bg-slate-200 border-2 border-white dark:border-slate-800 shadow-lg overflow-hidden cursor-pointer"
              >
                <img src={profileImage} alt="Avatar" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              </motion.div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="p-8 overflow-y-auto">
          <AnimatePresence mode="wait">
            {!isAuthenticated ? (
              <LoginView key="login" onLogin={(u) => { setIsAuthenticated(true); setUser(u); setUserName(u.name); }} lang={lang} t={t} darkMode={darkMode} />
            ) : !userType ? (
              <UserTypeSelection key="selection" onSelect={setUserType} lang={lang} t={t} darkMode={darkMode} />
            ) : (
              <>
                {activeTab === 'dashboard' && <DashboardView key="dash" lang={lang} t={t} documents={documents} reminders={reminders} userType={userType} setSupportOpen={setSupportOpen} setActiveTab={setActiveTab} setGlobalCallActive={setGlobalCallActive} darkMode={darkMode} subscription={subscription} profileImage={profileImage} setProfileImage={setProfileImage} />}
                {activeTab === 'hscode' && <HSCodeExplorerView key="hscode" lang={lang} t={t} darkMode={darkMode} />}
                {activeTab === 'glossary' && <GlossaryView key="glossary" lang={lang} t={t} darkMode={darkMode} />}
                {activeTab === 'calculator' && <CalculatorView lang={lang} />}
                {activeTab === 'compliance' && <ComplianceHealthView lang={lang} />}
                {activeTab === 'experts' && <ExpertMarketplaceView lang={lang} />}
                {activeTab === 'transactions' && <TransactionTrackerView lang={lang} t={t} transactions={transactions} darkMode={darkMode} />}
                {activeTab === 'audit' && <AuditView key="audit" lang={lang} t={t} darkMode={darkMode} />}
                {activeTab === 'valuation' && <ValuationView key="val" lang={lang} t={t} darkMode={darkMode} />}
                {activeTab === 'vault' && <VaultView key="vault" lang={lang} t={t} documents={documents} setDocuments={setDocuments} darkMode={darkMode} />}
                {activeTab === 'reminders' && <RemindersView key="rem" lang={lang} t={t} reminders={reminders} setReminders={setReminders} darkMode={darkMode} />}
                {activeTab === 'analytics' && <AnalyticsView key="analytics" lang={lang} t={t} darkMode={darkMode} />}
                {activeTab === 'profile' && <ProfileView key="profile" lang={lang} t={t} profileImage={profileImage} setProfileImage={setProfileImage} userName={userName} setUserName={setUserName} darkMode={darkMode} setDarkMode={setDarkMode} subscription={subscription} setActiveTab={setActiveTab} onLogout={() => { setIsAuthenticated(false); setUser(null); setUserType(null); setActiveTab('dashboard'); }} />}
                {activeTab === 'pricing' && <PricingView key="pricing" lang={lang} t={t} darkMode={darkMode} subscription={subscription} setSubscription={setSubscription} />}
                {activeTab === 'cases' && <CasesView key="cases" lang={lang} t={t} darkMode={darkMode} />}
                {activeTab === 'scanner' && <ScannerView key="scanner" lang={lang} t={t} darkMode={darkMode} />}
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Nav for Mobile */}
        <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} t={t} lang={lang} />

        {/* AI Support Floating Button */}
        <motion.button 
          whileHover={{ scale: 1.1, rotate: 5 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setSupportOpen(true)}
          className={cn(
            "fixed bottom-24 lg:bottom-8 z-50 w-16 h-16 bg-gradient-to-br from-primary to-secondary text-white rounded-2xl shadow-2xl shadow-primary/40 flex items-center justify-center transition-all duration-300",
            lang === 'ar' ? "left-8" : "right-8"
          )}
        >
          <MessageSquare className="w-8 h-8" />
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-accent rounded-full border-2 border-white animate-pulse" />
        </motion.button>

        {/* Support Chat Modal */}
        <AnimatePresence>
          {isSupportOpen && (
            <SupportChat 
              onClose={() => setSupportOpen(false)} 
              lang={lang} 
              t={t} 
              documents={documents}
              onStartCall={() => setGlobalCallActive(true)}
            />
          )}
        </AnimatePresence>

        {/* Global Voice Call Modal */}
        <AnimatePresence>
          {isGlobalCallActive && (
            <VoiceCall 
              onClose={() => setGlobalCallActive(false)} 
              lang={lang} 
              t={t} 
            />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

// --- Support Chat Component ---

function VoiceCall({ onClose, lang, t }: any) {
  const [status, setStatus] = useState<'connecting' | 'connected' | 'error'>('connecting');
  const [isInterrupted, setIsInterrupted] = useState(false);
  const sessionRef = React.useRef<any>(null);
  const audioContextRef = React.useRef<AudioContext | null>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const processorRef = React.useRef<ScriptProcessorNode | null>(null);
  const audioQueueRef = React.useRef<Int16Array[]>([]);
  const isPlayingRef = React.useRef(false);
  const currentSourceRef = React.useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    const startCall = async () => {
      try {
        const ai = getAiInstance();
        audioContextRef.current = new AudioContext({ sampleRate: 16000 });
        
        streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
        const source = audioContextRef.current.createMediaStreamSource(streamRef.current);
        processorRef.current = audioContextRef.current.createScriptProcessor(4096, 1, 1);

        const session = await ai.live.connect({
          model: "gemini-2.5-flash-native-audio-preview-09-2025",
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: lang === 'ar' ? 'Kore' : 'Zephyr' } },
            },
            systemInstruction: `You are a helpful AI Customs Consultant (مستشار جمركي) for 'VisionGate'. 
            You are currently in a voice call with the user. 
            Keep your responses concise and conversational.
            Respond in the language the user speaks (Arabic or English).`,
          },
          callbacks: {
            onopen: () => {
              setStatus('connected');
              source.connect(processorRef.current!);
              processorRef.current!.connect(audioContextRef.current!.destination);
              
              processorRef.current!.onaudioprocess = (e) => {
                const inputData = e.inputBuffer.getChannelData(0);
                const pcmData = new Int16Array(inputData.length);
                for (let i = 0; i < inputData.length; i++) {
                  pcmData[i] = Math.max(-1, Math.min(1, inputData[i])) * 0x7FFF;
                }
                const base64 = btoa(String.fromCharCode(...new Uint8Array(pcmData.buffer)));
                session.sendRealtimeInput({ media: { data: base64, mimeType: 'audio/pcm;rate=16000' } });
              };
            },
            onmessage: async (message: any) => {
              if (message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data) {
                const base64 = message.serverContent.modelTurn.parts[0].inlineData.data;
                const binary = atob(base64);
                const bytes = new Uint8Array(binary.length);
                for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
                const pcm = new Int16Array(bytes.buffer);
                audioQueueRef.current.push(pcm);
                if (!isPlayingRef.current) playNextInQueue();
              }
              if (message.serverContent?.interrupted) {
                setIsInterrupted(true);
                if (currentSourceRef.current) {
                  try { currentSourceRef.current.stop(); } catch(e) {}
                  currentSourceRef.current = null;
                }
                audioQueueRef.current = [];
                isPlayingRef.current = false;
                setTimeout(() => setIsInterrupted(false), 1000);
              }
            },
            onerror: (err) => {
              console.error("Live API Error:", err);
              setStatus('error');
            },
            onclose: () => onClose(),
          }
        });
        sessionRef.current = session;
      } catch (err) {
        console.error("Failed to start call:", err);
        setStatus('error');
      }
    };

    const playNextInQueue = async () => {
      if (audioQueueRef.current.length === 0 || !audioContextRef.current) {
        isPlayingRef.current = false;
        return;
      }

      isPlayingRef.current = true;
      const pcm = audioQueueRef.current.shift()!;
      const float32 = new Float32Array(pcm.length);
      for (let i = 0; i < pcm.length; i++) float32[i] = pcm[i] / 0x7FFF;

      const buffer = audioContextRef.current.createBuffer(1, float32.length, 16000);
      buffer.getChannelData(0).set(float32);
      const source = audioContextRef.current.createBufferSource();
      source.buffer = buffer;
      source.connect(audioContextRef.current.destination);
      currentSourceRef.current = source;
      source.onended = () => {
        currentSourceRef.current = null;
        playNextInQueue();
      };
      source.start();
    };

    startCall();

    return () => {
      sessionRef.current?.close();
      streamRef.current?.getTracks().forEach(t => t.stop());
      processorRef.current?.disconnect();
      audioContextRef.current?.close();
    };
  }, []);

  return (
    <div className="absolute inset-0 z-[60] bg-slate-900 flex flex-col items-center justify-center p-8 text-white">
      <div className="relative mb-12">
        <div className="w-32 h-32 bg-emerald-500 rounded-full flex items-center justify-center animate-pulse shadow-2xl shadow-emerald-500/40">
          <User className="w-16 h-16" />
        </div>
        <div className="absolute inset-0 border-4 border-emerald-500 rounded-full animate-ping opacity-20" />
      </div>

      <h3 className="text-2xl font-bold mb-2">{lang === 'ar' ? 'مكالمة ذكية' : 'AI Smart Call'}</h3>
      <p className="text-emerald-400 font-medium mb-8">
        {status === 'connecting' ? (lang === 'ar' ? 'جاري الاتصال...' : 'Connecting...') : 
         status === 'error' ? (lang === 'ar' ? 'خطأ في الاتصال' : 'Connection Error') : 
         (lang === 'ar' ? 'متصل' : 'Connected')}
      </p>

      <div className="flex gap-1 h-8 mb-12">
        {[...Array(12)].map((_, i) => (
          <div 
            key={i} 
            className="w-1 bg-emerald-500 rounded-full animate-[bounce_1s_infinite]" 
            style={{ animationDelay: `${i * 0.1}s`, height: `${Math.random() * 100}%` }} 
          />
        ))}
      </div>

      <button 
        onClick={onClose}
        className="w-16 h-16 bg-rose-500 rounded-full flex items-center justify-center hover:bg-rose-600 transition-all shadow-xl shadow-rose-500/20"
      >
        <PhoneOff className="w-8 h-8" />
      </button>

      <p className="mt-8 text-slate-500 text-xs uppercase tracking-widest font-bold">
        {lang === 'ar' ? 'تحدث الآن مع المساعد' : 'Speak now with AI'}
      </p>
    </div>
  );
}

function SupportChat({ onClose, lang, t, documents, onStartCall }: any) {
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', text: string, audio?: string, analysis?: any, isReport?: boolean }[]>([
    { role: 'ai', text: lang === 'ar' ? 'مرحباً! أنا مستشارك الجمركي الذكي. كيف يمكنني مساعدتك اليوم؟ يمكنك البدء بطرح سؤال أو رفع مستند لتحليله فوراً.' : 'Hello! I am your AI Customs Consultant. How can I help you today? You can start by asking a question or uploading a document for instant analysis.' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState<{ base64: string; mimeType: string; name: string }[]>([]);
  const chatFileInputRef = React.useRef<HTMLInputElement>(null);
  const chatEndRef = React.useRef<HTMLDivElement>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const currentAudioRef = React.useRef<HTMLAudioElement | null>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleReadMessage = async (msgIdx: number) => {
    const msg = messages[msgIdx];
    if (!msg || msg.role !== 'ai') return;

    // Toggle stop if currently speaking this message
    if (isSpeaking && currentAudioRef.current?.src.includes(msg.audio || '---')) {
      stopAudio();
      return;
    }

    if (msg.audio) {
      playAudio(msg.audio);
    } else {
      setIsLoading(true);
      try {
        const audioBase64 = await generateSpeech(msg.text, lang);
        if (audioBase64) {
          setMessages(prev => {
            const newMsgs = [...prev];
            newMsgs[msgIdx] = { ...newMsgs[msgIdx], audio: audioBase64 };
            return newMsgs;
          });
          playAudio(audioBase64);
        }
      } catch (error) {
        console.error("Speech generation error:", error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setIsLoading(true);
    const fileNames = files.map(f => f.name).join(', ');
    setMessages(prev => [...prev, { role: 'user', text: lang === 'ar' ? `تحليل المستندات: ${fileNames}` : `Analyzing documents: ${fileNames}` }]);

    try {
      const analysisResults = await Promise.all(files.map(async (file) => {
        return new Promise<{ file: File, analysis: any }>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = async () => {
            const base64 = (reader.result as string).split(',')[1];
            try {
              const analysis = await analyzeCustomsDocument(base64, file.type);
              resolve({ file, analysis });
            } catch (error) {
              reject(error);
            }
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      }));

      const newMessages = await Promise.all(analysisResults.map(async ({ file, analysis }) => {
        const reportText = lang === 'ar' 
          ? `تم تحليل المستند \`${file.name}\` بنجاح. إليك الملخص:\n\n${analysis.summaryAr}\n\nعدد الملاحظات المكتشفة: ${analysis.issues?.length || 0}`
          : `Document \`${file.name}\` analyzed successfully. Here is the summary:\n\n${analysis.summaryEn}\n\nNumber of issues detected: ${analysis.issues?.length || 0}`;

        const audioBase64 = await generateSpeech(reportText, lang);

        return { 
          role: 'ai' as const, 
          text: reportText, 
          analysis: analysis,
          isReport: true,
          audio: audioBase64 || undefined
        };
      }));

      setMessages(prev => [...prev, ...newMessages]);
      
      // Play the last one automatically
      const lastMsg = newMessages[newMessages.length - 1];
      if (lastMsg && lastMsg.audio) {
        playAudio(lastMsg.audio);
      }
    } catch (error) {
      console.error("Upload error:", error);
      setMessages(prev => [...prev, { role: 'ai', text: lang === 'ar' ? 'عذراً، حدث خطأ أثناء تحليل المستندات.' : 'Sorry, an error occurred while analyzing the documents.' }]);
    } finally {
      setIsLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const exportToPDF = async (analysis: any, idx: number) => {
    const element = document.getElementById(`report-${idx}`);
    if (!element) return;

    const canvas = await html2canvas(element);
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`VisionGate_Report_${new Date().getTime()}.pdf`);
  };

  const playAudio = (base64: string) => {
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current = null;
    }
    const audio = new Audio(`data:audio/mp3;base64,${base64}`);
    currentAudioRef.current = audio;
    setIsSpeaking(true);
    audio.play();
    audio.onended = () => {
      setIsSpeaking(false);
      currentAudioRef.current = null;
    };
  };

  const stopAudio = () => {
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current = null;
      setIsSpeaking(false);
    }
  };

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert(lang === 'ar' ? 'متصفحك لا يدعم التعرف على الكلام.' : 'Your browser does not support speech recognition.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = lang === 'ar' ? 'ar-SA' : 'en-US';
    recognition.interimResults = true; // Enable interim results for better feedback
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      if (finalTranscript) {
        setInput(finalTranscript);
      } else if (interimTranscript) {
        setInput(interimTranscript);
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      // We don't auto-send here anymore to allow the user to review the text
    };

    recognition.start();
  };

  const handleChatFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        setAttachedFiles(prev => [...prev, {
          base64,
          mimeType: file.type,
          name: file.name
        }]);
      };
      reader.readAsDataURL(file);
    });
    if (chatFileInputRef.current) chatFileInputRef.current.value = '';
  };

  const removeAttachedFile = (idx: number) => {
    setAttachedFiles(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSendWithText = async (textToSend: string) => {
    if ((!textToSend.trim() && attachedFiles.length === 0) || isLoading) return;

    const userMsg = textToSend;
    const currentFiles = [...attachedFiles];
    
    setInput('');
    setAttachedFiles([]);
    
    const fileNamesText = currentFiles.length > 0 
      ? `\n\n[${lang === 'ar' ? 'المستندات المرفقة' : 'Attached Documents'}: ${currentFiles.map(f => f.name).join(', ')}]`
      : '';

    setMessages(prev => [
      ...prev, 
      { 
        role: 'user', 
        text: userMsg + fileNamesText
      }
    ]);
    setIsLoading(true);

    try {
      const history = messages.map(m => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }]
      }));
      
      const docContext = documents.map((d: any) => `- ${d.name} (${d.type}, ${d.date}, ${d.size})`).join('\n');
      
      // Start streaming for faster response
      const stream = await customerSupportChatStream(
        userMsg || (lang === 'ar' ? 'يرجى تحليل هذه المستندات' : 'Please analyze these documents'), 
        history, 
        docContext, 
        currentFiles.length > 0 ? currentFiles : undefined
      );
      let fullText = '';
      
      // Add a placeholder message for AI
      setMessages(prev => [...prev, { role: 'ai', text: '' }]);
      
      for await (const chunk of stream) {
        const chunkText = chunk.text || '';
        fullText += chunkText;
        
        setMessages(prev => {
          const newMsgs = [...prev];
          const lastMsg = newMsgs[newMsgs.length - 1];
          if (lastMsg && lastMsg.role === 'ai') {
            newMsgs[newMsgs.length - 1] = { ...lastMsg, text: fullText };
          }
          return newMsgs;
        });
      }
      
      if (fullText) {
        // Generate speech automatically for the full AI response after streaming finishes
        const audioBase64 = await generateSpeech(fullText, lang);
        if (audioBase64) {
          setMessages(prev => {
            const newMsgs = [...prev];
            const lastMsg = newMsgs[newMsgs.length - 1];
            if (lastMsg && lastMsg.role === 'ai') {
              newMsgs[newMsgs.length - 1] = { ...lastMsg, audio: audioBase64 };
            }
            return newMsgs;
          });
          playAudio(audioBase64);
        }
      }
    } catch (error) {
      console.error("Chat error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = () => handleSendWithText(input);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 100, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 100, scale: 0.9 }}
      className={cn(
        "fixed bottom-28 z-50 w-[400px] max-w-[calc(100vw-2rem)] h-[600px] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden",
        lang === 'ar' ? "left-8" : "right-8"
      )}
    >
      {/* Header */}
      <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-sm">{t.support}</h3>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">{lang === 'ar' ? 'متصل الآن' : 'Online Now'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isSpeaking && (
            <button 
              onClick={stopAudio}
              className="p-2 bg-rose-500/20 text-rose-400 rounded-lg hover:bg-rose-500/30 transition-all flex items-center gap-1 text-[10px] font-bold"
            >
              <VolumeX className="w-3 h-3" /> {lang === 'ar' ? 'إيقاف' : 'Stop'}
            </button>
          )}
          <button 
            onClick={onStartCall}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors text-emerald-400"
            title={lang === 'ar' ? 'اتصال صوتي' : 'Voice Call'}
          >
            <Phone className="w-5 h-5" />
          </button>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
        <div className="grid grid-cols-2 gap-2 mb-4">
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="p-3 bg-white border border-slate-200 rounded-2xl text-center hover:border-emerald-500 hover:bg-emerald-50 transition-all group"
          >
            <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
              <FileUp className="w-5 h-5" />
            </div>
            <p className="text-[10px] font-bold text-slate-900 uppercase tracking-wider">{lang === 'ar' ? 'تحليل مستند' : 'Analyze Doc'}</p>
          </button>
          <button 
            onClick={onStartCall}
            className="p-3 bg-white border border-slate-200 rounded-2xl text-center hover:border-emerald-500 hover:bg-emerald-50 transition-all group"
          >
            <div className="w-10 h-10 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
              <Phone className="w-5 h-5" />
            </div>
            <p className="text-[10px] font-bold text-slate-900 uppercase tracking-wider">{lang === 'ar' ? 'اتصال ذكي' : 'Smart Call'}</p>
          </button>
        </div>

        {messages.map((msg, idx) => (
          <div key={idx} className={cn(
            "flex flex-col max-w-[90%]",
            msg.role === 'user' ? (lang === 'ar' ? "mr-auto items-start" : "ml-auto items-end") : (lang === 'ar' ? "ml-auto items-end" : "mr-auto items-start")
          )}>
            <div className={cn(
              "p-3 rounded-2xl text-sm shadow-sm whitespace-pre-wrap",
              msg.role === 'user' 
                ? "bg-emerald-500 text-white rounded-br-none" 
                : "bg-white text-slate-700 border border-slate-100 rounded-bl-none"
            )}>
              {msg.text}

              {msg.isReport && msg.analysis && (
                <div id={`report-${idx}`} className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-200 text-slate-800">
                  <div className="flex items-center gap-2 mb-3 pb-2 border-bottom border-slate-200">
                    <FileSearch className="w-5 h-5 text-emerald-500" />
                    <h4 className="font-bold text-xs uppercase tracking-wider">
                      {lang === 'ar' ? 'تقرير فحص المستند' : 'Document Inspection Report'}
                    </h4>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <div className={cn(
                        "bg-white p-2 rounded-lg border transition-all relative",
                        msg.analysis.issues?.find((i: any) => i.field === 'importerName') ? "border-rose-500 bg-rose-50/30 shadow-[0_0_10px_rgba(244,63,94,0.1)]" : "border-slate-100"
                      )}>
                        {msg.analysis.issues?.find((i: any) => i.field === 'importerName') && (
                          <AlertCircle className="w-3 h-3 text-rose-500 absolute top-1 right-1" />
                        )}
                        <p className="text-[10px] font-bold text-slate-400 uppercase">{t.importer}</p>
                        <p className="text-[11px] font-bold text-slate-700 truncate">{msg.analysis.importerName || '---'}</p>
                      </div>
                      <div className={cn(
                        "bg-white p-2 rounded-lg border transition-all relative",
                        msg.analysis.issues?.find((i: any) => i.field === 'exporterName') ? "border-rose-500 bg-rose-50/30 shadow-[0_0_10px_rgba(244,63,94,0.1)]" : "border-slate-100"
                      )}>
                        {msg.analysis.issues?.find((i: any) => i.field === 'exporterName') && (
                          <AlertCircle className="w-3 h-3 text-rose-500 absolute top-1 right-1" />
                        )}
                        <p className="text-[10px] font-bold text-slate-400 uppercase">{t.exporter}</p>
                        <p className="text-[11px] font-bold text-slate-700 truncate">{msg.analysis.exporterName || '---'}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">{lang === 'ar' ? 'الملخص التنفيذي' : 'Executive Summary'}</p>
                      <p className="text-xs leading-relaxed">{lang === 'ar' ? msg.analysis.summaryAr : msg.analysis.summaryEn}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {msg.analysis.hsCode && (
                        <div className={cn(
                          "p-2 rounded-lg border transition-all relative",
                          msg.analysis.issues?.find((i: any) => i.field === 'hsCode') 
                            ? "border-rose-500 bg-rose-50 shadow-[0_0_10px_rgba(244,63,94,0.1)]" 
                            : "bg-emerald-50 border-emerald-100"
                        )}>
                          {msg.analysis.issues?.find((i: any) => i.field === 'hsCode') && (
                            <AlertCircle className="w-3 h-3 text-rose-500 absolute top-1 right-1" />
                          )}
                          <p className={cn(
                            "text-[10px] font-bold uppercase",
                            msg.analysis.issues?.find((i: any) => i.field === 'hsCode') ? "text-rose-600" : "text-emerald-600"
                          )}>{t.hsCode}</p>
                          <p className={cn(
                            "text-sm font-mono font-bold",
                            msg.analysis.issues?.find((i: any) => i.field === 'hsCode') ? "text-rose-700" : "text-emerald-700"
                          )}>{msg.analysis.hsCode}</p>
                        </div>
                      )}
                      {msg.analysis.totalValue && (
                        <div className={cn(
                          "p-2 rounded-lg transition-all relative border",
                          msg.analysis.issues?.find((i: any) => i.field === 'totalValue') 
                            ? "border-rose-500 bg-rose-50 shadow-[0_0_10px_rgba(244,63,94,0.1)]" 
                            : "bg-slate-900 border-transparent text-white"
                        )}>
                          {msg.analysis.issues?.find((i: any) => i.field === 'totalValue') && (
                            <AlertCircle className="w-3 h-3 text-rose-500 absolute top-1 right-1" />
                          )}
                          <p className={cn(
                            "text-[10px] font-bold uppercase",
                            msg.analysis.issues?.find((i: any) => i.field === 'totalValue') ? "text-rose-600" : "text-amber-400"
                          )}>{t.totalValue}</p>
                          <p className={cn(
                            "text-sm font-bold",
                            msg.analysis.issues?.find((i: any) => i.field === 'totalValue') ? "text-rose-700" : "text-white"
                          )}>{msg.analysis.totalValue} <span className="text-[10px] opacity-60">{msg.analysis.currency}</span></p>
                        </div>
                      )}
                    </div>

                    {msg.analysis.restrictionAuthorityAr && (
                      <div className={cn(
                        "p-2 rounded-lg border flex items-center gap-2 transition-all relative",
                        msg.analysis.issues?.find((i: any) => i.field === 'restrictionAuthority') 
                          ? "border-rose-500 bg-rose-50 shadow-[0_0_10px_rgba(244,63,94,0.1)]" 
                          : "bg-amber-50 border-amber-100"
                      )}>
                        {msg.analysis.issues?.find((i: any) => i.field === 'restrictionAuthority') ? (
                          <AlertCircle className="w-4 h-4 text-rose-600" />
                        ) : (
                          <ShieldAlert className="w-4 h-4 text-amber-600" />
                        )}
                        <div>
                          <p className={cn(
                            "text-[10px] font-bold uppercase",
                            msg.analysis.issues?.find((i: any) => i.field === 'restrictionAuthority') ? "text-rose-600" : "text-amber-600"
                          )}>{t.restrictionAuthority}</p>
                          <p className={cn(
                            "text-xs font-bold",
                            msg.analysis.issues?.find((i: any) => i.field === 'restrictionAuthority') ? "text-rose-900" : "text-amber-900"
                          )}>{lang === 'ar' ? msg.analysis.restrictionAuthorityAr : msg.analysis.restrictionAuthorityEn}</p>
                        </div>
                      </div>
                    )}

                    {msg.analysis.issues && msg.analysis.issues.length > 0 && (
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{lang === 'ar' ? 'الملاحظات والمخاطر' : 'Issues & Risks'}</p>
                        <div className="space-y-1">
                          {msg.analysis.issues.map((issue: any, i: number) => (
                            <div key={i} className="flex flex-col gap-1 text-[11px] p-2 bg-white rounded-lg border border-slate-100">
                              <div className="flex items-start gap-2">
                                <div className={cn(
                                  "w-1.5 h-1.5 rounded-full mt-1 shrink-0",
                                  issue.severity === 'high' ? "bg-rose-500" : issue.severity === 'medium' ? "bg-amber-500" : "bg-blue-500"
                                )} />
                                <span className="font-medium">{lang === 'ar' ? issue.descriptionAr : issue.descriptionEn}</span>
                              </div>
                              {issue.suggestionAr && (
                                <div className="mt-1 pl-3 border-l-2 border-emerald-500/30 text-[10px] text-emerald-600 font-bold italic">
                                  {lang === 'ar' ? `✓ ${t.suggestion}: ${issue.suggestionAr}` : `✓ ${t.suggestion}: ${issue.suggestionEn}`}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <button 
                    onClick={() => exportToPDF(msg.analysis, idx)}
                    className="mt-4 w-full py-2 bg-slate-900 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all"
                  >
                    <Download className="w-4 h-4" />
                    {lang === 'ar' ? 'تحميل التقرير PDF' : 'Download PDF Report'}
                  </button>
                </div>
              )}
            </div>
            {msg.role === 'ai' && (
              <button 
                onClick={() => handleReadMessage(idx)}
                disabled={isLoading}
                className={cn(
                  "mt-1 flex items-center gap-1 text-[10px] font-bold transition-all",
                  isSpeaking && currentAudioRef.current?.src.includes(msg.audio || '---') 
                    ? "text-rose-500" 
                    : "text-emerald-600 hover:underline"
                )}
              >
                {isSpeaking && currentAudioRef.current?.src.includes(msg.audio || '---') ? (
                  <>
                    <VolumeX className="w-3 h-3" />
                    {lang === 'ar' ? 'إيقاف' : 'Stop'}
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3 h-3" />
                    {t.speak}
                  </>
                )}
              </button>
            )}
          </div>
        ))}
        {isLoading && (
          <div className={cn(
            "flex flex-col max-w-[85%]",
            lang === 'ar' ? "ml-auto items-end" : "mr-auto items-start"
          )}>
            <div className="bg-white p-3 rounded-2xl text-sm border border-slate-100 flex items-center gap-2">
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" />
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
              <span className="text-slate-400 text-xs">{t.aiThinking}</span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-white border-t border-slate-100">
        {attachedFiles.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {attachedFiles.map((file, idx) => (
              <div key={idx} className="p-2 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-2 max-w-[180px]">
                <div className="w-6 h-6 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center shrink-0">
                  <FileText className="w-3 h-3" />
                </div>
                <span className="text-[10px] font-bold text-slate-700 truncate">{file.name}</span>
                <button 
                  onClick={() => removeAttachedFile(idx)}
                  className="p-1 hover:bg-slate-200 rounded-full transition-colors"
                >
                  <X className="w-3 h-3 text-slate-400" />
                </button>
              </div>
            ))}
          </div>
        )}
        <div className="relative mb-3">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={isListening ? (lang === 'ar' ? 'جاري الاستماع...' : 'Listening...') : t.typeMessage}
            className={cn(
              "w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-sm",
              lang === 'ar' ? "pr-12 pl-20" : "pl-12 pr-20"
            )}
          />
          <button 
            onClick={() => chatFileInputRef.current?.click()}
            className={cn(
              "absolute top-1/2 -translate-y-1/2 w-8 h-8 rounded-xl flex items-center justify-center transition-all",
              lang === 'ar' ? "right-2" : "left-2",
              attachedFiles.length > 0 ? "bg-emerald-100 text-emerald-600" : "text-slate-400 hover:bg-slate-100"
            )}
            title={lang === 'ar' ? 'إرفاق مستند' : 'Attach Document'}
          >
            <Paperclip className="w-4 h-4" />
          </button>
          <div className={cn(
            "absolute top-1/2 -translate-y-1/2 flex items-center gap-1",
            lang === 'ar' ? "left-2" : "right-2"
          )}>
            <button 
              onClick={startListening}
              className={cn(
                "w-8 h-8 rounded-xl flex items-center justify-center transition-all",
                isListening 
                  ? "bg-rose-500 text-white animate-pulse shadow-lg shadow-rose-500/20" 
                  : "bg-slate-100 text-slate-400 hover:bg-emerald-100 hover:text-emerald-600"
              )}
              title={lang === 'ar' ? 'تحدث' : 'Speak'}
            >
              <Mic className={cn("w-4 h-4", isListening && "animate-bounce")} />
            </button>
            <button 
              onClick={handleSend}
              disabled={isLoading || (!input.trim() && attachedFiles.length === 0)}
              className="w-8 h-8 bg-emerald-500 text-white rounded-xl flex items-center justify-center hover:bg-emerald-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-500/20"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
              className="hidden" 
              accept=".pdf,.jpg,.jpeg,.png"
              multiple
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="text-slate-400 hover:text-emerald-500 transition-colors flex items-center gap-1"
              title={lang === 'ar' ? 'رفع مستند' : 'Upload Document'}
            >
              <FileUp className="w-5 h-5" />
              <span className="text-[10px] font-bold uppercase tracking-wider">{lang === 'ar' ? 'تحليل مباشر' : 'Direct Audit'}</span>
            </button>

            <div className="h-4 w-px bg-slate-200" />

            <input 
              type="file" 
              ref={chatFileInputRef} 
              onChange={handleChatFileUpload} 
              className="hidden" 
              accept=".pdf,.jpg,.jpeg,.png"
              multiple
            />
            <button 
              onClick={() => chatFileInputRef.current?.click()}
              className={cn(
                "text-slate-400 hover:text-emerald-500 transition-colors flex items-center gap-1",
                attachedFiles.length > 0 ? "text-emerald-500" : ""
              )}
              title={lang === 'ar' ? 'إرفاق مستند' : 'Attach Document'}
            >
              <Paperclip className="w-5 h-5" />
              <span className="text-[10px] font-bold uppercase tracking-wider">{lang === 'ar' ? 'إرفاق' : 'Attach'}</span>
            </button>
            
            <div className="h-4 w-px bg-slate-200" />
            
            <button 
              onClick={onStartCall}
              className="text-slate-400 hover:text-emerald-500 transition-colors flex items-center gap-1"
              title={lang === 'ar' ? 'اتصال ذكي' : 'Smart Call'}
            >
              <Phone className="w-5 h-5" />
              <span className="text-[10px] font-bold uppercase tracking-wider">{lang === 'ar' ? 'اتصال' : 'Call'}</span>
            </button>
          </div>

          {isSpeaking && (
            <button 
              onClick={stopAudio}
              className="flex items-center gap-1.5 px-2 py-1 bg-rose-50 rounded-lg border border-rose-100 hover:bg-rose-100 transition-colors"
            >
              <div className="flex gap-0.5 items-end h-3">
                <div className="w-0.5 bg-rose-500 animate-[bounce_0.8s_infinite]" />
                <div className="w-0.5 bg-rose-500 animate-[bounce_0.8s_infinite_0.1s] h-full" />
                <div className="w-0.5 bg-rose-500 animate-[bounce_0.8s_infinite_0.2s] h-2/3" />
              </div>
              <span className="text-[9px] font-bold text-rose-600 uppercase tracking-tighter">{t.stopVoice}</span>
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// --- Views ---

function LoginView({ onLogin, lang, t, darkMode }: { onLogin: (user: { email: string; name: string }) => void, lang: Language, t: any, darkMode: boolean }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate login
    onLogin({ email, name: email.split('@')[0] });
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-6">
      <Card className="w-full max-w-md p-8 glass shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-primary/10 text-primary rounded-3xl flex items-center justify-center mx-auto mb-6">
            <ShieldCheck className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-display font-bold text-slate-900 dark:text-white mb-2">
            {isSignUp ? t.signUp : t.welcomeBack}
          </h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium">
            {t.authSubtitle}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              {t.email}
            </label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className={cn(
                  "w-full pl-12 pr-4 py-4 rounded-2xl border focus:outline-none focus:ring-4 transition-all font-medium",
                  darkMode ? "bg-slate-900 border-slate-800 text-white focus:ring-primary/10 focus:border-primary" : "bg-white border-slate-200 text-slate-900 focus:ring-primary/5 focus:border-primary"
                )}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              {t.password}
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={cn(
                  "w-full pl-12 pr-4 py-4 rounded-2xl border focus:outline-none focus:ring-4 transition-all font-medium",
                  darkMode ? "bg-slate-900 border-slate-800 text-white focus:ring-primary/10 focus:border-primary" : "bg-white border-slate-200 text-slate-900 focus:ring-primary/5 focus:border-primary"
                )}
              />
            </div>
          </div>

          <button 
            type="submit"
            className="w-full py-4 bg-primary text-white rounded-2xl font-bold text-lg hover:bg-primary/90 transition-all shadow-xl shadow-primary/20 active:scale-[0.98]"
          >
            {isSignUp ? t.signUp : t.signIn}
          </button>

          <div className="relative py-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200 dark:border-slate-800"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white dark:bg-slate-900 px-2 text-slate-500 font-bold tracking-widest">
                {lang === 'ar' ? 'أو' : 'OR'}
              </span>
            </div>
          </div>

          <button 
            type="button"
            onClick={() => onLogin({ email: 'guest@visiongate.ai', name: lang === 'ar' ? 'زائر' : 'Guest' })}
            className="w-full py-4 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-2xl font-bold text-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-all active:scale-[0.98] flex items-center justify-center gap-3"
          >
            <Zap className="w-5 h-5 text-amber-500" />
            {t.guestAccess}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">
            {isSignUp ? (lang === 'ar' ? 'لديك حساب بالفعل؟' : 'Already have an account?') : t.dontHaveAccount}{' '}
            <button 
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-primary font-bold hover:underline"
            >
              {isSignUp ? t.signIn : t.signUp}
            </button>
          </p>
        </div>
      </Card>
    </div>
  );
}

function UserTypeSelection({ onSelect, lang, t }: any) {
  const types = [
    { id: 'individual', icon: Globe, titleAr: 'فرد / تاجر صغير', titleEn: 'Individual / Small Trader', descAr: 'استيراد سيارة أو بضاعة شخصية', descEn: 'Importing a car or personal goods', color: 'from-blue-500 to-indigo-600' },
    { id: 'company', icon: ShieldCheck, titleAr: 'شركة متوسطة', titleEn: 'Medium Company', descAr: 'إدارة أسطول وتدقيق مستندات منتظمة', descEn: 'Fleet management and regular audit', color: 'from-emerald-500 to-teal-600' },
    { id: 'provider', icon: ShieldCheck, titleAr: 'مستشار جمركي', titleEn: 'Customs Consultant', descAr: 'مخلص جمركي أو محامي جمركي', descEn: 'Customs broker or lawyer', color: 'from-purple-500 to-pink-600' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-5xl mx-auto text-center py-16 px-6"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="mb-16"
      >
        <h2 className="text-5xl font-display font-bold text-slate-900 dark:text-white mb-6 tracking-tight">
          {t.welcome}
        </h2>
        <p className="text-xl text-slate-500 dark:text-slate-400 max-w-2xl mx-auto font-medium">
          {lang === 'ar' ? 'اختر هويتك لنقوم بتخصيص الأدوات والذكاء الاصطناعي بما يناسب احتياجاتك الجمركية.' : 'Select your identity so we can customize tools and AI to suit your customs needs.'}
        </p>
      </motion.div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {types.map((type, idx) => (
          <motion.button
            key={type.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + (idx * 0.1) }}
            onClick={() => onSelect(type.id)}
            className="group relative bg-white dark:bg-slate-900 p-10 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 hover:border-primary hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500 text-center overflow-hidden"
          >
            <div className={cn("absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-5 transition-opacity duration-500", type.color)} />
            
            <div className={cn("w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-8 bg-gradient-to-br shadow-xl transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6 text-white", type.color)}>
              <type.icon className="w-10 h-10" />
            </div>
            
            <h3 className="text-2xl font-display font-bold text-slate-900 dark:text-white mb-4">
              {lang === 'ar' ? type.titleAr : type.titleEn}
            </h3>
            <p className="text-base text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
              {lang === 'ar' ? type.descAr : type.descEn}
            </p>
            
            <div className="mt-8 flex items-center justify-center gap-2 text-primary font-bold text-sm opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-2 group-hover:translate-y-0">
              <span>{lang === 'ar' ? 'ابدأ الآن' : 'Start Now'}</span>
              <ArrowRight className={cn("w-4 h-4", lang === 'ar' ? "rotate-180" : "")} />
            </div>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}

const NewsFeed = ({ lang, t, darkMode }: any) => {
  const news = [
    {
      id: 1,
      titleAr: 'تحديث جديد في نظام التعرفة الجمركية لعام 2026',
      titleEn: 'New Customs Tariff Update for 2026',
      date: '2026-03-10',
      categoryAr: 'أنظمة',
      categoryEn: 'Regulations'
    },
    {
      id: 2,
      titleAr: 'تسهيلات جديدة للمستوردين المعتمدين (AEO)',
      titleEn: 'New Facilities for Authorized Economic Operators (AEO)',
      date: '2026-03-08',
      categoryAr: 'تسهيلات',
      categoryEn: 'Facilities'
    },
    {
      id: 3,
      titleAr: 'ورشة عمل حول الامتثال الجمركي الذكي في دبي',
      titleEn: 'Workshop on Smart Customs Compliance in Dubai',
      date: '2026-03-05',
      categoryAr: 'فعاليات',
      categoryEn: 'Events'
    }
  ];

  return (
    <Card className="p-8 h-full">
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-3">
          <Globe className="w-6 h-6 text-primary" />
          {t.news}
        </h3>
        <button className="text-xs font-bold text-primary hover:underline">{t.viewAll}</button>
      </div>
      <div className="space-y-6">
        {news.map((item) => (
          <div key={item.id} className="group cursor-pointer">
            <div className="flex items-center gap-3 mb-2">
              <span className="px-2 py-0.5 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest rounded">
                {lang === 'ar' ? item.categoryAr : item.categoryEn}
              </span>
              <span className="text-[10px] font-bold text-slate-400">{item.date}</span>
            </div>
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 group-hover:text-primary transition-colors line-clamp-2 leading-snug">
              {lang === 'ar' ? item.titleAr : item.titleEn}
            </h4>
          </div>
        ))}
      </div>
    </Card>
  );
};

function DailyInsight({ lang, darkMode }: any) {
  const [insight, setInsight] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchInsight = async () => {
      try {
        const ai = getAiInstance();
        const prompt = `Provide a short, professional daily customs compliance tip or insight for a ${lang === 'ar' ? 'Middle Eastern' : 'Global'} customs professional. 
        Keep it under 30 words. Language: ${lang === 'ar' ? 'Arabic' : 'English'}.`;
        
        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: prompt
        });
        setInsight(response.text || '');
      } catch (error) {
        setInsight(lang === 'ar' ? 'تأكد دائماً من مطابقة رمز النظام المنسق مع الفاتورة التجارية.' : 'Always ensure the HS Code matches the commercial invoice.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchInsight();
  }, [lang]);

  return (
    <Card className={cn("p-6 border-none relative overflow-hidden", darkMode ? "bg-indigo-900/20" : "bg-indigo-50")}>
      <div className="relative z-10 flex items-start gap-4">
        <div className="w-10 h-10 bg-indigo-500 text-white rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-indigo-500/20">
          <Zap className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <p className="text-[10px] font-black uppercase tracking-widest text-indigo-500">{lang === 'ar' ? 'نصيحة اليوم الذكية' : 'Daily AI Insight'}</p>
          {isLoading ? (
            <div className="h-4 w-32 bg-indigo-200 dark:bg-indigo-800 animate-pulse rounded mt-2" />
          ) : (
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed italic">"{insight}"</p>
          )}
        </div>
      </div>
    </Card>
  );
}

function DashboardView({ lang, t, documents, reminders, userType, setSupportOpen, setActiveTab, setGlobalCallActive, darkMode, subscription, profileImage, setProfileImage }: any) {
  const welcomeMsg = {
    individual: lang === 'ar' ? 'أهلاً بك، مستعد لاستيراد سيارتك؟' : 'Welcome, ready to import your car?',
    company: lang === 'ar' ? 'أهلاً بك، كيف يمكننا تأمين عملياتك اليوم؟' : 'Welcome, how can we secure your operations today?',
    provider: lang === 'ar' ? 'أهلاً بك، أدواتك الاحترافية جاهزة.' : 'Welcome, your professional tools are ready.',
  }[userType as keyof typeof welcomeMsg];

  const getPlanName = () => {
    if (subscription.plan === 'Free') return lang === 'ar' ? 'الوصول المجاني' : 'Free Access';
    if (subscription.plan === 'Professional') return lang === 'ar' ? 'الباقة الاحترافية' : 'Professional Plan';
    if (subscription.plan === 'Business') return lang === 'ar' ? 'باقة الأعمال' : 'Business Plan';
    if (subscription.plan === 'Enterprise') return lang === 'ar' ? 'باقة الشركات' : 'Corporate Plan';
    return subscription.plan;
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-8"
    >
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 bg-gradient-to-br from-primary to-secondary rounded-[2.5rem] p-10 text-white relative overflow-hidden shadow-2xl shadow-primary/20">
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
            <div className="flex-1">
              <motion.h2 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="text-4xl font-display font-bold mb-4 leading-tight"
              >
                {welcomeMsg}
              </motion.h2>
              <motion.p 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="text-white/80 text-lg max-w-md font-medium leading-relaxed"
              >
                {lang === 'ar' 
                  ? 'تطبيق واحد يدقق لك، يقيم سيارتك، ويحفظ مستنداتك لتدخل بثقة وتخرج بأمان.' 
                  : 'One app to audit, value your car, and save your documents to enter with confidence and exit safely.'}
              </motion.p>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mt-10 flex flex-wrap gap-4"
              >
                <button 
                  onClick={() => setSupportOpen(true)}
                  className="px-8 py-3.5 bg-white text-primary rounded-2xl font-bold hover:bg-slate-50 transition-all flex items-center gap-3 shadow-xl shadow-black/10"
                >
                  <MessageSquare className="w-5 h-5" />
                  {lang === 'ar' ? 'استشارة فورية' : 'Instant Chat'}
                </button>
                <button 
                  onClick={() => setGlobalCallActive(true)}
                  className="px-8 py-3.5 bg-white/20 backdrop-blur-md text-white border border-white/30 rounded-2xl font-bold hover:bg-white/30 transition-all flex items-center gap-3"
                >
                  <Phone className="w-5 h-5" />
                  {lang === 'ar' ? 'اتصال صوتي' : 'Voice Call'}
                </button>
              </motion.div>
            </div>

            {userType === 'provider' && (
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="relative group shrink-0"
              >
                <div className="w-40 h-40 rounded-[2rem] border-4 border-white/30 shadow-2xl overflow-hidden bg-white/10 backdrop-blur-sm">
                  <img src={profileImage} alt="Consultant" className="w-full h-full object-cover" />
                </div>
                <label className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-[2rem] backdrop-blur-sm">
                  <UploadCloud className="w-8 h-8 mb-2 text-white" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-white text-center px-4">
                    {lang === 'ar' ? 'تغيير الصورة' : 'Change Photo'}
                  </span>
                  <input 
                    type="file" 
                    className="hidden" 
                    accept="image/*" 
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => setProfileImage(reader.result as string);
                        reader.readAsDataURL(file);
                      }
                    }} 
                  />
                </label>
              </motion.div>
            )}
          </div>
          <ShieldCheck className="absolute -right-20 -bottom-20 w-80 h-80 text-white opacity-10 rotate-12 pointer-events-none" />
        </div>

        <Card className={cn("lg:w-96 p-8 flex flex-col justify-between glass", darkMode ? "bg-slate-900/50" : "bg-white/50")}>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="w-14 h-14 bg-accent/10 text-accent rounded-2xl flex items-center justify-center shadow-inner">
                <Crown className="w-7 h-7" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                {t.subscription}
              </span>
            </div>
            <div>
              <h4 className={cn("text-2xl font-display font-bold", darkMode ? "text-white" : "text-slate-900")}>{getPlanName()}</h4>
              <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mt-1">
                {subscription.plan === 'Free' 
                  ? (lang === 'ar' ? 'محدود الخصائص' : 'Limited Features') 
                  : (lang === 'ar' ? 'مفعل بالكامل' : 'Fully Activated')}
              </p>
            </div>
          </div>
          <button 
            onClick={() => setActiveTab('pricing')}
            className="w-full mt-8 py-4 bg-primary text-white rounded-2xl font-bold text-base hover:bg-primary/90 transition-all shadow-xl shadow-primary/20 active:scale-[0.98]"
          >
            {subscription.plan === 'Free' ? (lang === 'ar' ? 'ترقية الآن' : 'Upgrade Now') : (lang === 'ar' ? 'إدارة الاشتراك' : 'Manage Subscription')}
          </button>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <DashboardStatCard 
          icon={Activity} 
          label={userType === 'company' ? (lang === 'ar' ? 'القضايا النشطة' : 'Active Cases') : t.activeCases} 
          value="12" 
          color="text-blue-500" 
          bg="bg-blue-50 dark:bg-blue-500/10" 
        />
        <DashboardStatCard 
          icon={HeartPulse} 
          label={lang === 'ar' ? 'معدل الامتثال' : 'Compliance Rate'} 
          value="88%" 
          color="text-emerald-500" 
          bg="bg-emerald-50 dark:bg-emerald-500/10" 
        />
        <DashboardStatCard 
          icon={Zap} 
          label={lang === 'ar' ? 'توقع تأخير الشحنات' : 'Delay Prediction'} 
          value={lang === 'ar' ? 'منخفض' : 'Low'} 
          color="text-amber-500" 
          bg="bg-amber-50 dark:bg-amber-500/10" 
        />
        <DashboardStatCard 
          icon={TrendingUp} 
          label={lang === 'ar' ? 'الغرامات الموفرة' : 'Saved Fines'} 
          value="AED 15,400" 
          color="text-primary" 
          bg="bg-primary/5 dark:bg-primary/10" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <section>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-3">
                <FileText className="w-6 h-6 text-primary" />
                {t.recentDocs}
              </h3>
              <div className="flex items-center gap-4">
                <a 
                  href="https://www.dubaicustoms.gov.ae/ar/CustomsInformation/Pages/CustomsNotices.aspx" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-slate-400 hover:text-primary flex items-center gap-1 transition-colors"
                >
                  <ExternalLink className="w-3 h-3" />
                  {lang === 'ar' ? 'الإعلانات الجمركية' : 'Customs Notices'}
                </a>
                <button onClick={() => setActiveTab('vault')} className="text-primary font-bold text-sm hover:underline">{t.viewAll}</button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {documents.slice(0, 4).map((doc: any) => (
                <Card key={doc.id} className="p-5 flex items-center gap-4 group">
                  <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-500 group-hover:bg-primary group-hover:text-white transition-all duration-300">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-900 dark:text-white truncate text-sm">{doc.name}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">{doc.date} • {doc.size}</p>
                  </div>
                </Card>
              ))}
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-3">
                <Bell className="w-6 h-6 text-accent" />
                {t.upcomingReminders}
              </h3>
              <button onClick={() => setActiveTab('reminders')} className="text-primary font-bold text-sm hover:underline">{t.viewAll}</button>
            </div>
            <div className="space-y-3">
              {reminders.slice(0, 3).map((rem: any) => (
                <Card key={rem.id} className="p-5 flex items-center justify-between group">
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center",
                      rem.priority === 'high' ? "bg-rose-100 text-rose-600" : "bg-amber-100 text-amber-600"
                    )}>
                      <AlertCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white text-sm">{rem.title}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">{rem.date}</p>
                    </div>
                  </div>
                  <button className="p-2 text-slate-300 hover:text-primary transition-colors">
                    <ArrowRight className={cn("w-5 h-5", lang === 'ar' ? "rotate-180" : "")} />
                  </button>
                </Card>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-8">
          <Card className="p-8 bg-slate-900 text-white border-none shadow-2xl shadow-slate-900/30 relative overflow-hidden">
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20">
                  <MessageSquare className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="text-lg font-display font-bold">{t.consultancyCenter}</h4>
                  <p className="text-[10px] text-primary font-black uppercase tracking-widest">{lang === 'ar' ? 'جاهز للرد' : 'Ready to respond'}</p>
                </div>
              </div>
              <p className="text-sm text-slate-400 font-medium leading-relaxed mb-8">
                {lang === 'ar' 
                  ? 'المستشار الذكي مطلع على جميع ملفاتك لمساعدتك في الرد على العملاء أو تحليل قضاياك المعقدة.' 
                  : 'The AI Consultant is aware of all your files to help you respond to clients or analyze complex cases.'}
              </p>
              <button 
                onClick={() => setSupportOpen(true)}
                className="w-full bg-white text-slate-900 py-4 rounded-2xl font-bold text-sm hover:bg-slate-100 transition-all shadow-xl active:scale-[0.98]"
              >
                {lang === 'ar' ? 'فتح الدردشة الذكية' : 'Open Smart Chat'}
              </button>
            </div>
            <div className="absolute -right-10 -top-10 w-40 h-40 bg-primary/20 rounded-full blur-3xl" />
          </Card>

          <NewsFeed lang={lang} t={t} darkMode={darkMode} />
          
          <DailyInsight lang={lang} darkMode={darkMode} />
        </div>
      </div>
    </motion.div>
  );
}

const DashboardStatCard = ({ icon: Icon, label, value, color, bg }: any) => (
  <Card className="p-6 flex items-center gap-5">
    <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner", bg, color)}>
      <Icon className="w-7 h-7" />
    </div>
    <div>
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{label}</p>
      <p className={cn("text-2xl font-display font-bold", color)}>{value}</p>
    </div>
  </Card>
);

function AnalyticsView({ lang, t }: any) {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-5xl mx-auto space-y-6"
    >
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-3xl font-bold text-slate-900">{t.analytics}</h2>
        <button className="text-slate-400 hover:text-slate-600 font-medium">{t.back}</button>
      </div>

      <Card className="p-8 bg-slate-900 text-white">
        <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-emerald-400" />
          {lang === 'ar' ? '📈 ملخص أداء التدقيق:' : '📈 Audit Performance Summary:'}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <p className="text-slate-400 text-xs uppercase font-bold mb-1">{t.totalAudits}</p>
            <p className="text-3xl font-bold">25</p>
          </div>
          <div>
            <p className="text-slate-400 text-xs uppercase font-bold mb-1">{t.totalDuties}</p>
            <p className="text-3xl font-bold">145,000 <span className="text-sm font-normal">AED</span></p>
          </div>
          <div>
            <p className="text-slate-400 text-xs uppercase font-bold mb-1">{t.expectedSavings}</p>
            <p className="text-3xl font-bold text-emerald-400">22,000 <span className="text-sm font-normal">AED</span></p>
          </div>
          <div>
            <p className="text-slate-400 text-xs uppercase font-bold mb-1">{t.auditAccuracy}</p>
            <p className="text-3xl font-bold">97%</p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-900">{lang === 'ar' ? '📅 تقارير حسب الفترة:' : '📅 Reports by Period:'}</h3>
            <select className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1 text-sm outline-none">
              <option>{lang === 'ar' ? 'آخر شهر' : 'Last Month'}</option>
              <option>{lang === 'ar' ? 'آخر 3 أشهر' : 'Last 3 Months'}</option>
            </select>
          </div>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-600">{lang === 'ar' ? 'تدقيقات السيارات' : 'Car Audits'}</span>
                <span className="font-bold">15 {lang === 'ar' ? 'تدقيق' : 'Audits'}</span>
              </div>
              <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full w-[60%]" />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-600">{lang === 'ar' ? 'تدقيقات سلع أخرى' : 'Other Goods Audits'}</span>
                <span className="font-bold">10 {lang === 'ar' ? 'تدقيقات' : 'Audits'}</span>
              </div>
              <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                <div className="bg-blue-500 h-full w-[40%]" />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-600">{lang === 'ar' ? 'المستندات المضافة' : 'Documents Added'}</span>
                <span className="font-bold">18 {lang === 'ar' ? 'مستند' : 'Documents'}</span>
              </div>
              <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-full w-[75%]" />
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="font-bold text-slate-900 mb-6">{lang === 'ar' ? 'أكثر السيارات تدقيقاً:' : 'Most Audited Cars:'}</h3>
          <div className="space-y-4">
            {[
              { name: 'تويوتا لاند كروزر', count: 7 },
              { name: 'نيسان باترول', count: 4 },
              { name: 'مرسيدس G-Class', count: 3 },
            ].map((car, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center font-bold text-slate-400 text-xs border border-slate-100">
                    {idx + 1}
                  </div>
                  <span className="font-medium text-slate-700">{car.name}</span>
                </div>
                <span className="text-sm font-bold text-slate-400">({car.count} {lang === 'ar' ? 'مرات' : 'times'})</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="flex gap-4">
        <button className="flex-1 bg-emerald-500 text-white py-4 rounded-2xl font-bold hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2">
          <Download className="w-5 h-5" />
          {lang === 'ar' ? '📥 تصدير التقرير PDF' : '📥 Export PDF Report'}
        </button>
        <button className="flex-1 bg-white border border-slate-200 py-4 rounded-2xl font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
          <Globe className="w-5 h-5" />
          {lang === 'ar' ? '📤 مشاركة' : '📤 Share'}
        </button>
      </div>
    </motion.div>
  );
}

function ProfileView({ lang, t, profileImage, setProfileImage, userName, setUserName, darkMode, setDarkMode, subscription, setActiveTab, onLogout }: any) {
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const getPlanName = () => {
    if (subscription.plan === 'Free') return lang === 'ar' ? 'الوصول المجاني' : 'Free Access';
    if (subscription.plan === 'Professional') return lang === 'ar' ? 'الباقة الاحترافية' : 'Professional Plan';
    if (subscription.plan === 'Business') return lang === 'ar' ? 'باقة الأعمال' : 'Business Plan';
    if (subscription.plan === 'Enterprise') return lang === 'ar' ? 'باقة الشركات' : 'Corporate Plan';
    return subscription.plan;
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-4xl mx-auto space-y-6"
    >
      <div className="flex items-center justify-between mb-8">
        <h2 className={cn("text-3xl font-bold", darkMode ? "text-white" : "text-slate-900")}>{t.profile}</h2>
        <button className="text-slate-400 hover:text-slate-600 font-medium">{t.back}</button>
      </div>

      <Card className="p-8">
        <div className={cn("flex items-center gap-6 mb-8 pb-8 border-b", darkMode ? "border-slate-800" : "border-slate-100")}>
          <div className="relative group">
            <div className={cn("w-24 h-24 rounded-3xl border-4 shadow-xl overflow-hidden", darkMode ? "bg-slate-800 border-slate-700" : "bg-slate-100 border-white")}>
              <img src={profileImage} alt="Consultant" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
            </div>
            <label className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-3xl">
              <UploadCloud className="w-6 h-6 mb-1" />
              <span className="text-[10px] font-bold uppercase tracking-wider">
                {lang === 'ar' ? 'تحميل صورة المستشار' : 'Upload Consultant Photo'}
              </span>
              <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
            </label>
          </div>
          <div>
            <h3 className={cn("text-2xl font-bold", darkMode ? "text-white" : "text-slate-900")}>{userName}</h3>
            <p className="text-slate-400 flex items-center gap-2 mt-1">
              <Crown className="w-4 h-4 text-amber-500" />
              {lang === 'ar' ? 'عضو منذ يناير 2026' : 'Member since Jan 2026'}
            </p>
            <div className="mt-3 inline-flex items-center gap-2 bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-xs font-bold">
              {lang === 'ar' ? `${t.plan}: ${getPlanName()}` : `${t.plan}: ${getPlanName()}`}
              {subscription.plan !== 'Free' && ` (${subscription.billing === 'monthly' ? (lang === 'ar' ? 'شهري' : 'Monthly') : (lang === 'ar' ? 'سنوي' : 'Yearly')})`}
            </div>
          </div>
          <button 
            onClick={() => setActiveTab('pricing')}
            className="mr-auto bg-emerald-500 text-white px-6 py-2 rounded-xl font-bold hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20"
          >
            {lang === 'ar' ? '🔼 ترقية الباقة' : '🔼 Upgrade Plan'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <h4 className={cn("font-bold flex items-center gap-2", darkMode ? "text-white" : "text-slate-900")}>
              <BarChart className="w-5 h-5 text-emerald-500" />
              {t.auditStats}
            </h4>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">{lang === 'ar' ? 'تدقيقات سيارات:' : 'Car Audits:'}</span>
                <span className={cn("font-bold", darkMode ? "text-slate-300" : "text-slate-900")}>12 {lang === 'ar' ? 'هذا الشهر' : 'this month'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">{lang === 'ar' ? 'تدقيقات جمركية:' : 'Customs Audits:'}</span>
                <span className={cn("font-bold", darkMode ? "text-slate-300" : "text-slate-900")}>45</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">{lang === 'ar' ? 'مستندات في الخزينة:' : 'Docs in Vault:'}</span>
                <span className={cn("font-bold", darkMode ? "text-slate-300" : "text-slate-900")}>34</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">{lang === 'ar' ? 'غرامات وفرتها:' : 'Fines Saved:'}</span>
                <span className="font-bold text-emerald-600">~8,500 AED</span>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <h4 className={cn("font-bold flex items-center gap-2", darkMode ? "text-white" : "text-slate-900")}>
              <Bell className="w-5 h-5 text-emerald-500" />
              {t.notificationSettings}
            </h4>
            <div className="space-y-4">
              {[
                { label: t.darkMode, type: 'theme' },
                { label: 'تنبيهات انتهاء التراخيص', active: true },
                { label: 'تنبيهات تغيير الرسوم الجمركية', active: true },
                { label: 'تنبيهات انتهاء صلاحية تقارير التدقيق', active: true },
                { label: 'تحديثات تشريعية', active: false },
              ].map((setting: any, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <span className={cn("text-sm", darkMode ? "text-slate-400" : "text-slate-600")}>{setting.label}</span>
                  <div 
                    onClick={() => setting.type === 'theme' ? setDarkMode(!darkMode) : null}
                    className={cn(
                      "w-10 h-5 rounded-full relative transition-all cursor-pointer",
                      (setting.type === 'theme' ? darkMode : setting.active) ? "bg-emerald-500" : "bg-slate-200"
                    )}
                  >
                    <div className={cn(
                      "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                      (setting.type === 'theme' ? darkMode : setting.active) ? (lang === 'ar' ? "left-1" : "right-1") : (lang === 'ar' ? "right-1" : "left-1")
                    )} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12 pt-12 border-t border-slate-100">
          <div className="space-y-6">
            <h4 className="font-bold text-slate-900 flex items-center gap-2">
              <Lock className="w-5 h-5 text-emerald-500" />
              {t.securityPrivacy}
            </h4>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Face ID / بصمة</span>
                <span className="text-emerald-600 font-bold">✅ مفعل</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">المصادقة الثنائية</span>
                <span className="text-emerald-600 font-bold">✅ مفعل</span>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <h4 className="font-bold text-slate-900 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-emerald-500" />
              {t.paymentMethods}
            </h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <CreditCard className="w-5 h-5 text-slate-400" />
                  <span className="text-sm font-medium">Visa **** 4234</span>
                </div>
                <button className="text-xs text-slate-400 hover:text-slate-600">{t.edit}</button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-100 flex justify-between items-center">
          <div className="flex gap-4">
            <button className="text-sm text-slate-500 hover:underline">{t.faq}</button>
            <button className="text-sm text-slate-500 hover:underline">{t.contactSupport}</button>
          </div>
          <button 
            onClick={onLogout}
            className="text-rose-500 font-bold flex items-center gap-2 hover:bg-rose-50 px-4 py-2 rounded-xl transition-all"
          >
            <LogOut className="w-4 h-4" />
            {t.logout}
          </button>
        </div>
      </Card>
    </motion.div>
  );
}

function PricingView({ lang, t, darkMode, subscription, setSubscription }: any) {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [isPayPerCaseModalOpen, setIsPayPerCaseModalOpen] = useState(false);

  const plans = [
    { 
      id: 'free',
      name: lang === 'ar' ? 'الوصول المجاني' : 'Free Access',
      subtitle: lang === 'ar' ? 'نسخة تجريبية' : 'Trial Version',
      price: '0', 
      features: lang === 'ar' ? [
        'عدد محدود من الاستفسارات شهرياً',
        'الوصول الأساسي لقاعدة المعرفة',
        'الاطلاع على التحديثات العامة',
        'رد آلي قياسي'
      ] : [
        'Limited monthly inquiries',
        'Basic knowledge base access',
        'General updates visibility',
        'Standard automated response'
      ],
      notIncluded: lang === 'ar' ? ['التدقيق المتقدم', 'التقارير التفصيلية'] : ['Advanced Audit', 'Detailed Reports'],
      buttonText: lang === 'ar' ? 'ابدأ الآن' : 'Start Now',
      current: subscription.plan === 'Free'
    },
    { 
      id: 'professional',
      name: lang === 'ar' ? 'الباقة الاحترافية' : 'Professional Plan',
      subtitle: lang === 'ar' ? 'للتجار والمخلصين الأفراد' : 'For Traders & Individual Brokers',
      price: billingCycle === 'monthly' ? '75' : '60', 
      popular: true,
      features: lang === 'ar' ? [
        'استفسارات غير محدودة',
        'تدقيق أساسي للمستندات',
        'تحليل مخاطر أولي',
        'تنبيهات مخصصة حسب النشاط',
        'حفظ سجل الاستفسارات',
        'أولوية في الرد'
      ] : [
        'Unlimited inquiries',
        'Basic document audit',
        'Initial risk analysis',
        'Activity-based alerts',
        'Inquiry history saving',
        'Priority response'
      ],
      buttonText: lang === 'ar' ? 'اشترك الآن' : 'Subscribe Now',
      current: subscription.plan === 'Professional'
    },
    { 
      id: 'business',
      name: lang === 'ar' ? 'باقة الأعمال' : 'Business Plan',
      subtitle: lang === 'ar' ? 'لشركات التخليص والشحن' : 'For Clearing & Shipping Companies',
      price: billingCycle === 'monthly' ? '199' : '159', 
      features: lang === 'ar' ? [
        'حسابات متعددة للموظفين',
        'تدقيق متقدم للمستندات',
        'تقرير جاهزية قبل التقديم',
        'تحليل تعارض البيانات',
        'تصعيد مباشر لخبير',
        'تقارير شهرية عن الأخطاء',
        'لوحة تحكم داخلية'
      ] : [
        'Multiple employee accounts',
        'Advanced document audit',
        'Pre-submission readiness report',
        'Data conflict analysis',
        'Direct expert escalation',
        'Monthly error reports',
        'Internal dashboard'
      ],
      buttonText: lang === 'ar' ? 'اشترك الآن' : 'Subscribe Now',
      current: subscription.plan === 'Business'
    },
    { 
      id: 'enterprise',
      name: lang === 'ar' ? 'باقة الشركات' : 'Corporate Plan',
      subtitle: lang === 'ar' ? 'للشركات الكبيرة ومكاتب المحاماة' : 'For Large Corps & Law Firms',
      price: 'Custom', 
      features: lang === 'ar' ? [
        'جميع مزايا Business',
        'دعم قانوني متخصص',
        'تحليل حالات معقدة',
        'تقارير امتثال دورية',
        'مدير حساب مخصص',
        'أولوية قصوى في الرد'
      ] : [
        'All Business features',
        'Specialized legal support',
        'Complex case analysis',
        'Periodic compliance reports',
        'Dedicated account manager',
        'Highest priority response'
      ],
      buttonText: lang === 'ar' ? 'تواصل معنا' : 'Contact Us',
      current: subscription.plan === 'Enterprise'
    },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-7xl mx-auto space-y-12 pb-20"
    >
      <div className="text-center space-y-4">
        <h2 className={cn("text-4xl md:text-5xl font-black tracking-tight", darkMode ? "text-white" : "text-slate-900")}>
          {t.pricingTitle}
        </h2>
        <p className="text-slate-500 max-w-2xl mx-auto text-lg">
          {lang === 'ar' 
            ? 'مع VisionGate Audit، لا تدخل بياناتك قبل أن تتأكد 100%. اشترك الآن وادخل بثقة.' 
            : 'With VisionGate Audit, don\'t enter your data before you are 100% sure. Subscribe now and enter with confidence.'}
        </p>

        <div className="flex items-center justify-center gap-4 mt-8">
          <span className={cn("text-sm font-bold", billingCycle === 'monthly' ? "text-emerald-500" : "text-slate-400")}>
            {t.monthly}
          </span>
          <button 
            onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'yearly' : 'monthly')}
            className="w-14 h-7 bg-slate-200 dark:bg-slate-800 rounded-full relative p-1 transition-colors"
          >
            <motion.div 
              animate={{ x: billingCycle === 'monthly' ? 0 : 28 }}
              className="w-5 h-5 bg-emerald-500 rounded-full shadow-sm"
            />
          </button>
          <span className={cn("text-sm font-bold flex items-center gap-2", billingCycle === 'yearly' ? "text-emerald-500" : "text-slate-400")}>
            {t.yearly}
            <span className="bg-emerald-100 text-emerald-600 text-[10px] px-2 py-0.5 rounded-full">
              {lang === 'ar' ? 'خصم 20%' : '20% OFF'}
            </span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {plans.map((plan) => (
          <Card 
            key={plan.id} 
            className={cn(
              "relative p-8 flex flex-col h-full transition-all duration-300 hover:scale-[1.02]",
              plan.popular ? "border-emerald-500 ring-4 ring-emerald-500/10" : "",
              plan.current ? "bg-emerald-50/50 dark:bg-emerald-900/10" : ""
            )}
          >
            {plan.id !== 'free' && plan.id !== 'enterprise' && (
              <div className="absolute top-4 left-4">
                <div className="bg-amber-100 text-amber-700 text-[8px] font-black px-2 py-0.5 rounded uppercase tracking-wider">
                  {lang === 'ar' ? '7 أيام تجربة مجانية' : '7-Day Free Trial'}
                </div>
              </div>
            )}
            {plan.popular && (
              <div className="absolute top-0 right-1/2 translate-x-1/2 -translate-y-1/2 bg-emerald-500 text-white text-[10px] font-black px-4 py-1 rounded-full uppercase tracking-widest shadow-lg">
                {lang === 'ar' ? 'الأكثر شيوعاً' : 'Most Popular'}
              </div>
            )}

            <div className="mb-8">
              <h3 className={cn("text-xl font-black mb-1", darkMode ? "text-white" : "text-slate-900")}>{plan.name}</h3>
              <p className="text-slate-400 text-xs font-medium">{plan.subtitle}</p>
            </div>

            <div className="mb-8">
              <div className="flex items-baseline gap-1">
                <span className={cn("text-4xl font-black", darkMode ? "text-white" : "text-slate-900")}>
                  {plan.price === 'Custom' ? (lang === 'ar' ? 'مخصص' : 'Custom') : `${plan.price} ${lang === 'ar' ? 'درهم' : 'AED'}`}
                </span>
                {plan.price !== 'Custom' && plan.price !== '0' && (
                  <span className="text-slate-400 text-sm font-bold">/{lang === 'ar' ? 'شهر' : 'mo'}</span>
                )}
              </div>
              {billingCycle === 'yearly' && plan.price !== '0' && plan.price !== 'Custom' && (
                <p className="text-emerald-500 text-[10px] font-bold mt-1">
                  {lang === 'ar' ? 'يتم الفاتورة سنوياً' : 'Billed annually'}
                </p>
              )}
            </div>

            <div className="flex-1 space-y-4 mb-8">
              {plan.features.map((feature, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="mt-1 bg-emerald-100 dark:bg-emerald-900/30 p-0.5 rounded-full">
                    <Check className="w-3 h-3 text-emerald-600" />
                  </div>
                  <span className={cn("text-sm font-medium", darkMode ? "text-slate-300" : "text-slate-600")}>{feature}</span>
                </div>
              ))}
              {plan.notIncluded?.map((feature, i) => (
                <div key={i} className="flex items-start gap-3 opacity-50">
                  <div className="mt-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-full">
                    <X className="w-3 h-3 text-slate-400" />
                  </div>
                  <span className="text-sm font-medium text-slate-400 line-through">{feature}</span>
                </div>
              ))}
            </div>

            <button 
              onClick={() => {
                if (plan.id !== 'enterprise') {
                  setSubscription({ plan: plan.id.charAt(0).toUpperCase() + plan.id.slice(1), billing: billingCycle });
                }
              }}
              className={cn(
                "w-full py-4 rounded-2xl font-black transition-all shadow-lg",
                plan.popular 
                  ? "bg-emerald-500 text-white hover:bg-emerald-600 shadow-emerald-500/20" 
                  : (darkMode ? "bg-slate-800 text-white hover:bg-slate-700" : "bg-slate-900 text-white hover:bg-slate-800")
              )}
            >
              {plan.current ? (lang === 'ar' ? 'باقتك الحالية' : 'Current Plan') : plan.buttonText}
            </button>
          </Card>
        ))}
      </div>

      <div className={cn("p-8 rounded-3xl border-2 border-dashed text-center space-y-6", darkMode ? "bg-slate-900/50 border-slate-800" : "bg-white border-slate-100")}>
        <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-700 px-4 py-1 rounded-full text-xs font-black uppercase tracking-wider">
          <Zap className="w-3 h-3" />
          {lang === 'ar' ? 'خيار الدفع لكل حالة (Pay-Per-Case)' : 'Pay-Per-Case Option'}
        </div>
        <h3 className={cn("text-2xl font-black", darkMode ? "text-white" : "text-slate-900")}>
          {lang === 'ar' ? 'هل لديك حالة معقدة لمرة واحدة؟' : 'Have a complex one-time case?'}
        </h3>
        <p className="text-slate-500 max-w-xl mx-auto">
          {lang === 'ar' 
            ? 'نقدم خدمة الدفع لكل حالة للاستشارات المعقدة التي تتطلب تدقيقاً قانونياً وفنياً مكثفاً دون الحاجة للاشتراك السنوي أو الشهري.' 
            : 'We offer a pay-per-case service for complex consultations that require intensive legal and technical audit without a subscription.'}
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto text-start">
          {[
            { 
              title: lang === 'ar' ? 'تدقيق مستند واحد' : 'Single Doc Audit', 
              price: '25 AED',
              desc: lang === 'ar' ? 'مراجعة شاملة لمستند جمركي واحد' : 'Full review of one customs document'
            },
            { 
              title: lang === 'ar' ? 'استشارة قانونية' : 'Legal Consultation', 
              price: '150 AED',
              desc: lang === 'ar' ? 'جلسة 30 دقيقة مع خبير قانوني' : '30-min session with legal expert'
            },
            { 
              title: lang === 'ar' ? 'تقييم سيارة نادر' : 'Rare Car Valuation', 
              price: '45 AED',
              desc: lang === 'ar' ? 'تقييم دقيق للسيارات الكلاسيكية أو النادرة' : 'Accurate valuation for rare/classic cars'
            }
          ].map((item, i) => (
            <div key={i} className={cn("p-4 rounded-2xl border", darkMode ? "bg-slate-800 border-slate-700" : "bg-slate-50 border-slate-200")}>
              <h4 className={cn("font-bold text-sm", darkMode ? "text-white" : "text-slate-900")}>{item.title}</h4>
              <div className="text-emerald-500 font-black text-lg my-1">{item.price}</div>
              <p className="text-slate-400 text-[10px]">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col md:flex-row items-center justify-center gap-4">
          <button 
            onClick={() => setIsPayPerCaseModalOpen(true)}
            className="text-emerald-500 font-bold hover:underline"
          >
            {lang === 'ar' ? 'اكتشف المزيد عن Pay-Per-Case' : 'Learn more about Pay-Per-Case'}
          </button>
          <button className="bg-slate-900 text-white px-8 py-3 rounded-2xl font-bold hover:bg-slate-800 transition-all">
            {lang === 'ar' ? 'اطلب خدمة Pay-Per-Case الآن' : 'Order Pay-Per-Case Now'}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isPayPerCaseModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className={cn("w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden", darkMode ? "bg-slate-900" : "bg-white")}
            >
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h3 className={cn("text-xl font-black", darkMode ? "text-white" : "text-slate-900")}>
                  {lang === 'ar' ? 'خدمة الدفع لكل حالة (Pay-Per-Case)' : 'Pay-Per-Case Service Details'}
                </h3>
                <button onClick={() => setIsPayPerCaseModalOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-8 space-y-6 overflow-y-auto max-h-[70vh]">
                <div className="space-y-4">
                  <p className="text-slate-500 leading-relaxed">
                    {lang === 'ar' 
                      ? 'هذا الخيار مثالي للمستخدمين الذين يحتاجون إلى استشارات جمركية دقيقة لمرة واحدة دون الالتزام باشتراك شهري. نحن نضمن لك الدقة القانونية الكاملة في كل حالة.' 
                      : 'This option is ideal for users who need precise one-time customs consultations without committing to a monthly subscription. We guarantee full legal accuracy for every case.'}
                  </p>
                  
                  <div className="grid grid-cols-1 gap-4">
                    {[
                      { 
                        title: lang === 'ar' ? 'تدقيق مستند جمركي' : 'Customs Document Audit', 
                        price: '25 AED', 
                        features: lang === 'ar' ? ['مراجعة HS Code', 'التأكد من جهات القيد', 'كشف الأخطاء الحساسة'] : ['HS Code Review', 'Authority Check', 'Sensitive Error Detection']
                      },
                      { 
                        title: lang === 'ar' ? 'استشارة قانونية متخصصة' : 'Specialized Legal Consultation', 
                        price: '150 AED', 
                        features: lang === 'ar' ? ['جلسة مع خبير قانوني', 'تحليل محاضر الضبط', 'اقتراح مسارات قانونية'] : ['Session with Legal Expert', 'Seizure Report Analysis', 'Legal Path Suggestions']
                      },
                      { 
                        title: lang === 'ar' ? 'تقييم سيارة كلاسيكية/نادرة' : 'Classic/Rare Car Valuation', 
                        price: '45 AED', 
                        features: lang === 'ar' ? ['تقييم حسب السوق الإماراتي', 'شهادة تقييم معتمدة', 'تحليل القيمة الجمركية'] : ['UAE Market Valuation', 'Certified Valuation Certificate', 'Customs Value Analysis']
                      }
                    ].map((item, i) => (
                      <div key={i} className={cn("p-5 rounded-2xl border", darkMode ? "bg-slate-800 border-slate-700" : "bg-slate-50 border-slate-200")}>
                        <div className="flex justify-between items-center mb-3">
                          <h4 className={cn("font-black", darkMode ? "text-white" : "text-slate-900")}>{item.title}</h4>
                          <span className="text-emerald-500 font-black">{item.price}</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {item.features.map((f, j) => (
                            <span key={j} className="bg-white dark:bg-slate-900 px-2 py-1 rounded-lg text-[10px] font-bold text-slate-400 border border-slate-100 dark:border-slate-800">
                              {f}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className={cn("p-6 rounded-2xl", darkMode ? "bg-emerald-900/20" : "bg-emerald-50")}>
                  <h4 className="text-emerald-600 font-black mb-2 flex items-center gap-2">
                    <Crown className="w-4 h-4" />
                    {lang === 'ar' ? 'لماذا تشترك في باقاتنا؟' : 'Why subscribe to our plans?'}
                  </h4>
                  <p className="text-xs text-emerald-700 leading-relaxed">
                    {lang === 'ar' 
                      ? 'بينما توفر خدمة Pay-Per-Case حلاً سريعاً، توفر باقاتنا (التي تبدأ من 60 درهم فقط!) وصولاً غير محدود، تنبيهات استباقية، ودعماً فنياً على مدار الساعة، مما يوفر عليك آلاف الدراهم من الغرامات المحتملة شهرياً.' 
                      : 'While Pay-Per-Case offers a quick fix, our plans (starting at just 60 AED!) provide unlimited access, proactive alerts, and 24/7 technical support, saving you thousands in potential fines monthly.'}
                  </p>
                </div>
              </div>
              <div className="p-6 bg-slate-50 dark:bg-slate-800 flex gap-4">
                <button 
                  onClick={() => setIsPayPerCaseModalOpen(false)}
                  className="flex-1 py-3 bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-2xl font-bold"
                >
                  {lang === 'ar' ? 'إغلاق' : 'Close'}
                </button>
                <button className="flex-1 py-3 bg-emerald-500 text-white rounded-2xl font-bold shadow-lg shadow-emerald-500/20">
                  {lang === 'ar' ? 'اطلب الآن' : 'Order Now'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pt-12">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl flex items-center justify-center text-emerald-600 mx-auto mb-4">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h4 className={cn("font-black", darkMode ? "text-white" : "text-slate-900")}>{lang === 'ar' ? 'تقليل الغرامات' : 'Reduce Fines'}</h4>
          <p className="text-slate-500 text-sm">{lang === 'ar' ? 'تدقيق احترافي يضمن سلامة بياناتك' : 'Professional audit ensures data safety'}</p>
        </div>
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl flex items-center justify-center text-emerald-600 mx-auto mb-4">
            <Clock className="w-6 h-6" />
          </div>
          <h4 className={cn("font-black", darkMode ? "text-white" : "text-slate-900")}>{lang === 'ar' ? 'أولوية الرد' : 'Priority Response'}</h4>
          <p className="text-slate-500 text-sm">{lang === 'ar' ? 'دعم فني وقانوني سريع للمشتركين' : 'Fast technical & legal support'}</p>
        </div>
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl flex items-center justify-center text-emerald-600 mx-auto mb-4">
            <History className="w-6 h-6" />
          </div>
          <h4 className={cn("font-black", darkMode ? "text-white" : "text-slate-900")}>{lang === 'ar' ? 'سجل موثق' : 'Documented History'}</h4>
          <p className="text-slate-500 text-sm">{lang === 'ar' ? 'أرشيف كامل لجميع استشاراتك وتدقيقاتك' : 'Full archive of all consultations'}</p>
        </div>
        <div className="text-center space-y-2 md:col-span-3 lg:col-span-1">
          <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl flex items-center justify-center text-emerald-600 mx-auto mb-4">
            <Crown className="w-6 h-6" />
          </div>
          <h4 className={cn("font-black", darkMode ? "text-white" : "text-slate-900")}>{lang === 'ar' ? 'برنامج الولاء' : 'Loyalty Program'}</h4>
          <p className="text-slate-500 text-sm">{lang === 'ar' ? 'خصومات حصرية للشركات المستمرة' : 'Exclusive discounts for continuous companies'}</p>
        </div>
      </div>
    </motion.div>
  );
}

function StatCard({ icon: Icon, label, value, trend, color }: any) {
  const colors: any = {
    emerald: "bg-emerald-50 text-emerald-600",
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    rose: "bg-rose-50 text-rose-600",
  };
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center", colors[color])}>
          <Icon className="w-6 h-6" />
        </div>
        <span className={cn(
          "text-xs font-bold px-2 py-1 rounded-full",
          trend.startsWith('+') ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
        )}>
          {trend}
        </span>
      </div>
      <h4 className="text-slate-500 text-sm font-medium">{label}</h4>
      <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
    </Card>
  );
}

function AuditView({ lang, t, darkMode }: any) {
  const [query, setQuery] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [auditType, setAuditType] = useState<'text' | 'file' | 'declaration' | 'case'>('text');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const currentAudioRef = React.useRef<HTMLAudioElement | null>(null);

  const stopAudio = () => {
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current = null;
      setIsSpeaking(false);
    }
  };

  const playAudio = (base64: string) => {
    stopAudio();
    const audio = new Audio(`data:audio/mp3;base64,${base64}`);
    currentAudioRef.current = audio;
    setIsSpeaking(true);
    audio.play();
    audio.onended = () => {
      setIsSpeaking(false);
      currentAudioRef.current = null;
    };
  };

  const onDrop = (acceptedFiles: File[]) => {
    if (auditType === 'declaration') {
      setFiles(prev => [...prev, ...acceptedFiles]);
    } else {
      setFile(acceptedFiles[0]);
      setAuditType('file');
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    accept: { 'application/pdf': ['.pdf'], 'image/*': ['.jpg', '.jpeg', '.png'] },
    multiple: auditType === 'declaration'
  });

  const handleAudit = async () => {
    setResult(null);
    if (auditType === 'text') {
      if (!query) return;
      setIsAnalyzing(true);
      try {
        const data = await generalCustomsAudit(query);
        setResult({
          type: 'general',
          ...data
        });
        // Auto-read
        const textToRead = lang === 'ar' ? data.summaryAr : data.summaryEn;
        const audio = await generateSpeech(textToRead, lang);
        if (audio) playAudio(audio);
      } catch (error) {
        console.error(error);
      } finally {
        setIsAnalyzing(false);
      }
    } else if (auditType === 'case') {
      if (!query) return;
      setIsAnalyzing(true);
      try {
        const data = await analyzeCustomsCaseExplanation(query);
        setResult({
          type: 'case',
          ...data
        });
        // Auto-read
        const textToRead = lang === 'ar' ? data.analysisAr : data.analysisEn;
        const audio = await generateSpeech(textToRead, lang);
        if (audio) playAudio(audio);
      } catch (error) {
        console.error(error);
      } finally {
        setIsAnalyzing(false);
      }
    } else if (auditType === 'file') {
      if (!file) return;
      setIsAnalyzing(true);
      try {
        const reader = new FileReader();
        reader.onload = async () => {
          const base64 = (reader.result as string).split(',')[1];
          const data = await analyzeCustomsDocument(base64, file.type);
          setResult({
            type: 'document',
            ...data
          });
          setIsAnalyzing(false);
          // Auto-read
          const textToRead = lang === 'ar' ? data.summaryAr : data.summaryEn;
          const audio = await generateSpeech(textToRead, lang);
          if (audio) playAudio(audio);
        };
        reader.readAsDataURL(file);
      } catch (error) {
        console.error(error);
        setIsAnalyzing(false);
      }
    } else if (auditType === 'declaration') {
      if (files.length === 0) return;
      setIsAnalyzing(true);
      try {
        const filePromises = files.map(f => {
          return new Promise<{ base64: string; mimeType: string }>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => {
              resolve({
                base64: (reader.result as string).split(',')[1],
                mimeType: f.type
              });
            };
            reader.readAsDataURL(f);
          });
        });

        const base64Files = await Promise.all(filePromises);
        const data = await scanCustomsDeclarationDocuments(base64Files);
        setResult({
          type: 'declaration',
          ...data
        });
        // Auto-read
        const textToRead = lang === 'ar' ? data.summaryAr : data.summaryEn;
        const audio = await generateSpeech(textToRead, lang);
        if (audio) playAudio(audio);
      } catch (error) {
        console.error(error);
      } finally {
        setIsAnalyzing(false);
      }
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-5xl mx-auto space-y-8"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-display font-bold text-slate-900 dark:text-white mb-2">{t.audit}</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium">{lang === 'ar' ? 'استخدم الذكاء الاصطناعي لتدقيق مستنداتك أو الحصول على استشارة فورية.' : 'Use AI to audit your documents or get instant consultancy.'}</p>
        </div>
        <div className="flex p-1.5 bg-slate-100 dark:bg-slate-800 rounded-2xl gap-1">
          {[
            { id: 'text', label: t.textAudit, icon: MessageSquare },
            { id: 'file', label: t.fileAudit, icon: FileText },
            { id: 'declaration', label: t.declarationScan, icon: LayoutGrid },
            { id: 'case', label: t.smartConsultation, icon: ShieldCheck }
          ].map((tab) => (
            <button 
              key={tab.id}
              onClick={() => setAuditType(tab.id as any)}
              className={cn(
                "flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all duration-300",
                auditType === tab.id 
                  ? "bg-white dark:bg-slate-700 text-primary shadow-sm" 
                  : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              )}
            >
              <tab.icon className="w-4 h-4" />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {auditType === 'text' || auditType === 'case' ? (
        <Card className="p-10 glass relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -mr-32 -mt-32" />
          <div className="relative z-10">
            <label className="block text-lg font-display font-bold text-slate-900 dark:text-white mb-6">
              {auditType === 'text' 
                ? (lang === 'ar' ? 'ماذا تريد أن تدقق اليوم؟' : 'What do you want to audit today?')
                : (lang === 'ar' ? 'اشرح تفاصيل قضيتك الجمركية:' : 'Explain your customs case details:')}
            </label>
            <div className="flex flex-col gap-4">
              <textarea 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={auditType === 'text' 
                  ? (lang === 'ar' ? 'مثال: استيراد قطع غيار سيارات من ألمانيا...' : 'Example: Importing car spare parts from Germany...')
                  : (lang === 'ar' ? 'اكتب تفاصيل الواقعة أو المخالفة هنا...' : 'Type incident or violation details here...')}
                className={cn(
                  "w-full min-h-[160px] rounded-3xl p-6 text-lg font-medium focus:ring-4 focus:ring-primary/10 transition-all outline-none resize-none",
                  darkMode ? "bg-slate-900/50 border-slate-800 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
                )}
              />
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-2 text-slate-400 text-sm font-medium">
                  <Activity className="w-4 h-4" />
                  {lang === 'ar' ? 'مدعوم بـ Gemini 2.5 Flash' : 'Powered by Gemini 2.5 Flash'}
                </div>
                <button 
                  onClick={handleAudit}
                  disabled={isAnalyzing || !query}
                  className="bg-primary text-white px-10 py-4 rounded-2xl font-bold text-lg hover:bg-primary/90 transition-all shadow-xl shadow-primary/20 disabled:bg-slate-300 disabled:shadow-none flex items-center gap-3 active:scale-[0.98]"
                >
                  {isAnalyzing ? (
                    <>
                      <Clock className="w-6 h-6 animate-spin" />
                      {t.processing}
                    </>
                  ) : (
                    <>
                      <Search className="w-6 h-6" />
                      {t.startAudit}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </Card>
      ) : (
        <Card className="p-10 glass">
          <div 
            {...getRootProps()} 
            className={cn(
              "border-2 border-dashed rounded-[2.5rem] p-20 text-center transition-all cursor-pointer group",
              isDragActive ? "border-primary bg-primary/5" : "border-slate-200 dark:border-slate-800 hover:border-primary/50 hover:bg-slate-50 dark:hover:bg-slate-900/50"
            )}
          >
            <input {...getInputProps()} />
            <div className="w-24 h-24 bg-primary/10 text-primary rounded-3xl flex items-center justify-center mx-auto mb-8 group-hover:scale-110 transition-transform duration-500">
              <UploadCloud className="w-12 h-12" />
            </div>
            <h3 className="text-2xl font-display font-bold text-slate-900 dark:text-white mb-4">
              {file ? file.name : t.dropzone}
            </h3>
            <p className="text-slate-500 dark:text-slate-400 font-medium max-w-sm mx-auto">
              {lang === 'ar' ? 'يدعم الفواتير، بوالص الشحن، البيانات الجمركية، وشهادات الخروج (PDF, JPG, PNG)' : 'Supports Invoices, Bills of Lading, Customs Declarations, and Exit Certificates (PDF, JPG, PNG)'}
            </p>
            {file && (
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  handleAudit();
                }}
                disabled={isAnalyzing}
                className="mt-10 bg-primary text-white px-12 py-4 rounded-2xl font-bold text-lg hover:bg-primary/90 transition-all shadow-xl shadow-primary/20 flex items-center gap-3 mx-auto"
              >
                {isAnalyzing ? <Clock className="w-6 h-6 animate-spin" /> : <Search className="w-6 h-6" />}
                {isAnalyzing ? t.processing : t.startAudit}
              </button>
            )}
          </div>
        </Card>
      )}
      {auditType === 'declaration' ? (
        <Card className="p-8">
          <div className="mb-6">
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              {t.integratedAudit}
            </h3>
            <p className="text-slate-500 text-sm">
              {lang === 'ar' 
                ? 'ارفع جميع المستندات المتعلقة بالبيان (فاتورة، بوليصة شحن، بيان جمركي، إلخ) للتحقق من تطابق البيانات واكتشاف الأخطاء.' 
                : 'Upload all documents related to the declaration (Invoice, Bill of Lading, Customs Declaration, etc.) to verify data consistency and detect errors.'}
            </p>
          </div>

          <div 
            {...getRootProps()} 
            className={cn(
              "border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer mb-6",
              isDragActive ? "border-emerald-500 bg-emerald-50" : "border-slate-200 hover:border-emerald-400 hover:bg-slate-50"
            )}
          >
            <input {...getInputProps()} />
            <UploadCloud className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-600 font-medium">{lang === 'ar' ? 'اسحب وأفلت جميع المستندات هنا' : 'Drag & drop all documents here'}</p>
            <p className="text-slate-400 text-xs mt-1">{lang === 'ar' ? 'يمكنك رفع عدة ملفات معاً' : 'You can upload multiple files together'}</p>
          </div>

          {files.length > 0 && (
            <div className="space-y-2 mb-8">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  {t.selectedFiles}: ({files.length})
                </h4>
                <button 
                  onClick={() => setFiles([])}
                  className="text-xs text-rose-500 font-bold hover:underline"
                >
                  {t.clearAll}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {files.map((f, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <FileText className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span className="text-sm text-slate-700 truncate">{f.name}</span>
                    </div>
                    <button onClick={() => setFiles(prev => prev.filter((_, idx) => idx !== i))}>
                      <X className="w-4 h-4 text-slate-400 hover:text-rose-500" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-center">
            <button
              disabled={files.length === 0 || isAnalyzing}
              onClick={handleAudit}
              className={cn(
                "px-10 py-4 rounded-2xl font-bold text-white transition-all flex items-center gap-2 text-lg",
                files.length === 0 || isAnalyzing ? "bg-slate-300 cursor-not-allowed" : "bg-emerald-500 hover:bg-emerald-600 shadow-xl shadow-emerald-500/20"
              )}
            >
              {isAnalyzing ? <Clock className="w-6 h-6 animate-spin" /> : <Zap className="w-6 h-6" />}
              {isAnalyzing ? t.processing : t.startComprehensiveAudit}
            </button>
          </div>
        </Card>
      ) : (
        <Card className="p-8 space-y-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">
              {lang === 'ar' ? 'اشرح قضيتك الجمركية بالتفصيل:' : 'Explain your customs case in detail:'}
            </label>
            <textarea 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={lang === 'ar' ? 'اكتب هنا شرحاً وافياً للقضية، مثلاً: "تم حجز شحنة بسبب اختلاف في بند التعرفة..." ' : 'Write a full explanation of the case here, e.g., "A shipment was seized due to a difference in the tariff heading..."'}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-lg focus:ring-2 focus:ring-emerald-500/20 outline-none min-h-[200px] resize-none"
            />
          </div>
          <div className="flex justify-center">
            <button 
              onClick={handleAudit}
              disabled={isAnalyzing || !query}
              className="bg-emerald-500 text-white px-10 py-4 rounded-2xl font-bold hover:bg-emerald-600 transition-all disabled:bg-slate-300 shadow-xl shadow-emerald-500/20 flex items-center gap-3 text-lg"
            >
              {isAnalyzing ? <Clock className="w-6 h-6 animate-spin" /> : <Scale className="w-6 h-6" />}
              {isAnalyzing ? t.processing : t.startAudit}
            </button>
          </div>
        </Card>
      )}

      {result && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
          {result.type === 'case' ? (
            <div className="space-y-8">
              <Card className="p-10 glass border-2 border-primary/20 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary via-secondary to-accent" />
                <h3 className="text-3xl font-display font-bold text-slate-900 dark:text-white mb-10 flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center">
                    <Scale className="w-6 h-6" />
                  </div>
                  {lang === 'ar' ? 'تحليل القضية الجمركية الذكي' : 'Smart Customs Case Analysis'}
                </h3>
                
                <div className="space-y-10">
                  <div className="bg-slate-50 dark:bg-slate-900/50 p-8 rounded-[2rem] border border-slate-100 dark:border-slate-800">
                    <h4 className="text-xl font-display font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-3">
                      <ShieldCheck className="w-6 h-6 text-primary" />
                      {t.legalAnalysis}
                    </h4>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-lg text-start font-medium">
                      {lang === 'ar' ? result.analysisAr : result.analysisEn}
                    </p>
                  </div>

                  {result.legalArticles && result.legalArticles.length > 0 && (
                    <div className="space-y-6">
                      <h4 className="text-xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-3">
                        <FileText className="w-6 h-6 text-primary" />
                        {t.legalArticles}
                      </h4>
                      <div className="grid grid-cols-1 gap-4">
                        {result.legalArticles.map((article: string, i: number) => (
                          <div key={i} className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 flex items-start gap-4 transition-all hover:border-primary/30">
                            <span className="bg-primary/10 text-primary px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest mt-1">Article</span>
                            <span className="font-medium leading-relaxed">{article}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <h4 className="text-xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-3">
                        <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                        {t.recommendations}
                      </h4>
                      <div className="space-y-3">
                        {(lang === 'ar' ? result.recommendationsAr : result.recommendationsEn).map((rec: string, i: number) => (
                          <div key={i} className="flex items-start gap-4 p-4 bg-emerald-50/50 dark:bg-emerald-500/5 rounded-2xl border border-emerald-100 dark:border-emerald-500/20">
                            <ArrowRight className={cn("w-5 h-5 text-emerald-500 mt-0.5 shrink-0", lang === 'ar' ? "rotate-180" : "")} />
                            <span className="text-slate-700 dark:text-slate-300 font-medium">{rec}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-6">
                      <h4 className="text-xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-3">
                        <AlertCircle className="w-6 h-6 text-rose-500" />
                        {t.penalties}
                      </h4>
                      <div className="p-6 bg-rose-50 dark:bg-rose-500/5 border border-rose-100 dark:border-rose-500/20 rounded-2xl text-rose-700 dark:text-rose-400 font-bold leading-relaxed">
                        {lang === 'ar' ? result.penaltiesAr : result.penaltiesEn}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-3">
                          <FileText className="w-6 h-6 text-primary" />
                          {t.clemencyLetter}
                        </h4>
                        <button 
                          onClick={() => {
                            navigator.clipboard.writeText(lang === 'ar' ? result.clemencyLetterAr : result.clemencyLetterEn);
                          }}
                          className="text-sm text-primary font-black uppercase tracking-widest hover:underline flex items-center gap-2"
                        >
                          <Copy className="w-4 h-4" /> {t.copyDraft}
                        </button>
                      </div>
                      <div className="p-8 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2rem] text-sm text-slate-600 dark:text-slate-400 font-mono whitespace-pre-wrap max-h-[320px] overflow-y-auto leading-relaxed">
                        {lang === 'ar' ? result.clemencyLetterAr : result.clemencyLetterEn}
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-3">
                          <Scale className="w-6 h-6 text-primary" />
                          {t.legalResponse}
                        </h4>
                        <button 
                          onClick={() => {
                            navigator.clipboard.writeText(lang === 'ar' ? result.legalResponseAr : result.legalResponseEn);
                          }}
                          className="text-sm text-primary font-black uppercase tracking-widest hover:underline flex items-center gap-2"
                        >
                          <Copy className="w-4 h-4" /> {t.copyResponse}
                        </button>
                      </div>
                      <div className="p-8 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2rem] text-sm text-slate-600 dark:text-slate-400 font-mono whitespace-pre-wrap max-h-[320px] overflow-y-auto leading-relaxed">
                        {lang === 'ar' ? result.legalResponseAr : result.legalResponseEn}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          ) : result.type === 'declaration' ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="p-6 text-center">
                  <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <p className="text-sm text-slate-500 mb-1">{t.riskIndex}</p>
                  <p className="text-2xl font-black text-slate-900">{result.riskScore}%</p>
                </Card>
                <Card className="p-6 text-center">
                  <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FileText className="w-6 h-6" />
                  </div>
                  <p className="text-sm text-slate-500 mb-1">{lang === 'ar' ? 'المستندات المفحوصة' : 'Scanned Documents'}</p>
                  <p className="text-2xl font-black text-slate-900">{result.documentCount}</p>
                </Card>
                <Card className="p-6 text-center">
                  <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <AlertCircle className="w-6 h-6" />
                  </div>
                  <p className="text-sm text-slate-500 mb-1">{t.issuesFound}</p>
                  <p className="text-2xl font-black text-slate-900">{result.issues?.length || 0}</p>
                </Card>
              </div>

              <Card className="p-6 bg-emerald-50 border-emerald-100">
                <h3 className="text-lg font-bold text-emerald-900 mb-2">{t.auditSummary}</h3>
                <p className="text-emerald-800 leading-relaxed text-sm">
                  {lang === 'ar' ? result.summaryAr : result.summaryEn}
                </p>
              </Card>

              {result.issues && result.issues.length > 0 && (
                <div className="space-y-4">
                  <h3 className="font-bold text-slate-900 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-rose-500" />
                    {t.issuesFound}
                  </h3>
                  <div className="grid grid-cols-1 gap-3">
                    {result.issues.map((issue: any, idx: number) => (
                      <div key={idx} className="bg-white border border-slate-200 p-4 rounded-xl flex items-start gap-4">
                        <div className={cn(
                          "p-2 rounded-lg shrink-0",
                          issue.severity === 'high' ? "bg-rose-100 text-rose-600" : "bg-amber-100 text-amber-600"
                        )}>
                          <AlertCircle className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900 mb-1">
                            {lang === 'ar' ? issue.descriptionAr : issue.descriptionEn}
                          </p>
                          <p className="text-xs text-slate-500">
                            {lang === 'ar' ? issue.suggestionAr : issue.suggestionEn}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50">
                  <h3 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
                    <Database className="w-4 h-4 text-emerald-500" />
                    {t.extractedData}
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-start">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        <th className="px-4 py-3 text-start text-[10px] font-bold text-slate-400 uppercase">{lang === 'ar' ? 'البند' : 'Item'}</th>
                        <th className="px-4 py-3 text-start text-[10px] font-bold text-slate-400 uppercase">{lang === 'ar' ? 'الوصف' : 'Description'}</th>
                        <th className="px-4 py-3 text-start text-[10px] font-bold text-slate-400 uppercase">{lang === 'ar' ? 'القيمة' : 'Value'}</th>
                        <th className="px-4 py-3 text-start text-[10px] font-bold text-slate-400 uppercase">{lang === 'ar' ? 'المنشأ' : 'Origin'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {result.items?.map((doc: any, i: number) => (
                        <tr key={i} className="hover:bg-slate-50 transition-colors">
                          <td className="px-4 py-4 text-sm font-mono font-bold text-emerald-600">{doc.hsCode}</td>
                          <td className="px-4 py-4">
                            <span className="text-sm text-slate-700 block font-medium">{lang === 'ar' ? doc.descriptionAr : doc.descriptionEn}</span>
                            <span className="text-[10px] text-slate-400 truncate max-w-[150px] block">
                              {lang === 'ar' ? doc.correctDescriptionAr : doc.correctDescriptionEn}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-sm font-bold text-slate-900">{doc.totalValue} {doc.currency}</td>
                          <td className="px-4 py-4 text-sm text-slate-600">{lang === 'ar' ? doc.originCountryAr : doc.originCountryEn}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : result.type === 'general' ? (
            <Card className="p-8 border-2 border-emerald-500/20">
              <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <ShieldCheck className="w-6 h-6 text-emerald-500" />
                {lang === 'ar' ? '🎯 نتيجة التدقيق:' : '🎯 Audit Result:'}
              </h3>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 bg-slate-50 rounded-xl">
                  <span className="text-slate-500">{lang === 'ar' ? 'التصنيف الجمركي:' : 'HS Code:'}</span>
                  <div className="text-end">
                    <span className="font-mono font-bold text-emerald-600 block">{result.hsCode}</span>
                    <span className="text-[10px] text-slate-400 font-medium">{lang === 'ar' ? result.correctDescriptionAr : result.correctDescriptionEn}</span>
                  </div>
                </div>
                <div className="flex justify-between items-center p-4 bg-slate-50 rounded-xl">
                  <span className="text-slate-500">{lang === 'ar' ? 'الرسوم:' : 'Duties:'}</span>
                  <span className="font-bold text-slate-900">{result.duties}</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-slate-50 rounded-xl">
                  <span className="text-slate-500">{lang === 'ar' ? 'المستندات المطلوبة:' : 'Required Documents:'}</span>
                  <span className="font-bold text-slate-900">{result.documents?.length} {lang === 'ar' ? 'مستندات' : 'documents'}</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-slate-50 rounded-xl">
                  <span className="text-slate-500">{lang === 'ar' ? 'درجة الثقة:' : 'Confidence:'}</span>
                  <span className="font-bold text-emerald-600">{result.confidence}%</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-slate-50 rounded-xl">
                  <span className="text-slate-500">{lang === 'ar' ? 'مستوى المخاطرة:' : 'Risk Level:'}</span>
                  <span className={cn(
                    "font-bold uppercase",
                    result.riskLevel === 'low' ? "text-emerald-600" : result.riskLevel === 'medium' ? "text-amber-600" : "text-rose-600"
                  )}>
                    {lang === 'ar' ? (result.riskLevel === 'low' ? 'منخفض' : result.riskLevel === 'medium' ? 'متوسط' : 'عالي') : result.riskLevel}
                  </span>
                </div>
              </div>
            </Card>
          ) : (
            <>
              <Card className="p-6 bg-emerald-50 border-emerald-100">
                <h3 className="text-lg font-bold text-emerald-900 mb-2">{t.results}</h3>
                <p className="text-emerald-800 leading-relaxed">
                  {lang === 'ar' ? result.summaryAr : result.summaryEn}
                </p>
                {result.hsCode && (
                  <div className="mt-4 flex flex-col gap-2 bg-white p-3 rounded-xl border border-emerald-200">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-400 uppercase">{t.hsCode}:</span>
                      <span className="text-sm font-mono font-bold text-emerald-600">{result.hsCode}</span>
                    </div>
                    <p className="text-xs text-slate-600 font-medium border-t border-slate-100 pt-2">
                      {lang === 'ar' ? result.correctDescriptionAr : result.correctDescriptionEn}
                    </p>
                  </div>
                )}
              </Card>

              {/* Extracted Data Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.totalValue && (
                  <div className={cn("p-4 rounded-2xl border", darkMode ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100")}>
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{lang === 'ar' ? 'القيمة الإجمالية' : 'Total Value'}</p>
                    <p className="text-lg font-black text-emerald-500">{result.totalValue} {result.currency}</p>
                  </div>
                )}
                {result.importerName && (
                  <div className={cn("p-4 rounded-2xl border", darkMode ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100")}>
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{lang === 'ar' ? 'المستورد' : 'Importer'}</p>
                    <p className="text-sm font-bold text-slate-700">{result.importerName}</p>
                  </div>
                )}
                {result.exporterName && (
                  <div className={cn("p-4 rounded-2xl border", darkMode ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100")}>
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{lang === 'ar' ? 'المصدر' : 'Exporter'}</p>
                    <p className="text-sm font-bold text-slate-700">{result.exporterName}</p>
                  </div>
                )}
                {(result.restrictionAuthorityAr || result.restrictionAuthorityEn) && (
                  <div className={cn("p-4 rounded-2xl border", darkMode ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100")}>
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{lang === 'ar' ? 'جهة القيد' : 'Restriction Authority'}</p>
                    <p className="text-sm font-bold text-amber-600">{lang === 'ar' ? result.restrictionAuthorityAr : result.restrictionAuthorityEn}</p>
                  </div>
                )}
              </div>

              {result.issues && result.issues.length > 0 && (
                <div className="grid grid-cols-1 gap-4">
                  {result.issues.map((issue: any, idx: number) => (
                    <Card key={idx} className="p-4 flex items-start gap-4">
                      <div className={cn(
                        "p-2 rounded-lg",
                        issue.severity === 'high' ? "bg-rose-100 text-rose-600" : issue.severity === 'medium' ? "bg-amber-100 text-amber-600" : "bg-blue-100 text-blue-600"
                      )}>
                        <AlertCircle className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-bold uppercase tracking-wider opacity-60">
                            {lang === 'ar' ? 'الخطورة:' : 'Severity:'} {
                              issue.severity === 'high' ? (lang === 'ar' ? 'عالية' : 'High') : 
                              issue.severity === 'medium' ? (lang === 'ar' ? 'متوسطة' : 'Medium') : 
                              (lang === 'ar' ? 'منخفضة' : 'Low')
                            }
                          </span>
                        </div>
                        <p className="text-slate-700 font-medium">
                          {lang === 'ar' ? issue.descriptionAr : issue.descriptionEn}
                        </p>
                        {(issue.suggestionAr || issue.suggestionEn) && (
                          <div className="mt-2 bg-emerald-50 dark:bg-emerald-900/20 p-2 rounded-lg border border-emerald-100 dark:border-emerald-800/30">
                            <p className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase mb-1">{lang === 'ar' ? 'التوصية:' : 'Recommendation:'}</p>
                            <p className="text-xs text-emerald-900 dark:text-emerald-200">{lang === 'ar' ? issue.suggestionAr : issue.suggestionEn}</p>
                          </div>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </>
          )}

          <div className="flex flex-col gap-4">
          <div className="flex gap-4">
            <button className="flex-1 bg-emerald-500 text-white py-4 rounded-2xl font-bold hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2">
              <Download className="w-5 h-5" />
              {t.saveToVault}
            </button>
            <button className="flex-1 bg-white border border-slate-200 py-4 rounded-2xl font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
              <Globe className="w-5 h-5" />
              {t.share}
            </button>
          </div>
          <button 
            onClick={async () => {
              const text = lang === 'ar' ? (result.type === 'case' ? result.analysisAr : result.summaryAr) : (result.type === 'case' ? result.analysisEn : result.summaryEn);
              
              if (isSpeaking) {
                stopAudio();
                return;
              }

              const audio = await generateSpeech(text, lang);
              if (audio) playAudio(audio);
            }}
            className={cn(
              "w-full py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2",
              isSpeaking ? "bg-rose-500 text-white hover:bg-rose-600" : "bg-slate-900 text-white hover:bg-slate-800"
            )}
          >
            {isSpeaking ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            {isSpeaking ? (lang === 'ar' ? 'إيقاف القراءة' : 'Stop Reading') : t.reReadSummary}
          </button>
          </div>
        </motion.div>
      )}

      <div className="mt-12">
        <h4 className="font-bold text-slate-900 mb-4">{lang === 'ar' ? '🔥 عمليات تدقيق شائعة:' : '🔥 Popular Audits:'}</h4>
        <div className="flex flex-wrap gap-2">
          {['رسوم جمركية', 'تصنيف جوالات', 'مستندات شحن', 'غرامات تأخير', 'ترخيص استيراد', 'شهادة منشأ'].map(tag => (
            <button key={tag} className="px-4 py-2 bg-white border border-slate-200 rounded-full text-sm text-slate-600 hover:border-emerald-500 hover:text-emerald-600 transition-all">
              {tag}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}





function ValuationView({ lang, t }: any) {
  const [formData, setFormData] = useState({
    brand: 'Toyota',
    model: 'Land Cruiser',
    year: 2020,
    origin: 'USA',
    carValue: 30000,
    shipping: 2000,
    insurance: 500
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [valuationReport, setValuationReport] = useState<any>(null);
  const [showNotes, setShowNotes] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const currentAudioRef = React.useRef<HTMLAudioElement | null>(null);

  const stopAudio = () => {
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current = null;
      setIsSpeaking(false);
    }
  };

  const playAudio = (base64: string) => {
    stopAudio();
    const audio = new Audio(`data:audio/mp3;base64,${base64}`);
    currentAudioRef.current = audio;
    setIsSpeaking(true);
    audio.play();
    audio.onended = () => {
      setIsSpeaking(false);
      currentAudioRef.current = null;
    };
  };

  const handleValuation = async () => {
    setIsProcessing(true);
    try {
      const report = await estimateCarValue(formData);
      setValuationReport(report);
      // Auto-read
      const textToRead = lang === 'ar' ? report.notesAr : report.notesEn;
      const audio = await generateSpeech(textToRead, lang);
      if (audio) playAudio(audio);
    } catch (error) {
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-5xl mx-auto space-y-8"
    >
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">{t.valuation}</h2>
          <p className="text-slate-500 mt-1">{lang === 'ar' ? 'مقيم السيارات الذكي حسب نظام جمارك دبي' : 'Smart Auto Valuator based on Dubai Customs'}</p>
        </div>
        <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-sm">
          <Car className="w-6 h-6 text-emerald-500" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Input Form */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="p-6">
            <h3 className="font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Plus className="w-5 h-5 text-emerald-500" />
              {lang === 'ar' ? 'بيانات السيارة والتكاليف' : 'Car Details & Costs'}
            </h3>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">{t.brand}</label>
                  <select 
                    value={formData.brand}
                    onChange={(e) => setFormData({...formData, brand: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none"
                  >
                    <option>Toyota</option>
                    <option>Nissan</option>
                    <option>Mercedes</option>
                    <option>BMW</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">{t.year}</label>
                  <select 
                    value={formData.year}
                    onChange={(e) => setFormData({...formData, year: parseInt(e.target.value)})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none"
                  >
                    {[2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018].map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">{t.model}</label>
                <input 
                  type="text"
                  value={formData.model}
                  onChange={(e) => setFormData({...formData, model: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">{lang === 'ar' ? 'قيمة السيارة (USD)' : 'Car Value (USD)'}</label>
                <input 
                  type="number"
                  value={formData.carValue}
                  onChange={(e) => setFormData({...formData, carValue: parseFloat(e.target.value)})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-mono focus:ring-2 focus:ring-emerald-500/20 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">{lang === 'ar' ? 'الشحن (USD)' : 'Shipping (USD)'}</label>
                  <input 
                    type="number"
                    value={formData.shipping}
                    onChange={(e) => setFormData({...formData, shipping: parseFloat(e.target.value)})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-mono focus:ring-2 focus:ring-emerald-500/20 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">{lang === 'ar' ? 'التأمين (USD)' : 'Insurance (USD)'}</label>
                  <input 
                    type="number"
                    value={formData.insurance}
                    onChange={(e) => setFormData({...formData, insurance: parseFloat(e.target.value)})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-mono focus:ring-2 focus:ring-emerald-500/20 outline-none"
                  />
                </div>
              </div>

              <button
                onClick={handleValuation}
                disabled={isProcessing}
                className="w-full bg-emerald-500 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-500/20 mt-4"
              >
                {isProcessing ? <Clock className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                {t.auditAndCalculate}
              </button>
            </div>
          </Card>

          <Card className="p-6 bg-slate-900 text-white">
            <h4 className="font-bold mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-emerald-400" />
              {t.requiredDocs}
            </h4>
            <ul className="space-y-3 text-sm opacity-80">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> {lang === 'ar' ? 'جواز سفر ساري' : 'Valid Passport'}</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> {lang === 'ar' ? 'تأشيرة إقامة سارية' : 'Valid Residency Visa'}</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> {lang === 'ar' ? 'فاتورة شراء أصلية' : 'Original Purchase Invoice'}</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> {lang === 'ar' ? 'بوليصة شحن' : 'Bill of Lading'}</li>
            </ul>
          </Card>
        </div>

        {/* Report Area */}
        <div className="lg:col-span-7">
          {valuationReport ? (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="border-2 border-emerald-500/20">
                <div className="p-8 border-b border-slate-100 bg-slate-50/50">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h3 className="text-2xl font-bold text-slate-900">{t.auditReport}</h3>
                      <p className="text-slate-400 text-sm mt-1">ID: {valuationReport.id} • {valuationReport.date}</p>
                    </div>
                    <div className="bg-emerald-100 text-emerald-700 px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest">
                      {t.verified}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{t.brand}</p>
                      <p className="font-bold text-slate-900">{valuationReport.brand}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{t.model}</p>
                      <p className="font-bold text-slate-900">{valuationReport.model}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{t.year}</p>
                      <p className="font-bold text-slate-900">{valuationReport.year}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{t.origin}</p>
                      <p className="font-bold text-slate-900">{valuationReport.origin}</p>
                    </div>
                  </div>
                </div>

                <div className="p-8 space-y-8">
                  {/* Calculation Breakdown */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-slate-500">{lang === 'ar' ? 'القيمة الإجمالية CIF' : 'Total CIF Value'}</span>
                      <span className="font-mono font-bold text-slate-900">${valuationReport.cif.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-slate-500">{lang === 'ar' ? 'الاستهلاك (سنوات: ' : 'Depreciation (Years: '}{valuationReport.yearsDiff})</span>
                      <span className="font-mono font-bold text-rose-500">-{valuationReport.depreciationRate * 100}%</span>
                    </div>
                    <div className="h-px bg-slate-100" />
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-900">{lang === 'ar' ? 'القيمة بعد الاستهلاك' : 'Depreciated Value'}</span>
                      <span className="font-mono font-bold text-emerald-600">${valuationReport.depreciatedValue.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Duties Section */}
                  <div className="bg-slate-50 rounded-2xl p-6 space-y-4">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-slate-500">{lang === 'ar' ? 'الرسوم الجمركية (5%)' : 'Customs Duty (5%)'}</span>
                      <div className="text-end">
                        <p className="font-mono font-bold text-slate-900">${valuationReport.customsDuty.toLocaleString()}</p>
                        <p className="text-[10px] text-slate-400">≈ {(valuationReport.customsDuty * 3.6725).toLocaleString()} AED</p>
                      </div>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-slate-500">{lang === 'ar' ? 'ضريبة القيمة المضافة (5%)' : 'VAT (5%)'}</span>
                      <div className="text-end">
                        <p className="font-mono font-bold text-slate-900">${valuationReport.vat.toLocaleString()}</p>
                        <p className="text-[10px] text-slate-400">≈ {(valuationReport.vat * 3.6725).toLocaleString()} AED</p>
                      </div>
                    </div>
                  </div>

                  {/* Final Total */}
                  <div className="bg-emerald-600 rounded-2xl p-8 text-white shadow-xl shadow-emerald-600/20">
                    <p className="text-xs font-bold uppercase tracking-widest opacity-80 mb-2">{lang === 'ar' ? 'الإجمالي المستحق للدفع' : 'Total Payable Amount'}</p>
                    <div className="flex items-baseline justify-between">
                      <h4 className="text-4xl font-bold">${valuationReport.totalUSD.toLocaleString()}</h4>
                      <p className="text-xl font-medium opacity-90">{valuationReport.totalAED.toLocaleString()} AED</p>
                    </div>
                  </div>

                  {/* Audit Status Section */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{lang === 'ar' ? 'صحة البيانات' : 'Data Accuracy'}</p>
                      <p className="font-bold text-emerald-600">95%</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{lang === 'ar' ? 'مستوى المخاطرة' : 'Risk Level'}</p>
                      <p className="font-bold text-emerald-600">{lang === 'ar' ? 'منخفض' : 'Low'}</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{lang === 'ar' ? 'التوصية' : 'Recommendation'}</p>
                      <p className="font-bold text-emerald-600">{lang === 'ar' ? 'مناسبة للاستيراد' : 'Suitable for Import'}</p>
                    </div>
                  </div>

                  {/* Context & Notes Section */}
                  <div className="border-t border-slate-100 pt-6">
                    <button 
                      onClick={() => setShowNotes(!showNotes)}
                      className="w-full flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-all group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-slate-400 group-hover:text-emerald-500 transition-colors shadow-sm">
                          <FileText className="w-4 h-4" />
                        </div>
                        <span className="font-bold text-slate-700 text-sm">
                          {lang === 'ar' ? 'ملاحظات وسياق التقييم' : 'Valuation Notes & Context'}
                        </span>
                      </div>
                      <ChevronDown className={cn("w-5 h-5 text-slate-400 transition-transform duration-300", showNotes && "rotate-180")} />
                    </button>
                    
                    <AnimatePresence>
                      {showNotes && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="p-4 mt-2 bg-white border border-slate-100 rounded-xl space-y-3">
                            <p className="text-sm text-slate-600 leading-relaxed">
                              {lang === 'ar' ? valuationReport.notesAr : valuationReport.notesEn}
                            </p>
                            <div className="flex items-center gap-2 p-3 bg-amber-50 rounded-lg border border-amber-100/50">
                              <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
                              <p className="text-[11px] text-amber-700 font-medium">
                                {lang === 'ar' 
                                  ? 'هذا التقييم استرشادي ويخضع للتدقيق النهائي من قبل مفتشي الجمارك عند المنفذ.' 
                                  : 'This valuation is advisory and subject to final audit by customs inspectors at the port.'}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="flex flex-col gap-4">
                    <div className="flex gap-4">
                      <button className="flex-1 bg-white border border-slate-200 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
                        <Download className="w-4 h-4" /> {t.saveToVault}
                      </button>
                      <button className="flex-1 bg-white border border-slate-200 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
                        <Globe className="w-4 h-4" /> {t.shareReport}
                      </button>
                    </div>
                    <button 
                      onClick={async () => {
                        const text = lang === 'ar' ? valuationReport.notesAr : valuationReport.notesEn;
                        
                        if (isSpeaking) {
                          stopAudio();
                          return;
                        }

                        const audio = await generateSpeech(text, lang);
                        if (audio) playAudio(audio);
                      }}
                      className={cn(
                        "w-full py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2",
                        isSpeaking ? "bg-rose-500 text-white hover:bg-rose-600" : "bg-slate-900 text-white hover:bg-slate-800"
                      )}
                    >
                      {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                      {isSpeaking ? (lang === 'ar' ? 'إيقاف القراءة' : 'Stop Reading') : t.reReadNotes}
                    </button>
                  </div>
                </div>

                <div className="p-6 bg-slate-50 border-t border-slate-100 text-center">
                  <p className="text-[10px] text-slate-400 leading-relaxed italic">
                    {lang === 'ar' 
                      ? '⚠️ إخلاء المسؤولية: هذا تقرير تدقيق تقديري بناءً على نظام جمارك دبي العلني. التقييم النهائي يخضع لتقدير إدارة التثمين الجمركي.' 
                      : '⚠️ Disclaimer: This is an estimated audit report based on the public Dubai Customs system. Final valuation is subject to the Customs Valuation Department.'}
                  </p>
                </div>
              </Card>
            </motion.div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-12 border-2 border-dashed border-slate-200 rounded-3xl">
              <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                <Car className="w-10 h-10 text-slate-200" />
              </div>
              <h3 className="text-lg font-bold text-slate-400">{lang === 'ar' ? 'أدخل البيانات لعرض التقرير' : 'Enter data to view report'}</h3>
              <p className="text-slate-300 text-sm mt-2 max-w-xs">{lang === 'ar' ? 'سيظهر تقرير التدقيق المفصل هنا بعد الضغط على زر الحساب' : 'Detailed audit report will appear here after calculation'}</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function VaultView({ lang, t, documents, setDocuments }: any) {
  const [extractingId, setExtractingId] = useState<string | null>(null);
  const [extractionResult, setExtractionResult] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | 'invoice' | 'declaration' | 'certificate' | 'other'>('all');

  const onDrop = async (acceptedFiles: File[]) => {
    const newDocs = await Promise.all(acceptedFiles.map(async (file) => {
      return new Promise<Document>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          // Auto-detect category based on name
          let category: any = 'other';
          const name = file.name.toLowerCase();
          if (name.includes('invoice') || name.includes('فاتورة')) category = 'invoice';
          else if (name.includes('declaration') || name.includes('بيان')) category = 'declaration';
          else if (name.includes('certificate') || name.includes('شهادة')) category = 'certificate';

          resolve({
            id: Math.random().toString(36).substr(2, 9),
            name: file.name,
            type: file.type.split('/')[1].toUpperCase(),
            category,
            date: format(new Date(), 'yyyy-MM-dd'),
            size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
            base64: (reader.result as string).split(',')[1],
            mimeType: file.type
          });
        };
        reader.readAsDataURL(file);
      });
    }));
    setDocuments([...newDocs, ...documents]);
  };

  const handleQuickExtract = async (doc: Document) => {
    if (!doc.base64 || !doc.mimeType) return;
    setExtractingId(doc.id);
    setExtractionResult(null);
    try {
      const result = await analyzeCustomsDocument(doc.base64, doc.mimeType);
      setExtractionResult(result);
    } catch (error) {
      console.error(error);
    } finally {
      setExtractingId(null);
    }
  };

  const handleDownload = (doc: Document) => {
    if (!doc.base64) return;
    const link = document.createElement('a');
    link.href = `data:${doc.mimeType};base64,${doc.base64}`;
    link.download = doc.name;
    link.click();
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    multiple: false
  });

  const filteredDocuments = documents.filter((doc: Document) => {
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'all' || doc.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = [
    { id: 'all', ar: 'الكل', en: 'All' },
    { id: 'invoice', ar: 'فواتير', en: 'Invoices' },
    { id: 'declaration', ar: 'بيانات جمركية', en: 'Declarations' },
    { id: 'certificate', ar: 'شهادات', en: 'Certificates' },
    { id: 'other', ar: 'أخرى', en: 'Others' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-8"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-4xl font-display font-bold text-slate-900 dark:text-white">{t.vault}</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            {lang === 'ar' ? 'إدارة وتنظيم مستنداتك الجمركية بأمان' : 'Manage and organize your customs documents securely'}
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text"
              placeholder={lang === 'ar' ? 'بحث في المستندات...' : 'Search documents...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:ring-2 focus:ring-primary outline-none transition-all w-64"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id as any)}
            className={cn(
              "px-4 py-2 rounded-xl text-sm font-bold transition-all whitespace-nowrap",
              activeCategory === cat.id
                ? "bg-primary text-white shadow-lg shadow-primary/20"
                : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:border-primary/50"
            )}
          >
            {lang === 'ar' ? cat.ar : cat.en}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div 
            {...getRootProps()} 
            className={cn(
              "relative group cursor-pointer rounded-[2.5rem] border-2 border-dashed p-10 transition-all duration-500 flex flex-col items-center justify-center text-center overflow-hidden",
              isDragActive 
                ? "border-primary bg-primary/10 scale-[0.99]" 
                : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 hover:border-primary/50 hover:bg-primary/5"
            )}
          >
            <input {...getInputProps()} />
            <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-500 shadow-xl shadow-primary/10">
              <UploadCloud className="w-8 h-8" />
            </div>
            
            <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white mb-1">
              {lang === 'ar' ? 'رفع مستند جديد' : 'Upload New Document'}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
              {lang === 'ar' 
                ? 'اسحب الملف هنا أو انقر للاختيار (PDF, JPG, PNG)' 
                : 'Drag & drop file here or click to select (PDF, JPG, PNG)'}
            </p>
          </div>

          <Card className="overflow-hidden border-slate-200 dark:border-slate-800">
            <div className="overflow-x-auto">
              <table className="w-full text-start">
                <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-start">{t.fileName}</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-start">{lang === 'ar' ? 'التصنيف' : 'Category'}</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-start">{t.date}</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-start">{t.size}</th>
                    <th className="px-6 py-4"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                  {filteredDocuments.length > 0 ? filteredDocuments.map((doc: any) => (
                    <tr key={doc.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                      <td className="px-6 py-4 text-start">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "w-10 h-10 rounded-xl flex items-center justify-center",
                            doc.type === 'PDF' ? "bg-rose-50 text-rose-500" : "bg-blue-50 text-blue-500"
                          )}>
                            <FileText className="w-5 h-5" />
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-slate-900 dark:text-white">{doc.name}</span>
                            <span className="text-[10px] text-slate-400 uppercase font-black tracking-widest">{doc.type}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-start">
                        <span className={cn(
                          "px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider",
                          doc.category === 'invoice' ? "bg-emerald-100 text-emerald-600" :
                          doc.category === 'declaration' ? "bg-blue-100 text-blue-600" :
                          doc.category === 'certificate' ? "bg-amber-100 text-amber-600" :
                          "bg-slate-100 text-slate-600"
                        )}>
                          {lang === 'ar' 
                            ? categories.find(c => c.id === doc.category)?.ar 
                            : categories.find(c => c.id === doc.category)?.en}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400 text-start">{doc.date}</td>
                      <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400 text-start">{doc.size}</td>
                      <td className="px-6 py-4 text-end">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => handleQuickExtract(doc)}
                            disabled={extractingId === doc.id}
                            className="p-2 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-emerald-200 text-emerald-600 transition-all flex items-center gap-1"
                            title={t.extractHsCode}
                          >
                            {extractingId === doc.id ? <Clock className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                          </button>
                          <button 
                            onClick={() => handleDownload(doc)}
                            className="p-2 hover:bg-white dark:hover:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-800"
                          >
                            <Download className="w-4 h-4 text-slate-400" />
                          </button>
                          <button 
                            onClick={() => setDocuments(documents.filter((d: any) => d.id !== doc.id))}
                            className="p-2 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-rose-200 text-rose-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-300">
                            <FileText className="w-6 h-6" />
                          </div>
                          <p className="text-slate-400 font-medium">
                            {lang === 'ar' ? 'لا توجد مستندات تطابق بحثك' : 'No documents match your search'}
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6 bg-primary text-white border-none relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
            <div className="relative z-10">
              <h3 className="text-lg font-display font-bold mb-4">{lang === 'ar' ? 'إحصائيات الخزنة' : 'Vault Statistics'}</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-white/70 text-sm">{lang === 'ar' ? 'إجمالي المستندات' : 'Total Documents'}</span>
                  <span className="text-2xl font-display font-bold">{documents.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white/70 text-sm">{lang === 'ar' ? 'المساحة المستخدمة' : 'Storage Used'}</span>
                  <span className="text-lg font-bold">2.5 MB</span>
                </div>
                <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden mt-4">
                  <div className="bg-white h-full w-[25%]" />
                </div>
                <p className="text-[10px] text-white/50 uppercase font-black tracking-widest">25% of 10MB Free Tier</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 space-y-4">
            <h3 className="text-lg font-display font-bold text-slate-900 dark:text-white">
              {lang === 'ar' ? 'التصنيفات الذكية' : 'Smart Categories'}
            </h3>
            <div className="space-y-3">
              {[
                { label: lang === 'ar' ? 'فواتير' : 'Invoices', count: documents.filter((d: any) => d.category === 'invoice').length, color: 'bg-emerald-500' },
                { label: lang === 'ar' ? 'بيانات جمركية' : 'Declarations', count: documents.filter((d: any) => d.category === 'declaration').length, color: 'bg-blue-500' },
                { label: lang === 'ar' ? 'شهادات' : 'Certificates', count: documents.filter((d: any) => d.category === 'certificate').length, color: 'bg-amber-500' },
                { label: lang === 'ar' ? 'أخرى' : 'Others', count: documents.filter((d: any) => d.category === 'other').length, color: 'bg-slate-500' },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={cn("w-2 h-2 rounded-full", item.color)} />
                    <span className="text-sm text-slate-600 dark:text-slate-400">{item.label}</span>
                  </div>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">{item.count}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6 bg-slate-50 dark:bg-slate-800/50 border-dashed border-2 border-slate-200 dark:border-slate-800">
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-12 h-12 bg-white dark:bg-slate-900 rounded-xl flex items-center justify-center shadow-sm">
                <ShieldCheck className="w-6 h-6 text-primary" />
              </div>
              <h4 className="font-bold text-slate-900 dark:text-white">{lang === 'ar' ? 'تشفير آمن' : 'Secure Encryption'}</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'ar' ? 'جميع مستنداتك مشفرة ومحمية بأعلى معايير الأمان.' : 'All your documents are encrypted and protected with the highest security standards.'}
              </p>
            </div>
          </Card>
        </div>
      </div>

      <AnimatePresence>
        {extractionResult && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          >
            <Card className="w-full max-w-2xl p-8 space-y-6 relative">
              <button 
                onClick={() => setExtractionResult(null)}
                className="absolute top-4 right-4 p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center">
                  <Zap className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
                    {lang === 'ar' ? 'نتائج الاستخراج الذكي' : 'Smart Extraction Results'}
                  </h3>
                  <p className="text-slate-500 dark:text-slate-400">
                    {lang === 'ar' ? 'تم تحليل المستند واستخراج البيانات التالية' : 'Document analyzed and the following data extracted'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{lang === 'ar' ? 'رمز النظام المنسق' : 'HS Code'}</span>
                  <p className="text-lg font-bold text-primary">{extractionResult.hsCode || 'N/A'}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{lang === 'ar' ? 'القيمة الإجمالية' : 'Total Value'}</span>
                  <p className="text-lg font-bold text-slate-900 dark:text-white">{extractionResult.totalValue || 'N/A'} {extractionResult.currency}</p>
                </div>
                <div className="space-y-1 col-span-2">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{lang === 'ar' ? 'الوصف المقترح' : 'Suggested Description'}</span>
                  <p className="text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 p-3 rounded-lg border border-slate-100 dark:border-slate-800">
                    {lang === 'ar' ? extractionResult.correctDescriptionAr : extractionResult.correctDescriptionEn}
                  </p>
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button 
                  onClick={() => setExtractionResult(null)}
                  className="px-6 py-2 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-all"
                >
                  {lang === 'ar' ? 'إغلاق' : 'Close'}
                </button>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
function RemindersView({ lang, t, reminders, setReminders, darkMode }: any) {
  const [newTitle, setNewTitle] = useState('');
  const [caseExplanation, setCaseExplanation] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  const addReminder = () => {
    if (!newTitle) return;
    const newRem = {
      id: Math.random().toString(36).substr(2, 9),
      title: newTitle,
      date: format(new Date(), 'yyyy-MM-dd'),
      priority: 'medium' as const,
      completed: false
    };
    setReminders([newRem, ...reminders]);
    setNewTitle('');
  };

  const toggleComplete = (id: string) => {
    setReminders(reminders.map((r: any) => r.id === id ? { ...r, completed: !r.completed } : r));
  };

  const handleCaseAnalysis = async () => {
    if (!caseExplanation.trim()) return;
    setIsAnalyzing(true);
    setAnalysisResult(null);
    try {
      const result = await analyzeCustomsCaseExplanation(caseExplanation);
      setAnalysisResult(result);
      
      // Auto-read the response
      const textToRead = lang === 'ar' ? result.analysisAr : result.analysisEn;
      const audioBase64 = await generateSpeech(textToRead, lang);
      if (audioBase64) {
        const audio = new Audio(`data:audio/mp3;base64,${audioBase64}`);
        audio.play();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-4xl mx-auto space-y-8"
    >
      <div className="flex items-center justify-between">
        <h2 className={cn("text-3xl font-bold", darkMode ? "text-white" : "text-slate-900")}>{t.reminders}</h2>
        <div className="flex items-center gap-2 bg-emerald-500/10 text-emerald-500 px-4 py-2 rounded-xl border border-emerald-500/20">
          <ShieldAlert className="w-5 h-5" />
          <span className="font-bold text-sm">{t.complianceAlarmActive}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <h3 className={cn("text-xl font-bold flex items-center gap-2", darkMode ? "text-white" : "text-slate-900")}>
            <Bell className="w-5 h-5 text-emerald-500" />
            {t.remindersAndDeadlines}
          </h3>
          <Card className="p-4 flex gap-2">
            <input 
              type="text" 
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={t.addNewReminder}
              className={cn(
                "flex-1 border rounded-xl px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all",
                darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
              )}
            />
            <button 
              onClick={addReminder}
              className="bg-emerald-500 text-white p-3 rounded-xl hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20"
            >
              <Plus className="w-6 h-6" />
            </button>
          </Card>

          <div className="space-y-4">
            {reminders.map((rem: any) => (
              <Card key={rem.id} className={cn("p-4 transition-all", rem.completed && "opacity-50 grayscale")}>
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => toggleComplete(rem.id)}
                    className={cn(
                      "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all",
                      rem.completed ? "bg-emerald-500 border-emerald-500 text-white" : "border-slate-200 hover:border-emerald-500"
                    )}
                  >
                    {rem.completed && <CheckCircle2 className="w-4 h-4" />}
                  </button>
                  <div className="flex-1">
                    <p className={cn("font-semibold", darkMode ? "text-white" : "text-slate-900", rem.completed && "line-through")}>{rem.title}</p>
                    <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                      <Clock className="w-3 h-3" />
                      {rem.date}
                    </p>
                  </div>
                  <div className={cn(
                    "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                    rem.priority === 'high' ? "bg-rose-100 text-rose-600" : rem.priority === 'medium' ? "bg-amber-100 text-amber-600" : "bg-emerald-100 text-emerald-600"
                  )}>
                    {t[rem.priority]}
                  </div>
                  <button 
                    onClick={() => setReminders(reminders.filter((r: any) => r.id !== rem.id))}
                    className="p-2 hover:bg-rose-50 rounded-lg text-slate-300 hover:text-rose-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <h3 className={cn("text-xl font-bold flex items-center gap-2", darkMode ? "text-white" : "text-slate-900")}>
            <Scale className="w-5 h-5 text-emerald-500" />
            {t.customsCaseAnalysis}
          </h3>
          <Card className="p-6 space-y-4">
            <p className="text-sm text-slate-500">
              {lang === 'ar' 
                ? 'قم بشرح تفاصيل القضية أو المخالفة للحصول على تحليل قانوني فوري بناءً على السياسات الجمركية وقانون الجمارك الموحد لدول مجلس التعاون.' 
                : 'Explain the details of the case or violation to get an instant legal analysis based on customs policies and the GCC Unified Customs Law.'}
            </p>
            <textarea 
              value={caseExplanation}
              onChange={(e) => setCaseExplanation(e.target.value)}
              placeholder={t.explainCasePlaceholder}
              rows={4}
              className={cn(
                "w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all resize-none",
                darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900"
              )}
            />
            <button 
              onClick={handleCaseAnalysis}
              disabled={isAnalyzing || !caseExplanation.trim()}
              className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isAnalyzing ? (
                <>
                  <Activity className="w-5 h-5 animate-spin" />
                  {t.analyzingLegally}
                </>
              ) : (
                <>
                  <Zap className="w-5 h-5 text-emerald-400" />
                  {t.startSmartAudit}
                </>
              )}
            </button>
          </Card>

          <AnimatePresence>
            {analysisResult && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <Card className="p-6 border-emerald-500/30 bg-emerald-500/5">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-bold text-emerald-600 flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5" />
                      {t.legalAnalysis}
                    </h4>
                    <button 
                      onClick={async () => {
                        const audio = await generateSpeech(lang === 'ar' ? analysisResult.analysisAr : analysisResult.analysisEn, lang);
                        if (audio) new Audio(`data:audio/mp3;base64,${audio}`).play();
                      }}
                      className="p-2 hover:bg-emerald-500/10 rounded-lg text-emerald-600 transition-colors"
                    >
                      <Volume2 className="w-5 h-5" />
                    </button>
                  </div>
                  <p className={cn("text-sm leading-relaxed text-start", darkMode ? "text-slate-300" : "text-slate-700")}>
                    {lang === 'ar' ? analysisResult.analysisAr : analysisResult.analysisEn}
                  </p>
                  
                  <div className="mt-6 space-y-4">
                    <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                      {t.relevantArticles}
                    </h5>
                    <div className="flex flex-wrap gap-2">
                      {analysisResult.legalArticles.map((art: string, i: number) => (
                        <span key={i} className="bg-slate-100 text-slate-600 px-3 py-1 rounded-lg text-xs font-bold border border-slate-200">
                          {art}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 space-y-4">
                    <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                      {t.legalRecommendations}
                    </h5>
                    <ul className="space-y-2">
                      {(lang === 'ar' ? analysisResult.recommendationsAr : analysisResult.recommendationsEn).map((rec: string, i: number) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                          <ArrowRight className={cn("w-4 h-4 mt-0.5 text-emerald-500 shrink-0", lang === 'ar' ? "" : "rotate-180")} />
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl">
                    <h5 className="text-xs font-bold text-rose-500 uppercase tracking-widest mb-2">
                      {t.potentialPenalties}
                    </h5>
                    <p className="text-sm font-medium text-rose-600">
                      {lang === 'ar' ? analysisResult.penaltiesAr : analysisResult.penaltiesEn}
                    </p>
                  </div>

                  {analysisResult.clemencyLetterAr && (
                    <div className="mt-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                          {t.draftClemencyLetter}
                        </h5>
                        <button 
                          onClick={() => {
                            navigator.clipboard.writeText(lang === 'ar' ? analysisResult.clemencyLetterAr : analysisResult.clemencyLetterEn);
                          }}
                          className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-emerald-500 transition-colors"
                          title={t.copyText}
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl font-serif text-sm text-slate-700 whitespace-pre-wrap italic">
                        {lang === 'ar' ? analysisResult.clemencyLetterAr : analysisResult.clemencyLetterEn}
                      </div>
                    </div>
                  )}

                  {analysisResult.legalResponseAr && (
                    <div className="mt-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                          {t.legalResponseForReduction}
                        </h5>
                        <button 
                          onClick={() => {
                            navigator.clipboard.writeText(lang === 'ar' ? analysisResult.legalResponseAr : analysisResult.legalResponseEn);
                          }}
                          className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-emerald-500 transition-colors"
                          title={t.copyText}
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl text-sm text-blue-900 whitespace-pre-wrap">
                        {lang === 'ar' ? analysisResult.legalResponseAr : analysisResult.legalResponseEn}
                      </div>
                    </div>
                  )}
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}

function CasesView({ lang, t, darkMode }: any) {
  const [step, setStep] = useState<'list' | 'choice' | 'general' | 'upload' | 'explanation' | 'result' | 'camera' | 'carValuation' | 'docAudit' | 'docAuditResult'>('list');
  const [searchTerm, setSearchTerm] = useState('');
  const calculateRiskScore = (typeEn: string, value: number, fraud: boolean, history: number) => {
    let score = 0;
    
    // Type of violation
    if (typeEn.includes('Smuggling')) score += 40;
    else if (typeEn.includes('Valuation')) score += 20;
    else if (typeEn.includes('HS Code')) score += 10;
    else score += 15;

    // Value of goods
    if (value > 1000000) score += 30;
    else if (value > 100000) score += 20;
    else if (value > 10000) score += 10;
    else score += 5;

    // Presence of fraud
    if (fraud) score += 30;

    // User history
    score += Math.min(history * 10, 20);

    return Math.min(score, 100);
  };

  const getRiskColor = (score: number) => {
    if (score < 40) return 'text-emerald-500 bg-emerald-500/10';
    if (score < 70) return 'text-amber-500 bg-amber-500/10';
    return 'text-rose-500 bg-rose-500/10';
  };

  const [cases, setCases] = useState([
    { 
      id: '1', 
      typeAr: 'نزاع تقييم جمركي', 
      typeEn: 'Customs Valuation Dispute', 
      date: '2024-03-01', 
      statusAr: 'قيد المراجعة', 
      statusEn: 'Under Review', 
      severity: 'medium',
      value: 150000,
      fraud: false,
      history: 1
    },
    { 
      id: '2', 
      typeAr: 'خطأ في بند التعرفة', 
      typeEn: 'HS Code Classification Error', 
      date: '2024-02-28', 
      statusAr: 'مكتمل', 
      statusEn: 'Completed', 
      severity: 'low',
      value: 25000,
      fraud: false,
      history: 0
    },
    { 
      id: '3', 
      typeAr: 'تهريب جمركي مفترض', 
      typeEn: 'Alleged Customs Smuggling', 
      date: '2024-02-25', 
      statusAr: 'نشط', 
      statusEn: 'Active', 
      severity: 'high',
      value: 500000,
      fraud: true,
      history: 3
    },
  ]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [caseResult, setCaseResult] = useState<CaseReportResult | null>(null);
  const [docAuditResult, setDocAuditResult] = useState<AuditResult | null>(null);
  const [explanationResult, setExplanationResult] = useState<any>(null);
  const [caseExplanation, setCaseExplanation] = useState('');
  const [deadlineDate, setDeadlineDate] = useState('');
  const [calculatedDeadline, setCalculatedDeadline] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [showClemency, setShowClemency] = useState(false);
  const [carValuationData, setCarValuationData] = useState({
    vehicleDetails: '',
    marketValue: '',
    appraisalDate: format(new Date(), 'yyyy-MM-dd')
  });
  const videoRef = React.useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (step === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [step]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Camera access error:", err);
      setStep('choice');
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const captureImage = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setCapturedImage(dataUrl);
        stopCamera();
      }
    }
  };

  const handleUseImage = async () => {
    if (!capturedImage) return;
    setIsProcessing(true);
    setStep('result');
    setExplanationResult(null);
    setCaseResult(null);

    try {
      const base64 = capturedImage.split(',')[1];
      const result = await analyzeCustomsCaseDocument(base64, 'image/jpeg');
      setCaseResult(result);
    } catch (error) {
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCarValuationAnalysis = async () => {
    if (!carValuationData.vehicleDetails || !carValuationData.marketValue) return;
    setIsProcessing(true);
    setStep('result');
    setExplanationResult(null);
    setCaseResult(null);

    try {
      const prompt = `Car Valuation Case:
      Vehicle Details: ${carValuationData.vehicleDetails}
      Market Value: ${carValuationData.marketValue}
      Appraisal Date: ${carValuationData.appraisalDate}
      
      Analyze this as a customs valuation dispute case. Provide legal analysis, relevant articles, and a clemency letter if applicable.`;
      
      const result = await analyzeCustomsCaseExplanation(prompt);
      setExplanationResult(result);
    } catch (error) {
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const commonCases = [
    { id: 'disclosure', titleAr: 'عدم الإفصاح أو الإفصاح غير الصحيح', titleEn: 'Non-disclosure or Incorrect Disclosure' },
    { id: 'valuation', titleAr: 'التلاعب في الفواتير أو القيمة', titleEn: 'Invoice or Value Manipulation' },
    { id: 'hscode', titleAr: 'الخطأ في بند التعرفة (HS Code)', titleEn: 'HS Code Classification Error' },
    { id: 'prohibited', titleAr: 'إدخال بضائع مقيدة أو ممنوعة', titleEn: 'Restricted or Prohibited Goods' },
    { id: 'exemption', titleAr: 'مخالفة شروط الإعفاءات', titleEn: 'Exemption Condition Violation' },
    { id: 'delay', titleAr: 'التأخير في التخليص', titleEn: 'Clearance Delay' },
  ];

  const advancedCases = [
    { id: 'smuggling', titleAr: 'تهريب جمركي', titleEn: 'Customs Smuggling' },
    { id: 'forgery', titleAr: 'تزوير مستندات', titleEn: 'Document Forgery' },
    { id: 'reexport', titleAr: 'إعادة التصدير المخالف', titleEn: 'Illegal Re-export' },
    { id: 'transit', titleAr: 'إساءة استخدام الترانزيت', titleEn: 'Transit Misuse' },
    { id: 'broker', titleAr: 'مخالفات شركات التخليص أو الشحن', titleEn: 'Broker or Shipping Violations' },
  ];

  const onDrop = async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setIsProcessing(true);
    const currentStep = step;
    setStep(currentStep === 'docAudit' ? 'docAuditResult' : 'result');

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = (reader.result as string).split(',')[1];
        if (currentStep === 'docAudit') {
          const result = await analyzeCustomsDocument(base64, file.type);
          setDocAuditResult(result);
        } else {
          const result = await analyzeCustomsCaseDocument(base64, file.type);
          setCaseResult(result);
        }
        setIsProcessing(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error(error);
      setIsProcessing(false);
    }
  };

  const handleCaseExplanationAnalysis = async () => {
    if (!caseExplanation.trim()) return;
    setIsProcessing(true);
    setStep('result');
    setExplanationResult(null);
    setCaseResult(null);

    try {
      const result = await analyzeCustomsCaseExplanation(caseExplanation);
      setExplanationResult(result);
      
      // Auto-read the response
      const textToRead = lang === 'ar' ? result.analysisAr : result.analysisEn;
      const audioBase64 = await generateSpeech(textToRead, lang);
      if (audioBase64) {
        const audio = new Audio(`data:audio/mp3;base64,${audioBase64}`);
        audio.play();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    accept: { 'image/*': [], 'application/pdf': [] },
    multiple: false
  });

  const calculateDeadline = () => {
    if (!deadlineDate) return;
    const date = new Date(deadlineDate);
    date.setDate(date.getDate() + 15); // Example: 15 days for objection
    setCalculatedDeadline(format(date, 'yyyy-MM-dd'));
  };

  const filteredCases = cases.filter(c => {
    const searchLower = searchTerm.toLowerCase();
    const type = lang === 'ar' ? c.typeAr : c.typeEn;
    const status = lang === 'ar' ? c.statusAr : c.statusEn;
    return type.toLowerCase().includes(searchLower) || status.toLowerCase().includes(searchLower);
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-6xl mx-auto space-y-8"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-display font-bold text-slate-900 dark:text-white mb-2">{t.cases}</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium">{t.casesSubtitle}</p>
        </div>
        {step !== 'list' && (
          <button 
            onClick={() => setStep('list')}
            className="flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 transition-all"
          >
            <ArrowLeft className={cn("w-5 h-5", lang === 'ar' ? "rotate-180" : "")} />
            {t.back}
          </button>
        )}
      </div>

      {step === 'list' && (
        <div className="space-y-8">
          <div className="relative group">
            <Search className="absolute top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400 start-6 transition-colors group-focus-within:text-primary" />
            <input 
              type="text" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={lang === 'ar' ? 'ابحث عن قضية برقمها أو نوعها أو حالتها...' : 'Search for a case by number, type, or status...'}
              className={cn(
                "w-full rounded-[2rem] py-5 ps-16 pe-8 text-lg font-medium focus:ring-4 focus:ring-primary/10 outline-none transition-all",
                darkMode ? "bg-slate-900/50 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-900 shadow-sm"
              )}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <motion.button 
              whileHover={{ y: -8, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setStep('choice')}
              className="group relative h-full min-h-[280px] rounded-[2.5rem] border-2 border-dashed border-primary/30 bg-primary/5 flex flex-col items-center justify-center p-10 transition-all hover:border-primary hover:bg-primary/10"
            >
              <div className="w-20 h-20 bg-primary text-white rounded-3xl flex items-center justify-center mb-6 shadow-xl shadow-primary/20 group-hover:scale-110 transition-transform duration-500">
                <Plus className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-display font-bold text-primary mb-2">
                {lang === 'ar' ? 'قضية جديدة' : 'New Case'}
              </h3>
              <p className="text-primary/60 font-bold text-sm uppercase tracking-widest">
                {lang === 'ar' ? 'ابدأ التحليل الآن' : 'Start Analysis Now'}
              </p>
            </motion.button>

            {filteredCases.map((c, idx) => (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <Card className="p-8 h-full flex flex-col group relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 dark:bg-slate-800/50 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700" />
                  
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-8">
                      <div className={cn(
                        "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest",
                        c.severity === 'high' ? "bg-rose-100 text-rose-600" : "bg-amber-100 text-amber-600"
                      )}>
                        {lang === 'ar' ? (c.severity === 'high' ? 'خطر عالي' : 'تنبيه متوسط') : `${c.severity} severity`}
                      </div>
                      <div className="flex items-center gap-2 text-slate-400 text-xs font-bold">
                        <Calendar className="w-3 h-3" />
                        {c.date}
                      </div>
                    </div>
                    
                    <h3 className="text-2xl font-display font-bold text-slate-900 dark:text-white mb-4 group-hover:text-primary transition-colors leading-tight">
                      {lang === 'ar' ? c.typeAr : c.typeEn}
                    </h3>
                    
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-2.5 h-2.5 rounded-full shadow-sm",
                          c.statusEn === 'Completed' ? "bg-emerald-500" : c.statusEn === 'Rejected' ? "bg-rose-500" : "bg-amber-500"
                        )} />
                        <span className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          {lang === 'ar' ? c.statusAr : c.statusEn}
                        </span>
                      </div>
                      
                      {(() => {
                        const score = calculateRiskScore(c.typeEn, c.value, c.fraud, c.history);
                        return (
                          <div className={cn("px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5", getRiskColor(score))}>
                            <TrendingUp className="w-3.5 h-3.5" />
                            {lang === 'ar' ? 'مؤشر الخطورة:' : 'Risk:'} {score}%
                          </div>
                        );
                      })()}
                    </div>

                    <div className="mt-auto grid grid-cols-2 gap-4">
                      <button className="py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-2xl font-bold text-sm hover:bg-slate-200 dark:hover:bg-slate-700 transition-all flex items-center justify-center gap-2">
                        <Eye className="w-4 h-4" />
                        {lang === 'ar' ? 'التفاصيل' : 'View Details'}
                      </button>
                      <button className="py-4 bg-primary/10 text-primary rounded-2xl font-bold text-sm hover:bg-primary hover:text-white transition-all flex items-center justify-center gap-2">
                        <FileText className="w-4 h-4" />
                        {lang === 'ar' ? 'الخطاب' : 'Generate Letter'}
                      </button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {step === 'choice' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <motion.div whileHover={{ y: -8 }} transition={{ duration: 0.3 }}>
            <Card 
              onClick={() => setStep('docAudit')}
              className="p-10 h-full flex flex-col items-center text-center group relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700" />
              <div className="w-20 h-20 bg-primary/10 text-primary rounded-3xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500">
                <ShieldCheck className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-display font-bold text-slate-900 dark:text-white mb-4">{t.analyzeOfficialDoc}</h3>
              <p className="text-slate-500 dark:text-slate-400 font-medium leading-relaxed mb-8">{t.analyzeOfficialDocDesc}</p>
              <div className="mt-auto flex items-center gap-2 text-primary font-bold">
                <span>{t.startNow}</span>
                <ArrowRight className={cn("w-5 h-5", lang === 'ar' ? "rotate-180" : "")} />
              </div>
            </Card>
          </motion.div>

          <motion.div whileHover={{ y: -8 }} transition={{ duration: 0.3 }}>
            <Card 
              onClick={() => setStep('explanation')}
              className="p-10 h-full flex flex-col items-center text-center group relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700" />
              <div className="w-20 h-20 bg-accent/10 text-accent rounded-3xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500">
                <FileText className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-display font-bold text-slate-900 dark:text-white mb-4">{t.generalExplanation}</h3>
              <p className="text-slate-500 dark:text-slate-400 font-medium leading-relaxed mb-8">{t.generalCaseExplanationDesc}</p>
              <div className="mt-auto flex items-center gap-2 text-accent font-bold">
                <span>{t.startNow}</span>
                <ArrowRight className={cn("w-5 h-5", lang === 'ar' ? "rotate-180" : "")} />
              </div>
            </Card>
          </motion.div>

          <motion.div whileHover={{ y: -8 }} transition={{ duration: 0.3 }}>
            <Card 
              onClick={() => setStep('camera')}
              className="p-10 h-full flex flex-col items-center text-center group relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700" />
              <div className="w-20 h-20 bg-emerald-500/10 text-emerald-500 rounded-3xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500">
                <Camera className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-display font-bold text-slate-900 dark:text-white mb-4">{t.scanWithCamera}</h3>
              <p className="text-slate-500 dark:text-slate-400 font-medium leading-relaxed mb-8">{t.scanWithCameraDesc}</p>
              <div className="mt-auto flex items-center gap-2 text-emerald-500 font-bold">
                <span>{t.startNow}</span>
                <ArrowRight className={cn("w-5 h-5", lang === 'ar' ? "rotate-180" : "")} />
              </div>
            </Card>
          </motion.div>

          <Card className="p-8 hover:border-blue-500 transition-all group cursor-pointer" onClick={() => setStep('general')}>
            <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-500 group-hover:text-white transition-all">
              <Globe className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">{t.generalCaseExplanation}</h3>
            <p className="text-slate-500 text-sm">{t.generalCaseExplanationDesc}</p>
          </Card>

          <Card className="p-8 hover:border-amber-500 transition-all group cursor-pointer" onClick={() => setStep('explanation')}>
            <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-amber-500 group-hover:text-white transition-all">
              <Scale className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">{t.smartConsultation}</h3>
            <p className="text-slate-500 text-sm">{t.smartConsultationDesc}</p>
          </Card>

          <Card className="p-8 hover:border-emerald-500 transition-all group cursor-pointer" onClick={() => setStep('carValuation')}>
            <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-emerald-500 group-hover:text-white transition-all">
              <Car className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">{lang === 'ar' ? 'تقييم السيارة (نزاع)' : 'Car Valuation (Dispute)'}</h3>
            <p className="text-slate-500 text-sm">{lang === 'ar' ? 'تحليل قضايا تقييم السيارات والاعتراض على القيمة الجمركية' : 'Analyze car valuation cases and object to customs value'}</p>
          </Card>

          <Card className="p-8 md:col-span-2">
            <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-500" />
              {t.legalDeadlineCalculator}
            </h3>
            <div className="flex flex-wrap items-end gap-4">
              <div className="flex-1 min-w-[200px]">
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">{t.violationReceiptDate}</label>
                <input 
                  type="date" 
                  value={deadlineDate}
                  onChange={(e) => setDeadlineDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                />
              </div>
              <button 
                onClick={calculateDeadline}
                className="bg-slate-900 text-white px-8 py-3.5 rounded-xl font-bold hover:bg-slate-800 transition-all"
              >
                {t.calculateDeadline}
              </button>
              {calculatedDeadline && (
                <div className="bg-amber-50 border border-amber-100 px-6 py-3 rounded-xl">
                  <p className="text-xs text-amber-600 font-bold uppercase">{t.lastDayToObject}</p>
                  <p className="text-lg font-bold text-amber-900">{calculatedDeadline}</p>
                </div>
              )}
            </div>
          </Card>
        </div>
      )}

      {step === 'general' && (
        <div className="space-y-8">
          <section>
            <h3 className="text-xl font-bold text-rose-600 mb-4 flex items-center gap-2">
              <AlertCircle className="w-6 h-6" />
              {t.commonCases}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {commonCases.map(c => (
                <Card key={c.id} className="p-4 hover:bg-slate-50 cursor-pointer border-rose-100">
                  <p className="font-bold text-slate-800">{lang === 'ar' ? c.titleAr : c.titleEn}</p>
                </Card>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-xl font-bold text-amber-600 mb-4 flex items-center gap-2">
              <AlertCircle className="w-6 h-6" />
              {t.advancedCases}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {advancedCases.map(c => (
                <Card key={c.id} className="p-4 hover:bg-slate-50 cursor-pointer border-amber-100">
                  <p className="font-bold text-slate-800">{lang === 'ar' ? c.titleAr : c.titleEn}</p>
                </Card>
              ))}
            </div>
          </section>
        </div>
      )}

      {(step === 'upload' || step === 'docAudit') && (
        <div className="max-w-2xl mx-auto">
          <div {...getRootProps()} className={cn(
            "border-2 border-dashed rounded-3xl p-12 text-center transition-all cursor-pointer",
            isDragActive ? "border-emerald-500 bg-emerald-50" : "border-slate-200 hover:border-emerald-500 hover:bg-slate-50"
          )}>
            <input {...getInputProps()} />
            <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <UploadCloud className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">{t.dropzone}</h3>
            <p className="text-slate-400">{lang === 'ar' ? 'يدعم الصور وملفات PDF' : 'Supports Images and PDF files'}</p>
          </div>
        </div>
      )}

      {step === 'camera' && (
        <div className="max-w-2xl mx-auto">
          <Card className="overflow-hidden bg-black relative aspect-[3/4] flex items-center justify-center">
            {!capturedImage ? (
              <>
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-8 left-0 right-0 flex justify-center">
                  <button 
                    onClick={captureImage}
                    className="w-16 h-16 bg-white rounded-full border-4 border-slate-300 flex items-center justify-center shadow-xl active:scale-95 transition-all"
                  >
                    <div className="w-12 h-12 bg-slate-100 rounded-full border-2 border-slate-200" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <img src={capturedImage} className="w-full h-full object-cover" />
                <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-4">
                  <button 
                    onClick={() => {
                      setCapturedImage(null);
                      startCamera();
                    }}
                    className="bg-white/20 backdrop-blur-md text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-white/30 transition-all"
                  >
                    <RefreshCw className="w-5 h-5" />
                    {t.retakeImage}
                  </button>
                  <button 
                    onClick={handleUseImage}
                    className="bg-emerald-500 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20"
                  >
                    <Check className="w-5 h-5" />
                    {t.useImage}
                  </button>
                </div>
              </>
            )}
          </Card>
        </div>
      )}

      {step === 'explanation' && (
        <div className="max-w-3xl mx-auto space-y-6">
          <Card className="p-6 space-y-4">
            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Scale className="w-6 h-6 text-amber-500" />
              {lang === 'ar' ? 'الاستشارة الذكية - شرح القضية' : 'Smart Consultation - Case Explanation'}
            </h3>
            <p className="text-sm text-slate-500">
              {lang === 'ar' 
                ? 'قم بكتابة تفاصيل القضية أو المخالفة التي تواجهها. سيقوم الذكاء الاصطناعي بتحليلها بناءً على قانون الجمارك الموحد وتجهيز رد قانوني.' 
                : 'Write the details of the case or violation you are facing. AI will analyze it based on the Unified Customs Law and prepare a legal response.'}
            </p>
            <textarea 
              value={caseExplanation}
              onChange={(e) => setCaseExplanation(e.target.value)}
              placeholder={lang === 'ar' ? 'مثال: تم ضبط بضاعة في ميناء جدة بسبب اختلاف في بند التعرفة...' : 'Example: Goods were seized at Jeddah port due to HS code discrepancy...'}
              className="w-full h-48 bg-slate-50 border border-slate-200 rounded-2xl p-4 focus:ring-2 focus:ring-amber-500/20 outline-none resize-none font-medium"
            />
            <button 
              onClick={handleCaseExplanationAnalysis}
              disabled={!caseExplanation.trim() || isProcessing}
              className="w-full bg-amber-500 text-white py-4 rounded-2xl font-bold hover:bg-amber-600 transition-all shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isProcessing ? <Clock className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5" />}
              {lang === 'ar' ? 'تحليل القضية وتجهيز الرد' : 'Analyze Case & Prepare Response'}
            </button>
          </Card>
        </div>
      )}

      {step === 'carValuation' && (
        <div className="max-w-3xl mx-auto space-y-6">
          <Card className="p-8 space-y-8">
            <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center">
                <Car className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  {lang === 'ar' ? 'قضية تقييم سيارة' : 'Car Valuation Case'}
                </h3>
                <p className="text-sm text-slate-500">
                  {lang === 'ar' ? 'أدخل تفاصيل المركبة لتحليل النزاع القيمي' : 'Enter vehicle details to analyze valuation dispute'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2 space-y-2">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <Activity className="w-3 h-3" />
                  {lang === 'ar' ? 'تفاصيل المركبة (الماركة، الموديل، السنة)' : 'Vehicle Details (Brand, Model, Year)'}
                </label>
                <input 
                  type="text" 
                  value={carValuationData.vehicleDetails}
                  onChange={(e) => setCarValuationData({...carValuationData, vehicleDetails: e.target.value})}
                  placeholder={lang === 'ar' ? 'مثال: تويوتا لاند كروزر 2022' : 'e.g. Toyota Land Cruiser 2022'}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all font-medium"
                />
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <TrendingUp className="w-3 h-3" />
                  {lang === 'ar' ? 'القيمة السوقية المطالب بها' : 'Claimed Market Value'}
                </label>
                <div className="relative">
                  <input 
                    type="text" 
                    value={carValuationData.marketValue}
                    onChange={(e) => setCarValuationData({...carValuationData, marketValue: e.target.value})}
                    placeholder="e.g. 150,000"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-4 pr-12 py-3.5 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all font-bold text-slate-900"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">AED</div>
                </div>
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <Clock className="w-3 h-3" />
                  {lang === 'ar' ? 'تاريخ التقييم' : 'Appraisal Date'}
                </label>
                <input 
                  type="date" 
                  value={carValuationData.appraisalDate}
                  onChange={(e) => setCarValuationData({...carValuationData, appraisalDate: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all font-medium"
                />
              </div>
            </div>

            <div className="pt-4">
              <button 
                onClick={handleCarValuationAnalysis}
                disabled={!carValuationData.vehicleDetails || !carValuationData.marketValue || isProcessing}
                className="w-full bg-emerald-500 text-white py-4 rounded-2xl font-bold hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed group"
              >
                {isProcessing ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5 group-hover:scale-110 transition-transform" />}
                {lang === 'ar' ? 'تحليل قضية التقييم وتجهيز الاعتراض' : 'Analyze Valuation Case & Prepare Objection'}
              </button>
            </div>
          </Card>
        </div>
      )}

      {step === 'docAuditResult' && (
        <div className="space-y-6">
          {isProcessing ? (
            <Card className="p-12 text-center">
              <Clock className="w-12 h-12 text-emerald-500 animate-spin mx-auto mb-4" />
              <h3 className="text-xl font-bold text-slate-900">{t.processing}</h3>
              <p className="text-slate-400 mt-2">{lang === 'ar' ? 'نقوم بتحليل المستند وكشف المخاطر...' : 'Analyzing document and detecting risks...'}</p>
            </Card>
          ) : docAuditResult ? (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <Card className="overflow-hidden border-slate-900/10 shadow-xl">
                <div className="bg-slate-900 p-8 text-white">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h3 className="text-2xl font-bold text-amber-400">{lang === 'ar' ? 'تقرير تدقيق المستند الجمركي' : 'Customs Document Audit Report'}</h3>
                      <p className="text-slate-400 text-sm mt-1 font-mono uppercase tracking-widest">Protocol v2.5 • Risk Detection</p>
                    </div>
                    <div className={cn(
                      "px-6 py-2 rounded-xl text-sm font-bold border-2",
                      docAuditResult.status === 'safe' ? "bg-emerald-500/10 border-emerald-500 text-emerald-400" : 
                      docAuditResult.status === 'warning' ? "bg-amber-500/10 border-amber-500 text-amber-400" : 
                      "bg-rose-500/10 border-rose-500 text-rose-400"
                    )}>
                      {docAuditResult.status === 'safe' ? t.compliantSafe : 
                       docAuditResult.status === 'warning' ? t.warningReview : 
                       t.violationDanger}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="flex items-center gap-6">
                      <div className="relative w-24 h-24 shrink-0">
                        <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                          <circle cx="18" cy="18" r="16" fill="none" className="stroke-slate-800" strokeWidth="3" />
                          <circle cx="18" cy="18" r="16" fill="none" className={cn(
                            "transition-all duration-1000",
                            docAuditResult.riskScore < 20 ? "stroke-emerald-500" : docAuditResult.riskScore < 50 ? "stroke-amber-500" : "stroke-rose-500"
                          )} strokeWidth="3" strokeDasharray={`${docAuditResult.riskScore}, 100`} strokeLinecap="round" />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-xl font-bold">{docAuditResult.riskScore}%</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">{t.riskIndex}</p>
                        <p className="text-sm font-bold">{lang === 'ar' ? 'تحليل مخاطر الامتثال' : 'Compliance Risk Analysis'}</p>
                      </div>
                    </div>

                    <div className="md:col-span-2 bg-white/5 rounded-2xl p-4 border border-white/10">
                      <p className="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                        <Activity className="w-3 h-3" />
                        {t.intelligenceSummary}
                      </p>
                      <p className="text-sm text-slate-300 leading-relaxed italic">
                        "{lang === 'ar' ? docAuditResult.summaryAr : docAuditResult.summaryEn}"
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-8 space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">{t.tariffHeading}</p>
                      <p className="text-lg font-mono font-bold text-slate-900">{docAuditResult.hsCode || '---'}</p>
                      <p className="text-sm text-slate-600 mt-1">{lang === 'ar' ? docAuditResult.correctDescriptionAr : docAuditResult.correctDescriptionEn}</p>
                    </div>
                    <div className="p-4 bg-slate-900 text-white rounded-2xl border border-transparent">
                      <p className="text-[10px] font-bold text-amber-400 uppercase mb-2">{t.totalValue}</p>
                      <p className="text-2xl font-bold">{docAuditResult.totalValue} <span className="text-sm font-normal opacity-60">{docAuditResult.currency}</span></p>
                      <p className="text-xs text-slate-400 mt-1">{lang === 'ar' ? 'القيمة المصرح بها في المستند' : 'Value declared in document'}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{lang === 'ar' ? 'المستورد' : 'Importer'}</p>
                      <p className="font-bold text-slate-900">{docAuditResult.importerName || '---'}</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{lang === 'ar' ? 'المصدر' : 'Exporter'}</p>
                      <p className="font-bold text-slate-900">{docAuditResult.exporterName || '---'}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-bold text-slate-900 flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-rose-500" />
                      {lang === 'ar' ? 'الملاحظات والمخاطر المكتشفة:' : 'Detected Issues & Risks:'}
                    </h4>
                    <div className="grid grid-cols-1 gap-4">
                      {docAuditResult.issues.map((issue, i) => (
                        <div key={i} className={cn(
                          "p-4 rounded-2xl border flex gap-4",
                          issue.severity === 'high' ? "bg-rose-50 border-rose-100" : issue.severity === 'medium' ? "bg-amber-50 border-amber-100" : "bg-blue-50 border-blue-100"
                        )}>
                          <div className={cn(
                            "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                            issue.severity === 'high' ? "bg-rose-100 text-rose-600" : issue.severity === 'medium' ? "bg-amber-100 text-amber-600" : "bg-blue-100 text-blue-600"
                          )}>
                            <AlertTriangle className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold uppercase opacity-60 mb-1">{issue.field}</p>
                            <p className="text-sm font-bold text-slate-900">{lang === 'ar' ? issue.descriptionAr : issue.descriptionEn}</p>
                            {issue.suggestionAr && (
                              <p className="text-xs text-emerald-700 font-bold mt-2">
                                {lang === 'ar' ? `التوصية: ${issue.suggestionAr}` : `Suggestion: ${issue.suggestionEn}`}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-3 text-slate-400">
                    <Lock className="w-4 h-4" />
                    <p className="text-[10px] font-bold uppercase tracking-widest">{t.encryptedSystemAudit}</p>
                  </div>
                  <button className="bg-white border border-slate-200 px-6 py-2 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center gap-2">
                    <Download className="w-4 h-4" />
                    {t.exportReport}
                  </button>
                </div>
              </Card>

              <button 
                onClick={() => setStep('choice')}
                className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all"
              >
                {lang === 'ar' ? 'العودة للقائمة الرئيسية' : 'Back to Main Menu'}
              </button>
            </motion.div>
          ) : null}
        </div>
      )}

      {step === 'result' && (
        <div className="space-y-6">
          {isProcessing ? (
            <Card className="p-12 text-center">
              <Clock className="w-12 h-12 text-emerald-500 animate-spin mx-auto mb-4" />
              <h3 className="text-xl font-bold text-slate-900">{t.processing}</h3>
              <p className="text-slate-400 mt-2">{lang === 'ar' ? 'نقوم بتحليل المستند القانوني وفهم السياق...' : 'Analyzing legal document and understanding context...'}</p>
            </Card>
          ) : showClemency ? (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
              <div className="flex items-center justify-between">
                <button onClick={() => setShowClemency(false)} className="text-slate-400 hover:text-slate-600 font-medium flex items-center gap-2">
                  <ArrowRight className={cn("w-4 h-4", lang === 'ar' ? "" : "rotate-180")} />
                  {t.back}
                </button>
                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      const text = lang === 'ar' 
                        ? (caseResult?.clemencyLetterAr || explanationResult?.clemencyLetterAr) 
                        : (caseResult?.clemencyLetterEn || explanationResult?.clemencyLetterEn);
                      navigator.clipboard.writeText(text);
                    }}
                    className="bg-slate-100 text-slate-600 px-4 py-2 rounded-xl font-bold text-sm hover:bg-slate-200 transition-all flex items-center gap-2"
                  >
                    <Copy className="w-4 h-4" />
                    {lang === 'ar' ? 'نسخ النص' : 'Copy Text'}
                  </button>
                  <button className="bg-slate-900 text-white px-4 py-2 rounded-xl font-bold text-sm hover:bg-slate-800 transition-all flex items-center gap-2">
                    <Download className="w-4 h-4" />
                    {lang === 'ar' ? 'تحميل PDF' : 'Download PDF'}
                  </button>
                </div>
              </div>

              <Card className="p-12 bg-white shadow-2xl border-slate-200 max-w-4xl mx-auto font-serif">
                {/* Formal Letterhead */}
                <div className="flex justify-between items-start border-b-2 border-slate-900 pb-8 mb-12">
                  <div className="space-y-1">
                    <h4 className="text-xl font-bold text-slate-900">{lang === 'ar' ? 'إلى: سعادة مدير عام جمارك دبي' : 'To: H.E. Director General of Dubai Customs'}</h4>
                    <p className="text-sm text-slate-500">{lang === 'ar' ? 'الموضوع: طلب استرحام وإعادة نظر في المخالفة الجمركية' : 'Subject: Clemency Request and Re-evaluation of Customs Violation'}</p>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-sm font-bold text-slate-900">{lang === 'ar' ? 'التاريخ:' : 'Date:'} {new Date().toLocaleDateString(lang === 'ar' ? 'ar-AE' : 'en-US')}</p>
                    <p className="text-sm text-slate-500">{lang === 'ar' ? 'رقم المرجع: VG-' : 'Ref No: VG-'}{Math.floor(100000 + Math.random() * 900000)}</p>
                  </div>
                </div>

                <div className="text-slate-800 leading-relaxed whitespace-pre-wrap text-lg italic">
                  {lang === 'ar' 
                    ? (caseResult?.clemencyLetterAr || explanationResult?.clemencyLetterAr) 
                    : (caseResult?.clemencyLetterEn || explanationResult?.clemencyLetterEn)}
                </div>

                <div className="mt-16 pt-12 border-t border-slate-100 flex justify-between items-end">
                  <div className="space-y-4">
                    <div className="w-32 h-16 border-b border-slate-300 flex items-end justify-center text-slate-300 italic text-xs">
                      {lang === 'ar' ? 'التوقيع' : 'Signature'}
                    </div>
                    <p className="font-bold text-slate-900">{caseResult?.partyName || (lang === 'ar' ? 'مقدم الطلب' : 'Applicant')}</p>
                  </div>
                  <div className="text-right">
                    <div className="w-24 h-24 border-2 border-slate-200 rounded-full flex items-center justify-center text-[10px] text-slate-300 font-bold uppercase tracking-widest text-center p-2">
                      Official Seal Placeholder
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ) : caseResult ? (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <Card className="p-8 border-2 border-emerald-500/20">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-2xl font-bold text-slate-900">📋 {lang === 'ar' ? 'تقرير تحليل محضر الضبط:' : '📋 Seizure Report Analysis:'}</h3>
                  <div className={cn(
                    "px-4 py-1 rounded-full text-sm font-bold",
                    caseResult.suggestedPath === 'settlement' ? "bg-emerald-100 text-emerald-700" : caseResult.suggestedPath === 'objection' ? "bg-blue-100 text-blue-700" : "bg-rose-100 text-rose-700"
                  )}>
                    {caseResult.suggestedPath === 'settlement' ? (lang === 'ar' ? 'مسار التصالح' : 'Settlement Path') : caseResult.suggestedPath === 'objection' ? (lang === 'ar' ? 'مسار الاعتراض' : 'Objection Path') : (lang === 'ar' ? 'استشارة مختص' : 'Consultation Path')}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <div className={cn(
                    "p-6 rounded-2xl border-2 flex flex-col items-center text-center",
                    caseResult.riskLevel === 'high' ? "bg-rose-50 border-rose-200" : caseResult.riskLevel === 'medium' ? "bg-amber-50 border-amber-200" : "bg-emerald-50 border-emerald-200"
                  )}>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">{lang === 'ar' ? 'مؤشر خطر القضية' : 'Case Risk Score'}</p>
                    <div className="relative w-20 h-20 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-200" />
                        <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray={226} strokeDashoffset={226 - (226 * (caseResult.riskScore || 0)) / 100} className={cn(caseResult.riskLevel === 'high' ? "text-rose-500" : caseResult.riskLevel === 'medium' ? "text-amber-500" : "text-emerald-500")} />
                      </svg>
                      <span className="absolute text-xl font-bold text-slate-900">{caseResult.riskScore || 0}%</span>
                    </div>
                    <p className={cn("mt-2 font-bold uppercase text-xs", caseResult.riskLevel === 'high' ? "text-rose-600" : caseResult.riskLevel === 'medium' ? "text-amber-600" : "text-emerald-600")}>
                      {caseResult.riskLevel === 'high' ? (lang === 'ar' ? 'مرتفع الخطورة' : 'High Risk') : caseResult.riskLevel === 'medium' ? (lang === 'ar' ? 'متوسط الخطورة' : 'Medium Risk') : (lang === 'ar' ? 'منخفض الخطورة' : 'Low Risk')}
                    </p>
                  </div>

                  <div className="md:col-span-2 p-6 bg-slate-50 rounded-2xl border border-slate-100">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">{lang === 'ar' ? 'أسباب التقييم' : 'Risk Reasons'}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {(lang === 'ar' ? (caseResult.riskReasonsAr || []) : (caseResult.riskReasonsEn || [])).map((reason, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm text-slate-600">
                          <div className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                          {reason}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
                  <div className="space-y-6">
                    <h4 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <Zap className="w-5 h-5 text-amber-500" />
                      {lang === 'ar' ? 'توقع نتيجة القضية (AI Prediction):' : 'AI Outcome Prediction:'}
                    </h4>
                    <div className="space-y-4">
                      {(caseResult.predictions || []).map((pred, i) => (
                        <div key={i} className="space-y-2">
                          <div className="flex justify-between text-sm font-bold">
                            <span className="text-slate-700">{lang === 'ar' ? pred.outcomeAr : pred.outcomeEn}</span>
                            <span className="text-primary">{pred.probability}%</span>
                          </div>
                          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${pred.probability}%` }}
                              className="h-full bg-primary"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h4 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <Clock className="w-5 h-5 text-blue-500" />
                      {lang === 'ar' ? 'الجدول الزمني المتوقع (Timeline):' : 'Expected Case Timeline:'}
                    </h4>
                    <div className="relative space-y-6 before:absolute before:inset-y-0 before:left-4 before:w-0.5 before:bg-slate-100">
                      {(caseResult.timeline || []).map((event, i) => (
                        <div key={i} className="relative pl-10">
                          <div className="absolute left-0 top-1 w-8 h-8 bg-white border-2 border-primary rounded-full flex items-center justify-center z-10">
                            <span className="text-[10px] font-bold text-primary">{event.day}d</span>
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-900">{lang === 'ar' ? event.labelAr : event.labelEn}</p>
                            <p className="text-xs text-slate-500 mt-1">{lang === 'ar' ? event.descriptionAr : event.descriptionEn}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase mb-2">{lang === 'ar' ? 'ملخص الواقعة:' : 'Event Summary:'}</p>
                      <p className="text-slate-700 leading-relaxed">{lang === 'ar' ? caseResult.summaryAr : caseResult.summaryEn}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-slate-50 rounded-xl">
                        <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{lang === 'ar' ? 'رقم المحضر' : 'Report No'}</p>
                        <p className="font-bold text-slate-900">{caseResult.reportNumber}</p>
                      </div>
                      <div className="p-4 bg-slate-50 rounded-xl">
                        <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{lang === 'ar' ? 'التاريخ' : 'Date'}</p>
                        <p className="font-bold text-slate-900">{caseResult.date}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="p-6 bg-slate-900 text-white rounded-2xl">
                      <p className="text-xs font-bold text-emerald-400 uppercase mb-3">{lang === 'ar' ? '💰 القيمة المقدرة للمخالفة:' : '💰 Estimated Violation Value:'}</p>
                      <p className="text-3xl font-bold">{caseResult.estimatedValue} <span className="text-sm font-normal opacity-60">AED</span></p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase mb-2">{lang === 'ar' ? 'المواد القانونية المستند إليها:' : 'Legal Articles Cited:'}</p>
                      <div className="flex flex-wrap gap-2">
                        {caseResult.legalArticles.map((art, i) => (
                          <span key={i} className="bg-slate-100 text-slate-600 px-3 py-1 rounded-lg text-xs font-bold">مادة {art}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-12 pt-8 border-t border-slate-100">
                  <h4 className="text-lg font-bold text-slate-900 mb-6">{lang === 'ar' ? '⚖️ الإجراءات النظامية المتوقعة:' : '⚖️ Expected Legal Procedures:'}</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {(lang === 'ar' ? caseResult.proceduresAr : caseResult.proceduresEn).map((proc, i) => (
                      <div key={i} className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex gap-3">
                        <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center text-xs font-bold text-slate-400 shrink-0 border border-slate-200">{i + 1}</div>
                        <p className="text-sm text-slate-700">{proc}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {caseResult.clemencyLetterAr && (
                  <div className="mt-8 space-y-4 pt-6 border-t border-slate-100">
                    <div className="flex items-center justify-between">
                      <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <FileText className="w-4 h-4 text-emerald-500" />
                        {lang === 'ar' ? 'مسودة رسالة استرحام (لجمارك دبي):' : 'Draft Clemency Letter (to Dubai Customs):'}
                      </h5>
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(lang === 'ar' ? caseResult.clemencyLetterAr : caseResult.clemencyLetterEn);
                        }}
                        className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-600 text-xs font-bold transition-all"
                      >
                        <Copy className="w-3 h-3" />
                        {lang === 'ar' ? 'نسخ المسودة' : 'Copy Draft'}
                      </button>
                    </div>
                    <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl font-serif text-sm text-slate-700 whitespace-pre-wrap italic leading-relaxed">
                      {lang === 'ar' ? caseResult.clemencyLetterAr : caseResult.clemencyLetterEn}
                    </div>
                  </div>
                )}

                {caseResult.legalResponseAr && (
                  <div className="mt-8 space-y-4 pt-6 border-t border-slate-100">
                    <div className="flex items-center justify-between">
                      <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <Scale className="w-4 h-4 text-blue-500" />
                        {lang === 'ar' ? 'رد قانوني مقترح لتخفيف العقوبة:' : 'Suggested Legal Response for Fine Reduction:'}
                      </h5>
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(lang === 'ar' ? caseResult.legalResponseAr : caseResult.legalResponseEn);
                        }}
                        className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 rounded-lg text-blue-600 text-xs font-bold transition-all"
                      >
                        <Copy className="w-3 h-3" />
                        {lang === 'ar' ? 'نسخ الرد' : 'Copy Response'}
                      </button>
                    </div>
                    <div className="p-6 bg-blue-50/30 border border-blue-100 rounded-2xl text-sm text-blue-900 whitespace-pre-wrap leading-relaxed">
                      {lang === 'ar' ? caseResult.legalResponseAr : caseResult.legalResponseEn}
                    </div>
                  </div>
                )}

                <div className="mt-8 p-4 bg-amber-50 border border-amber-100 rounded-xl flex gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
                  <p className="text-xs text-amber-800">
                    {lang === 'ar' 
                      ? 'تنبيه: نتائج التحليل استرشادية ولا تُغني عن مراجعة مختص قانوني معتمد.' 
                      : 'Note: Analysis results are for guidance only and do not replace consultation with a certified legal professional.'}
                  </p>
                </div>
              </Card>

              <div className="flex flex-col gap-4">
                <div className="flex gap-4">
                  <button 
                    onClick={() => setShowClemency(true)}
                    className="flex-1 bg-amber-500 text-white py-4 rounded-2xl font-bold hover:bg-amber-600 transition-all shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2"
                  >
                    <FileText className="w-5 h-5" />
                    {lang === 'ar' ? 'توليد رسالة استرحام' : 'Generate Clemency Letter'}
                  </button>
                  <button className="flex-1 bg-emerald-500 text-white py-4 rounded-2xl font-bold hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2">
                    <CheckCircle2 className="w-5 h-5" />
                    {lang === 'ar' ? 'بدء مسار التصالح' : 'Start Settlement Path'}
                  </button>
                </div>
                <div className="flex gap-4">
                  <button className="flex-1 bg-white border border-slate-200 py-4 rounded-2xl font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
                    <Download className="w-5 h-5" />
                    {lang === 'ar' ? 'حفظ التقرير' : 'Save Report'}
                  </button>
                  <button 
                    onClick={async () => {
                      const text = lang === 'ar' ? caseResult.summaryAr : caseResult.summaryEn;
                      const audio = await generateSpeech(text, lang);
                      if (audio) new Audio(`data:audio/mp3;base64,${audio}`).play();
                    }}
                    className="flex-1 bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
                  >
                    <Volume2 className="w-5 h-5" />
                    {lang === 'ar' ? 'إعادة قراءة التقرير' : 'Re-read Report'}
                  </button>
                </div>
              </div>
            </motion.div>
          ) : explanationResult ? (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <Card className="p-8 border-2 border-amber-500/20">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-2xl font-bold text-slate-900">⚖️ {lang === 'ar' ? 'تحليل الاستشارة الذكية:' : '⚖️ Smart Consultation Analysis:'}</h3>
                  <div className="bg-amber-100 text-amber-700 px-4 py-1 rounded-full text-sm font-bold">
                    {lang === 'ar' ? 'رد قانوني جاهز' : 'Legal Response Ready'}
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase mb-2">{lang === 'ar' ? 'التحليل القانوني للحالة:' : 'Legal Analysis of the Case:'}</p>
                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                      <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                        {lang === 'ar' ? explanationResult.analysisAr : explanationResult.analysisEn}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase mb-2">{lang === 'ar' ? 'المواد النظامية ذات الصلة (قانون الجمارك الموحد):' : 'Relevant Legal Articles (Unified Customs Law):'}</p>
                    <div className="flex flex-wrap gap-2">
                      {explanationResult.legalArticles.map((art: string, idx: number) => (
                        <span key={idx} className="bg-amber-50 text-amber-700 px-3 py-1 rounded-lg text-sm font-medium border border-amber-100">
                          {art}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                    <div className="space-y-4">
                      <p className="text-xs font-bold text-slate-400 uppercase">{lang === 'ar' ? 'الخطوات القانونية الموصى بها:' : 'Recommended Legal Steps:'}</p>
                      <div className="space-y-2">
                        {(lang === 'ar' ? explanationResult.recommendationsAr : explanationResult.recommendationsEn).map((rec: string, idx: number) => (
                          <div key={idx} className="flex items-start gap-3 p-3 bg-emerald-50 rounded-xl border border-emerald-100 text-sm text-emerald-900">
                            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                            {rec}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-4">
                      <p className="text-xs font-bold text-slate-400 uppercase">{lang === 'ar' ? 'العقوبات أو التبعات المحتملة:' : 'Potential Penalties or Outcomes:'}</p>
                      <div className="p-4 bg-rose-50 rounded-xl border border-rose-100 text-sm text-rose-900">
                        <AlertCircle className="w-5 h-5 mb-2 text-rose-500" />
                        {lang === 'ar' ? explanationResult.penaltiesAr : explanationResult.penaltiesEn}
                      </div>
                    </div>
                  </div>

                  {explanationResult.clemencyLetterAr && (
                    <div className="mt-8 space-y-4 pt-6 border-t border-slate-100">
                      <div className="flex items-center justify-between">
                        <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                          <FileText className="w-4 h-4 text-amber-500" />
                          {lang === 'ar' ? 'مسودة رسالة استرحام (لجمارك دبي):' : 'Draft Clemency Letter (to Dubai Customs):'}
                        </h5>
                        <button 
                          onClick={() => {
                            navigator.clipboard.writeText(lang === 'ar' ? explanationResult.clemencyLetterAr : explanationResult.clemencyLetterEn);
                          }}
                          className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-600 text-xs font-bold transition-all"
                        >
                          <Copy className="w-3 h-3" />
                          {lang === 'ar' ? 'نسخ المسودة' : 'Copy Draft'}
                        </button>
                      </div>
                      <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl font-serif text-sm text-slate-700 whitespace-pre-wrap italic leading-relaxed">
                        {lang === 'ar' ? explanationResult.clemencyLetterAr : explanationResult.clemencyLetterEn}
                      </div>
                    </div>
                  )}

                  {explanationResult.legalResponseAr && (
                    <div className="mt-8 space-y-4 pt-6 border-t border-slate-100">
                      <div className="flex items-center justify-between">
                        <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                          <Scale className="w-4 h-4 text-blue-500" />
                          {lang === 'ar' ? 'رد قانوني مقترح لتخفيف العقوبة:' : 'Suggested Legal Response for Fine Reduction:'}
                        </h5>
                        <button 
                          onClick={() => {
                            navigator.clipboard.writeText(lang === 'ar' ? explanationResult.legalResponseAr : explanationResult.legalResponseEn);
                          }}
                          className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 rounded-lg text-blue-600 text-xs font-bold transition-all"
                        >
                          <Copy className="w-3 h-3" />
                          {lang === 'ar' ? 'نسخ الرد' : 'Copy Response'}
                        </button>
                      </div>
                      <div className="p-6 bg-blue-50/30 border border-blue-100 rounded-2xl text-sm text-blue-900 whitespace-pre-wrap leading-relaxed">
                        {lang === 'ar' ? explanationResult.legalResponseAr : explanationResult.legalResponseEn}
                      </div>
                    </div>
                  )}
                </div>
              </Card>

              <div className="flex flex-col gap-4">
                <div className="flex gap-4">
                  <button 
                    onClick={() => setShowClemency(true)}
                    className="flex-1 bg-amber-500 text-white py-4 rounded-2xl font-bold hover:bg-amber-600 transition-all shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2"
                  >
                    <FileText className="w-5 h-5" />
                    {lang === 'ar' ? 'توليد رسالة استرحام' : 'Generate Clemency Letter'}
                  </button>
                  <button 
                    onClick={() => {
                      const text = lang === 'ar' ? explanationResult.analysisAr : explanationResult.analysisEn;
                      generateSpeech(text, lang).then(base64 => {
                        if (base64) {
                          const audio = new Audio(`data:audio/mp3;base64,${base64}`);
                          audio.play();
                        }
                      });
                    }}
                    className="flex-1 bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
                  >
                    <Volume2 className="w-5 h-5" />
                    {lang === 'ar' ? 'إعادة قراءة الرد' : 'Re-read Response'}
                  </button>
                </div>
              </div>
            </motion.div>
          ) : null}
        </div>
      )}
    </motion.div>
  );
}

function GlossaryView({ lang, t, darkMode }: any) {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [definition, setDefinition] = useState<any>(null);

  const suggestedTerms = lang === 'ar' 
    ? ['بيان جمركي', 'شهادة منشأ', 'قيمة سيف (CIF)', 'قيمة فوب (FOB)', 'بوليصة شحن', 'تعرفة جمركية']
    : ['Customs Declaration', 'Certificate of Origin', 'CIF Value', 'FOB Value', 'Bill of Lading', 'Customs Tariff'];

  const handleSearch = async (termToSearch?: string) => {
    const searchTerm = termToSearch || query;
    if (!searchTerm.trim()) return;
    
    setQuery(searchTerm);
    setIsSearching(true);
    try {
      const data = await getGlossaryDefinition(searchTerm, lang);
      setDefinition(data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-12 pb-20"
    >
      <div className="text-center space-y-6">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-24 h-24 bg-primary/10 text-primary rounded-[2.5rem] flex items-center justify-center mx-auto shadow-2xl shadow-primary/10 border border-primary/20"
        >
          <Book className="w-12 h-12" />
        </motion.div>
        <div className="space-y-2">
          <h2 className="text-5xl font-display font-bold text-slate-900 dark:text-white tracking-tight">{t.glossary}</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium max-w-xl mx-auto text-lg">{t.glossaryDesc}</p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="relative group">
          <Search className="absolute top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400 start-8 transition-colors group-focus-within:text-primary" />
          <input 
            type="text" 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder={t.searchGlossary}
            className={cn(
              "w-full rounded-[2.5rem] py-8 ps-16 pe-40 text-xl font-medium focus:ring-8 focus:ring-primary/5 outline-none transition-all border-2",
              darkMode 
                ? "bg-slate-900 border-slate-800 text-white focus:border-primary" 
                : "bg-white border-slate-100 text-slate-900 shadow-2xl shadow-slate-200/50 focus:border-primary"
            )}
          />
          <button 
            onClick={() => handleSearch()}
            disabled={isSearching}
            className="absolute top-3 end-3 bottom-3 px-10 bg-primary text-white rounded-[2rem] font-bold hover:bg-primary/90 transition-all disabled:bg-slate-300 shadow-lg shadow-primary/20 flex items-center gap-2"
          >
            {isSearching ? <RefreshCw className="w-5 h-5 animate-spin" /> : (lang === 'ar' ? 'بحث' : 'Search')}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs font-black uppercase tracking-widest text-slate-400 me-2">
            {lang === 'ar' ? 'مصطلحات مقترحة:' : 'Suggested:'}
          </span>
          {suggestedTerms.map((term) => (
            <button
              key={term}
              onClick={() => handleSearch(term)}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-bold transition-all border",
                darkMode 
                  ? "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white" 
                  : "bg-white border-slate-200 text-slate-600 hover:border-primary hover:text-primary hover:shadow-md"
              )}
            >
              {term}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {definition && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -40, scale: 0.98 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
          >
            <Card className="overflow-hidden border-none shadow-2xl">
              <div className="bg-primary p-12 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
                <div className="relative z-10 space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 rounded-full text-[10px] font-black uppercase tracking-[0.2em]">
                    <Globe className="w-3 h-3" />
                    {lang === 'ar' ? 'مصطلح معتمد' : 'Verified Term'}
                  </div>
                  <h3 className="text-5xl font-display font-bold tracking-tight">{definition.term}</h3>
                </div>
              </div>
              
              <div className="p-12 space-y-12">
                <div className="space-y-4">
                  <h4 className="text-xs font-black uppercase tracking-[0.2em] text-primary">
                    {lang === 'ar' ? 'التعريف' : 'Definition'}
                  </h4>
                  <p className="text-2xl text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                    {definition.definition}
                  </p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-12 border-t border-slate-100 dark:border-slate-800">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center">
                        <ShieldCheck className="w-6 h-6" />
                      </div>
                      <h4 className="text-sm font-black uppercase tracking-widest text-slate-400">
                        {lang === 'ar' ? 'الأهمية الجمركية' : 'Customs Importance'}
                      </h4>
                    </div>
                    <p className="text-base font-medium text-slate-600 dark:text-slate-400 leading-relaxed">
                      {definition.importance}
                    </p>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center">
                        <FileSearch className="w-6 h-6" />
                      </div>
                      <h4 className="text-sm font-black uppercase tracking-widest text-slate-400">
                        {lang === 'ar' ? 'مثال تطبيقي' : 'Practical Example'}
                      </h4>
                    </div>
                    <div className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border-l-4 border-blue-500">
                      <p className="text-base font-medium text-slate-600 dark:text-slate-400 leading-relaxed italic">
                        "{definition.example}"
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}


function HSCodeExplorerView({ lang, t, darkMode }: any) {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<any[]>([]);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setIsSearching(true);
    try {
      const ai = getAiInstance();
      const prompt = `As a customs expert, suggest 3 possible HS Codes for the following product: "${query}". 
      For each code, provide:
      1. The HS Code (8-10 digits)
      2. A clear description in ${lang === 'ar' ? 'Arabic' : 'English'}
      3. Estimated duty rate (percentage)
      4. Any special restrictions or requirements.
      Return the results as a JSON array of objects with keys: code, description, duty, restrictions.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const data = JSON.parse(response.text || '[]');
      setResults(data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-8"
    >
      <div className="text-center space-y-4">
        <div className="w-20 h-20 bg-primary/10 text-primary rounded-[2rem] flex items-center justify-center mx-auto shadow-xl shadow-primary/5">
          <BookOpen className="w-10 h-10" />
        </div>
        <h2 className="text-4xl font-display font-bold text-slate-900 dark:text-white">{t.hscodeExplorer}</h2>
        <p className="text-slate-500 dark:text-slate-400 font-medium max-w-xl mx-auto">{t.hscodeExplorerDesc}</p>
      </div>

      <div className="relative group">
        <Search className="absolute top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400 start-6 transition-colors group-focus-within:text-primary" />
        <input 
          type="text" 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          placeholder={t.searchHS}
          className={cn(
            "w-full rounded-[2rem] py-6 ps-16 pe-32 text-xl font-medium focus:ring-4 focus:ring-primary/10 outline-none transition-all",
            darkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-900 shadow-xl"
          )}
        />
        <button 
          onClick={handleSearch}
          disabled={isSearching}
          className="absolute top-2 end-2 bottom-2 px-8 bg-primary text-white rounded-[1.5rem] font-bold hover:bg-primary/90 transition-all disabled:bg-slate-300"
        >
          {isSearching ? <RefreshCw className="w-5 h-5 animate-spin" /> : (lang === 'ar' ? 'بحث' : 'Search')}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <AnimatePresence mode="popLayout">
          {results.map((res, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="p-8 group hover:border-primary/50 transition-all">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl font-display font-black text-primary tracking-tighter">{res.code}</span>
                      <div className="px-3 py-1 bg-emerald-100 text-emerald-600 rounded-lg text-[10px] font-black uppercase tracking-widest">
                        {t.dutyRate}: {res.duty}
                      </div>
                    </div>
                    <p className="text-lg font-bold text-slate-900 dark:text-white leading-tight">{res.description}</p>
                  </div>
                  <div className="md:text-end">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">{lang === 'ar' ? 'القيود والمتطلبات' : 'Restrictions & Requirements'}</p>
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-300 max-w-xs">{res.restrictions}</p>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function ScannerView({ lang, t }: any) {
  const [files, setFiles] = useState<{ file: File; base64: string }[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [scannerResult, setScannerResult] = useState<ScannerResult | null>(null);
  const [activeTab, setActiveTab] = useState<'summary' | 'path' | 'compliance'>('summary');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const currentAudioRef = React.useRef<HTMLAudioElement | null>(null);

  const stopAudio = () => {
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current = null;
      setIsSpeaking(false);
    }
  };

  const playAudio = (base64: string) => {
    stopAudio();
    const audio = new Audio(`data:audio/mp3;base64,${base64}`);
    currentAudioRef.current = audio;
    setIsSpeaking(true);
    audio.play();
    audio.onended = () => {
      setIsSpeaking(false);
      currentAudioRef.current = null;
    };
  };

  const onDrop = async (acceptedFiles: File[]) => {
    const newFiles = await Promise.all(acceptedFiles.map(async (file) => {
      return new Promise<{ file: File; base64: string }>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          resolve({ file, base64: (reader.result as string).split(',')[1] });
        };
        reader.readAsDataURL(file);
      });
    }));
    setFiles(prev => [...prev, ...newFiles]);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    accept: { 'image/*': [], 'application/pdf': [] }
  });

  const handleScan = async () => {
    if (files.length === 0) return;
    setIsProcessing(true);
    try {
      const result = await scanCustomsDeclarationDocuments(files.map(f => ({ base64: f.base64, mimeType: f.file.type })));
      setScannerResult(result);
      setActiveTab('summary');
      
      // Auto-read summary
      const textToRead = lang === 'ar' ? result.summaryAr : result.summaryEn;
      const audio = await generateSpeech(textToRead, lang);
      if (audio) playAudio(audio);
    } catch (error) {
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleExportPDF = async () => {
    const element = document.getElementById('audit-report');
    if (!element) return;
    
    const canvas = await html2canvas(element);
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`Customs_Audit_${new Date().getTime()}.pdf`);
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-6xl mx-auto space-y-8"
    >
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-900 text-amber-400 rounded-xl flex items-center justify-center shadow-lg">
              <Fingerprint className="w-6 h-6" />
            </div>
            {t.scanner}
          </h2>
          <p className="text-slate-500 mt-1">{lang === 'ar' ? 'بروتوكول التدقيق الاستخباري الشامل (Full Intelligence Audit Protocol)' : 'Full Intelligence Audit Protocol - Forensic Customs Analysis'}</p>
          <div className="mt-2 flex items-center gap-2 text-[10px] font-bold text-primary bg-primary/5 px-3 py-1 rounded-lg border border-primary/10 w-fit">
            <AlertCircle className="w-3 h-3" />
            {t.dubaiCustomsNotice}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 bg-slate-900 text-amber-400 px-4 py-2 rounded-xl border border-amber-400/20 shadow-lg">
            <Activity className="w-4 h-4 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider">{t.crossAuditEngineActive}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-6">
          {scannerResult && (
            <Card className="p-6 bg-slate-900 text-white border-none shadow-xl relative overflow-hidden">
              <div className="relative z-10">
                <h4 className="text-amber-400 font-bold text-sm uppercase tracking-widest mb-6 flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  {lang === 'ar' ? 'محاكي الفحص الجمركي' : 'Customs Inspection Simulator'}
                </h4>
                
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <p className="text-3xl font-bold text-white">{scannerResult.rejectionProbability}%</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{lang === 'ar' ? 'احتمال رفض البيان' : 'Rejection Probability'}</p>
                  </div>
                  <div className={cn(
                    "w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg",
                    scannerResult.rejectionProbability > 50 ? "bg-rose-500/20 text-rose-500" : scannerResult.rejectionProbability > 20 ? "bg-amber-500/20 text-amber-500" : "bg-emerald-500/20 text-emerald-500"
                  )}>
                    <ShieldAlert className="w-8 h-8" />
                  </div>
                </div>

                <div className="space-y-4">
                  <p className="text-xs font-bold text-slate-300 uppercase tracking-widest">{lang === 'ar' ? 'مخاطر قد يرصدها المفتش:' : 'Potential Inspector Flags:'}</p>
                  <div className="space-y-2">
                    {(lang === 'ar' ? scannerResult.potentialRisksAr : scannerResult.potentialRisksEn).map((risk, i) => (
                      <div key={i} className="flex items-start gap-3 p-3 bg-white/5 rounded-xl border border-white/10 text-xs text-slate-300">
                        <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                        {risk}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-primary/10 rounded-full blur-3xl" />
            </Card>
          )}

          <Card className="p-6 border-slate-900/10 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <UploadCloud className="w-5 h-5 text-emerald-500" />
                {t.uploadShipmentDocs}
              </h3>
              {files.length > 0 && (
                <button 
                  onClick={() => setFiles([])}
                  className="text-xs font-bold text-rose-500 hover:text-rose-600 flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  {lang === 'ar' ? 'مسح الكل' : 'Clear All'}
                </button>
              )}
            </div>
            
            <div {...getRootProps()} className={cn(
              "border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer mb-6",
              isDragActive ? "border-emerald-500 bg-emerald-50" : "border-slate-200 hover:border-emerald-500 hover:bg-slate-50"
            )}>
              <input {...getInputProps()} />
              <Plus className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs text-slate-400">{t.dropzone}</p>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto mb-6">
              {files.map((f, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="text-xs font-medium text-slate-700 truncate">{f.file.name}</span>
                  </div>
                  <button onClick={() => removeFile(i)} className="p-1 hover:bg-rose-50 text-slate-400 hover:text-rose-500 rounded-lg transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <button 
              onClick={handleScan}
              disabled={isProcessing || files.length === 0}
              className="w-full bg-slate-900 text-amber-400 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 disabled:bg-slate-300 disabled:text-slate-500"
            >
              {isProcessing ? <Clock className="w-5 h-5 animate-spin" /> : <ShieldCheck className="w-5 h-5" />}
              {isProcessing ? t.processing : t.runAuditProtocol}
            </button>
          </Card>

          <Card className="p-6 bg-slate-900 text-white border-amber-400/20 border">
            <h4 className="font-bold mb-4 flex items-center gap-2 text-amber-400">
              <Scale className="w-5 h-5" />
              {t.forensicAuditScope}
            </h4>
            <ul className="space-y-3 text-xs opacity-80">
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> {lang === 'ar' ? 'كشف التلاعب بالقيمة (Under-invoicing)' : 'Value Manipulation Detection'}</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> {lang === 'ar' ? 'مطابقة جهة القيد والفسح' : 'Restriction Authority Matching'}</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> {lang === 'ar' ? 'تحليل مسار الشحنة والمنفذ' : 'Shipment Path & Port Analysis'}</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> {lang === 'ar' ? 'تصنيف المخالفات الجمركية' : 'Customs Violation Classification'}</li>
            </ul>
          </Card>
        </div>

        <div className="lg:col-span-8">
          {isProcessing ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-12 border-2 border-dashed border-slate-200 rounded-3xl bg-white">
            <div className="relative mb-8">
              <div className="w-24 h-24 border-4 border-slate-100 rounded-full" />
              <div className="absolute inset-0 border-4 border-amber-400 rounded-full border-t-transparent animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Search className="w-8 h-8 text-slate-900 animate-pulse" />
              </div>
            </div>
            <h3 className="text-xl font-bold text-slate-900">{t.runningCrossAuditEngine}</h3>
            <p className="text-slate-400 max-w-xs mt-2">{t.scanningDocsDescription}</p>
          </div>
          ) : scannerResult ? (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              {/* Tabs */}
              <div className="flex p-1 bg-slate-100 rounded-2xl gap-1">
                <button 
                  onClick={() => setActiveTab('summary')}
                  className={cn(
                    "flex-1 py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2",
                    activeTab === 'summary' ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                  )}
                >
                  <FileSearch className="w-4 h-4" />
                  {t.auditSummary}
                </button>
                <button 
                  onClick={() => setActiveTab('path')}
                  className={cn(
                    "flex-1 py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2",
                    activeTab === 'path' ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                  )}
                >
                  <MapPin className="w-4 h-4" />
                  {t.shipmentPath}
                </button>
                <button 
                  onClick={() => setActiveTab('compliance')}
                  className={cn(
                    "flex-1 py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2",
                    activeTab === 'compliance' ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                  )}
                >
                  <ShieldCheck className="w-4 h-4" />
                  {t.complianceAndRestrictions}
                </button>
              </div>

              <Card id="audit-report" className="overflow-hidden border-slate-900/10 shadow-xl">
                {/* Header Section */}
                <div className="bg-slate-900 p-8 text-white">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h3 className="text-2xl font-bold text-amber-400">{t.intelligenceAuditReport}</h3>
                      <p className="text-slate-400 text-sm mt-1 font-mono uppercase tracking-widest">Protocol v2.5 • Forensic Analysis</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={handleExportPDF}
                        className="bg-white/10 text-white border border-white/20 px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-2 hover:bg-white/20 transition-all"
                      >
                        <Download className="w-3 h-3" />
                        {t.exportPDF}
                      </button>
                      {isSpeaking && (
                        <button 
                          onClick={stopAudio}
                          className="bg-rose-500/20 text-rose-400 border border-rose-500/30 px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-2 hover:bg-rose-500/30 transition-all"
                        >
                          <VolumeX className="w-3 h-3" />
                          {lang === 'ar' ? 'إيقاف' : 'Stop'}
                        </button>
                      )}
                      <div className={cn(
                        "px-6 py-2 rounded-xl text-sm font-bold border-2",
                        scannerResult.status === 'safe' ? "bg-emerald-500/10 border-emerald-500 text-emerald-400" : 
                        scannerResult.status === 'warning' ? "bg-amber-500/10 border-amber-500 text-amber-400" : 
                        "bg-rose-500/10 border-rose-500 text-rose-400"
                      )}>
                        {scannerResult.status === 'safe' ? t.compliantSafe : 
                         scannerResult.status === 'warning' ? t.warningReview : 
                         t.violationDanger}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="flex items-center gap-6">
                      <div className="relative w-24 h-24 shrink-0">
                        <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                          <circle cx="18" cy="18" r="16" fill="none" className="stroke-slate-800" strokeWidth="3" />
                          <circle cx="18" cy="18" r="16" fill="none" className={cn(
                            "transition-all duration-1000",
                            scannerResult.riskScore < 20 ? "stroke-emerald-500" : scannerResult.riskScore < 50 ? "stroke-amber-500" : "stroke-rose-500"
                          )} strokeWidth="3" strokeDasharray={`${scannerResult.riskScore}, 100`} strokeLinecap="round" />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-xl font-bold">{scannerResult.riskScore}%</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">{t.riskIndex}</p>
                        <p className="text-sm font-bold">{lang === 'ar' ? 'تحليل جنائي متكامل' : 'Integrated Forensic Analysis'}</p>
                      </div>
                    </div>

                    <div className="md:col-span-2 bg-white/5 rounded-2xl p-4 border border-white/10">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                          <Activity className="w-3 h-3" />
                          {t.intelligenceSummary}
                        </p>
                        <button 
                          onClick={async () => {
                            if (isSpeaking) {
                              stopAudio();
                              return;
                            }
                            const text = lang === 'ar' ? scannerResult.summaryAr : scannerResult.summaryEn;
                            const audio = await generateSpeech(text, lang);
                            if (audio) playAudio(audio);
                          }}
                          className="text-[10px] font-bold text-slate-400 hover:text-amber-400 flex items-center gap-1 transition-colors"
                        >
                          {isSpeaking ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                          {isSpeaking ? (lang === 'ar' ? 'إيقاف' : 'Stop') : (lang === 'ar' ? 'إعادة القراءة' : 'Re-read')}
                        </button>
                      </div>
                      <p className="text-sm text-slate-300 leading-relaxed italic">
                        "{lang === 'ar' ? scannerResult.summaryAr : scannerResult.summaryEn}"
                      </p>
                    </div>
                  </div>
                </div>

                {/* Tab Content */}
                <div className="p-8">
                  {activeTab === 'summary' && (
                    <div className="space-y-8">
                      {scannerResult.extractedData?.map((doc, i) => (
                        <div key={i} className="space-y-6">
                          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                            <h4 className="font-bold text-slate-900 flex items-center gap-2">
                              <FileText className="w-5 h-5 text-slate-400" />
                              {lang === 'ar' ? doc.documentTypeAr : doc.documentTypeEn}
                              <span className="text-slate-400 font-mono text-xs ms-2">#{doc.documentNumber}</span>
                            </h4>
                            <div className="text-end">
                              <p className="text-[10px] font-bold text-slate-400 uppercase">{t.docDate}</p>
                              <p className="text-sm font-bold text-slate-700">{doc.date}</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                            <div className={cn(
                              "md:col-span-1 p-4 rounded-2xl border relative transition-all",
                              scannerResult.errors?.find((e: any) => e.field === 'hsCode') 
                                ? "bg-rose-50 border-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.1)]" 
                                : "bg-slate-50 border-slate-100"
                            )}>
                              {scannerResult.errors?.find((e: any) => e.field === 'hsCode') && (
                                <AlertCircle className="w-4 h-4 text-rose-500 absolute top-2 right-2" />
                              )}
                              <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">{t.tariffHeading}</p>
                              <p className={cn(
                                "text-lg font-mono font-bold",
                                scannerResult.errors?.find((e: any) => e.field === 'hsCode') ? "text-rose-700" : "text-slate-900"
                              )}>{doc.hsCode || '---'}</p>
                              <p className={cn(
                                "text-[10px] font-bold mt-1",
                                scannerResult.errors?.find((e: any) => e.field === 'hsCode') ? "text-rose-500" : "text-emerald-600"
                              )}>
                                {scannerResult.errors?.find((e: any) => e.field === 'hsCode') 
                                  ? t.classificationError
                                  : t.classificationVerified}
                              </p>
                            </div>
                            <div className="md:col-span-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                              <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">{t.approvedTechnicalDescription}</p>
                              <p className="text-sm font-medium text-slate-700 leading-relaxed">{lang === 'ar' ? doc.correctDescriptionAr : doc.correctDescriptionEn}</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className={cn(
                              "p-4 rounded-2xl relative transition-all border",
                              scannerResult.errors?.find((e: any) => e.field === 'totalValue') 
                                ? "bg-rose-50 border-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.1)]" 
                                : "bg-slate-900 border-transparent text-white"
                            )}>
                              {scannerResult.errors?.find((e: any) => e.field === 'totalValue') && (
                                <AlertCircle className="w-4 h-4 text-rose-500 absolute top-2 right-2" />
                              )}
                              <p className={cn(
                                "text-[10px] font-bold uppercase mb-1",
                                scannerResult.errors?.find((e: any) => e.field === 'totalValue') ? "text-rose-600" : "text-amber-400"
                              )}>{t.totalValue}</p>
                              <p className={cn(
                                "text-lg font-bold",
                                scannerResult.errors?.find((e: any) => e.field === 'totalValue') ? "text-rose-700" : "text-white"
                              )}>{doc.totalValue} <span className="text-xs font-normal opacity-60">{doc.currency}</span></p>
                            </div>
                            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{t.customsDuties}</p>
                              <p className="text-lg font-bold text-slate-900">{doc.customsDuties || '---'}</p>
                            </div>
                            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{t.serviceFees}</p>
                              <p className="text-lg font-bold text-slate-900">{doc.serviceFees || '---'}</p>
                            </div>
                            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{t.customsBroker}</p>
                              <p className="text-sm font-bold text-slate-700 truncate">{doc.customsBrokerName || '---'}</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                              <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">{t.importerDestination}</p>
                              <p className="text-sm font-bold text-slate-900">{doc.importerName}</p>
                            </div>
                            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                              <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">{t.exporterOrigin}</p>
                              <p className="text-sm font-bold text-slate-900">{doc.exporterName}</p>
                            </div>
                          </div>

                          {doc.violationClassificationAr && (
                            <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-4">
                              <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-xl flex items-center justify-center shrink-0">
                                <AlertCircle className="w-6 h-6" />
                              </div>
                              <div>
                                <p className="text-[10px] font-bold text-rose-400 uppercase tracking-widest mb-1">{t.detectedViolationClassification}</p>
                                <p className="text-sm font-bold text-rose-900">{lang === 'ar' ? doc.violationClassificationAr : doc.violationClassificationEn}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {activeTab === 'path' && scannerResult.extractedData?.[0] && (
                    <div className="space-y-8">
                      <div className="relative py-12">
                        <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-100 -translate-y-1/2" />
                        <div className="relative flex justify-between items-center">
                            <div className="flex flex-col items-center">
                              <div className="w-12 h-12 bg-slate-900 text-amber-400 rounded-full flex items-center justify-center z-10 shadow-lg border-4 border-white">
                                <Globe className="w-6 h-6" />
                              </div>
                              <p className="mt-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.originPort}</p>
                              <p className="text-sm font-bold text-slate-900">{lang === 'ar' ? scannerResult.extractedData[0].originPortAr : scannerResult.extractedData[0].originPortEn}</p>
                            </div>
                            <div className="flex flex-col items-center">
                              <div className="w-12 h-12 bg-slate-900 text-amber-400 rounded-full flex items-center justify-center z-10 shadow-lg border-4 border-white">
                                <Building className="w-6 h-6" />
                              </div>
                              <p className="mt-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.customsPort}</p>
                              <p className="text-sm font-bold text-slate-900">{lang === 'ar' ? scannerResult.extractedData[0].exitCustomsAr : scannerResult.extractedData[0].exitCustomsEn}</p>
                            </div>
                            <div className="flex flex-col items-center">
                              <div className="w-12 h-12 bg-slate-900 text-amber-400 rounded-full flex items-center justify-center z-10 shadow-lg border-4 border-white">
                                <MapPin className="w-6 h-6" />
                              </div>
                              <p className="mt-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.finalDestination}</p>
                              <p className="text-sm font-bold text-slate-900">{lang === 'ar' ? scannerResult.extractedData[0].destinationAr : scannerResult.extractedData[0].destinationEn}</p>
                            </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                          <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">{t.declarationType}</p>
                          <p className="font-bold text-slate-900">{lang === 'ar' ? scannerResult.extractedData[0].declarationTypeAr : scannerResult.extractedData[0].declarationTypeEn}</p>
                        </div>
                        <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                          <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">{t.portType}</p>
                          <p className="font-bold text-slate-900">{lang === 'ar' ? scannerResult.extractedData[0].portTypeAr : scannerResult.extractedData[0].portTypeEn}</p>
                        </div>
                        <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                          <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">{t.exitCustoms}</p>
                          <p className="font-bold text-slate-900">{lang === 'ar' ? scannerResult.extractedData[0].exitCustomsAr : scannerResult.extractedData[0].exitCustomsEn}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'compliance' && scannerResult.extractedData?.[0] && (
                    <div className="space-y-8">
                      <div className="p-8 bg-slate-900 text-white rounded-3xl border border-amber-400/20">
                        <h4 className="text-lg font-bold text-amber-400 mb-6 flex items-center gap-2">
                          <ShieldCheck className="w-6 h-6" />
                          {t.regulatoryComplianceRecord}
                        </h4>
                        
                        <div className="space-y-6">
                          <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                            <div>
                              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">{t.requiredRestrictionAuthority}</p>
                              <p className="text-lg font-bold">{lang === 'ar' ? scannerResult.extractedData[0].restrictionAuthorityAr : scannerResult.extractedData[0].restrictionAuthorityEn || (lang === 'ar' ? 'لا يوجد قيود' : 'No Restrictions')}</p>
                            </div>
                            <div className={cn(
                              "px-4 py-1 rounded-full text-xs font-bold",
                              scannerResult.extractedData[0].complianceStatusAr ? "bg-emerald-500/20 text-emerald-400" : "bg-slate-500/20 text-slate-400"
                            )}>
                              {lang === 'ar' ? (scannerResult.extractedData[0].complianceStatusAr || 'غير محدد') : (scannerResult.extractedData[0].complianceStatusEn || 'Not Specified')}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="p-6 bg-white/5 rounded-2xl border border-white/10">
                              <p className="text-xs font-bold text-amber-400 uppercase tracking-widest mb-3">{t.restrictionEvasionAnalysis}</p>
                              <p className="text-sm text-slate-300 leading-relaxed">
                                {lang === 'ar' 
                                  ? 'يتم مطابقة وصف البضاعة مع قوائم السلع المقيدة. تم فحص التصاريح المطلوبة ورصد أي محاولات لتغيير الوصف للتهرب من القيد.' 
                                  : 'Goods description matched against restricted items lists. Permits verified and description manipulation attempts detected.'}
                              </p>
                            </div>
                            <div className="p-6 bg-white/5 rounded-2xl border border-white/10">
                              <p className="text-xs font-bold text-amber-400 uppercase tracking-widest mb-3">{t.financialManipulationAnalysis}</p>
                              <p className="text-sm text-slate-300 leading-relaxed">
                                {lang === 'ar' 
                                  ? 'مقارنة القيمة المذكورة مع متوسط الأسعار العالمية لبند التعرفة المختار لرصد أي خفض متعمد للقيمة (Under-invoicing).' 
                                  : 'Invoice value compared with global average prices for the selected HS code to detect under-invoicing.'}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h4 className="font-bold text-slate-900 flex items-center gap-2">
                          <AlertCircle className="w-5 h-5 text-rose-500" />
                          {t.forensicErrorsAndNotes}
                        </h4>
                        <div className="grid grid-cols-1 gap-4">
                          {scannerResult.errors.map((err, i) => (
                            <div key={i} className={cn(
                              "p-6 rounded-2xl border flex gap-6 shadow-sm",
                              err.type === 'sensitive' ? "bg-rose-50 border-rose-100" : "bg-amber-50 border-amber-100"
                            )}>
                              <div className={cn(
                                "w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-sm",
                                err.type === 'sensitive' ? "bg-rose-100 text-rose-600" : "bg-amber-100 text-amber-600"
                              )}>
                                <Scale className="w-6 h-6" />
                              </div>
                              <div className="flex-1">
                                <p className="text-[10px] font-bold uppercase tracking-widest opacity-60 mb-1">{err.field}</p>
                                <p className="text-lg font-bold text-slate-900 mb-2">{lang === 'ar' ? err.descriptionAr : err.descriptionEn}</p>
                                {err.suggestionAr && (
                                  <div className="bg-white/60 p-3 rounded-xl border border-white/40 flex items-center gap-3">
                                    <Zap className="w-4 h-4 text-emerald-600" />
                                    <p className="text-sm text-emerald-700 font-bold">{lang === 'ar' ? `التوصية التصحيحية: ${err.suggestionAr}` : `Corrective Action: ${err.suggestionEn}`}</p>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer */}
                  <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-3 text-slate-400">
                      <Lock className="w-4 h-4" />
                      <p className="text-[10px] font-bold uppercase tracking-widest">
                        {t.encryptedSystemAudit}
                      </p>
                    </div>
                    <div className="flex gap-3">
                      <button className="bg-white border border-slate-200 px-6 py-2 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center gap-2">
                        <Download className="w-4 h-4" />
                        {t.exportReport}
                      </button>
                      <button className="bg-slate-900 text-amber-400 px-6 py-2 rounded-xl font-bold hover:bg-slate-800 transition-all flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4" />
                        {t.certifyResult}
                      </button>
                    </div>
                  </div>
              </Card>
            </motion.div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-12 border-2 border-dashed border-slate-200 rounded-3xl bg-white">
              <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-8 shadow-inner">
                <FileSearch className="w-12 h-12 text-slate-200" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">{t.waitingForProtocol}</h3>
              <p className="text-slate-400 max-w-xs">
                {t.waitingForProtocolDesc}
              </p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
