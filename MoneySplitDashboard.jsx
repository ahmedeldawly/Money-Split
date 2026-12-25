import React, { useEffect, useMemo, useRef, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { BiometricAuth } from "@aparajita/capacitor-biometric-auth";
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
} from "recharts";
import {
  Fuel, Wrench, Home, PiggyBank, Plus, Search,
  LayoutDashboard, CalendarDays, Wallet, FileBarChart, Settings, LogOut,
  ArrowUpRight, ArrowDownRight, Save, X, Check, Trash2,
  GraduationCap, Share2, Mail, ShieldCheck, Globe,
  CreditCard, ArrowRightLeft, Printer, ChevronDown, Calculator,
  MessageCircle, Landmark, BadgeDollarSign, Fingerprint, RefreshCw,
} from "lucide-react";
import {
  auth,
  completeGoogleRedirect,
  getGoogleAccessToken,
  isFirebaseConfigured,
  onAuthStateChanged,
  saveUserData,
  subscribeToUserData,
  signInWithEmail,
  signInWithGoogle,
  signUserOut,
  signUpWithEmail,
  subscribeToAppConfig,
} from "./src/firebase.js";

const defaultCategories = [
  { id: "fuel", name: "بنزين", percentage: 25, color: "#F59E0B", icon: Fuel },
  { id: "maintenance", name: "صيانة", percentage: 15, color: "#F472B6", icon: Wrench },
  { id: "rent", name: "إيجار", percentage: 30, color: "#A78BFA", icon: Home },
  { id: "savings", name: "احتياطي", percentage: 15, color: "#34D399", icon: PiggyBank },
  { id: "education", name: "تعليم", percentage: 10, color: "#60A5FA", icon: GraduationCap },
  { id: "food", name: "مستلزمات", percentage: 5, color: "#F97316", icon: Plus },
];

const storageKey = "money-split-category-settings-v1";
const bankAccountsStorageKey = "money-split-bank-accounts-v1";
const debtsStorageKey = "money-split-debt-v1";
const securityStorageKey = "money-split-security-v1";
const localSnapshotStorageKey = "money-split-local-snapshot-v1";
const appVersion = import.meta.env.VITE_APP_VERSION || "1.0.0";
const initialMonthIncome = 0;
const monthTarget = 0;

const egyptianBanks = [
  "البنك الأهلي المصري",
  "بنك مصر",
  "البنك الزراعي المصري",
  "البنك العربي الأفريقي الدولي",
  "بنك القاهرة",
  "البنك التجاري الدولي CIB",
  "بنك أبو ظبي التجاري - مصر",
  "بنك الإمارات دبي الوطني - مصر",
  "بنك HSBC مصر",
  "بنك الكويت الوطني - مصر",
  "بنك الاستثمار العربي",
  "بنك فيصل الإسلامي المصري",
  "بنك الإسكندرية",
  "بنك أبوظبي الأول",
  "بنك عودة مصر",
  "بنك إتش سي بي سي مصر",
];

const globalBanks = [
  ...egyptianBanks,
  "JPMorgan Chase",
  "Bank of America",
  "Citibank",
  "Wells Fargo",
  "Goldman Sachs",
  "Morgan Stanley",
  "U.S. Bank",
  "PNC Bank",
  "Capital One",
  "Truist",
  "TD Bank",
  "HSBC",
  "Barclays",
  "Lloyds Bank",
  "NatWest",
  "Santander",
  "BNP Paribas",
  "Crédit Agricole",
  "Société Générale",
  "Deutsche Bank",
  "Commerzbank",
  "UniCredit",
  "Intesa Sanpaolo",
  "ING",
  "Rabobank",
  "ABN AMRO",
  "UBS",
  "Credit Suisse",
  "Swissquote",
  "Banco do Brasil",
  "Itaú Unibanco",
  "Bradesco",
  "Santander Brasil",
  "Scotiabank",
  "Royal Bank of Canada",
  "Toronto-Dominion Bank",
  "Bank of Montreal",
  "CIBC",
  "National Bank of Canada",
  "Banco Santander",
  "BBVA",
  "CaixaBank",
  "Banco Sabadell",
  "Bankia",
  "MUFG Bank",
  "Mizuho Bank",
  "Sumitomo Mitsui Banking Corporation",
  "Norinchukin Bank",
  "Mitsubishi UFJ Financial Group",
  "China Construction Bank",
  "Industrial and Commercial Bank of China",
  "Bank of China",
  "Agricultural Bank of China",
  "China Merchants Bank",
  "Ping An Bank",
  "DBS Bank",
  "OCBC Bank",
  "United Overseas Bank",
  "Standard Chartered",
  "Commonwealth Bank",
  "Westpac",
  "ANZ",
  "National Australia Bank",
  "Bendigo Bank",
  "HDFC Bank",
  "ICICI Bank",
  "State Bank of India",
  "Axis Bank",
  "Kotak Mahindra Bank",
  "Punjab National Bank",
  "Bank of Baroda",
  "Canara Bank",
  "Union Bank of India",
  "Qatar National Bank",
  "Emirates NBD",
  "Abu Dhabi Commercial Bank",
  "Abu Dhabi Islamic Bank",
  "Mashreq Bank",
  "First Abu Dhabi Bank",
  "Dubai Islamic Bank",
  "Commercial Bank of Dubai",
  "National Bank of Kuwait",
  "Kuwait Finance House",
  "Arab Bank",
  "Bank Audi",
  "Bank of Beirut",
  "Saudi National Bank",
  "Al Rajhi Bank",
  "Riyad Bank",
  "Banque Saudi Fransi",
  "Emirates Islamic Bank",
  "National Bank of Oman",
  "Bank Muscat",
  "Qatar Islamic Bank",
  "Commercial Bank of Qatar",
  "Doha Bank",
  "Bahrain National Bank",
  "Ahli United Bank",
  "Attijariwafa Bank",
  "Banque Populaire",
  "BMCE Bank",
  "Bank of Africa",
  "Ecobank",
  "Standard Bank",
  "FirstRand Bank",
  "Nedbank",
  "Absa Bank",
  "Capitec Bank",
  "African Export-Import Bank",
  "Zenith Bank",
  "Guaranty Trust Bank",
  "Access Bank",
  "United Bank for Africa",
  "Fidelity Bank",
  "First Bank of Nigeria",
  "Kenya Commercial Bank",
  "Equity Bank",
  "Co-operative Bank of Kenya",
  "Commercial International Bank",
];

const cardTypes = [
  "بطاقة خصم",
  "بطاقة ائتمان",
  "بطاقة مسبقة الدفع",
  "حساب جاري",
  "حساب توفير",
];

function getInitialCategories() {
  if (typeof window === "undefined") return defaultCategories;

  try {
    const saved = window.localStorage.getItem(storageKey);
    if (!saved) return defaultCategories;

    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed) || !parsed.length) return defaultCategories;

    return parsed.map((savedCategory) => {
      const baseCategory = defaultCategories.find((category) => category.id === savedCategory.id);
      return {
        id: savedCategory.id || `custom-${Date.now()}`,
        name: savedCategory.name || baseCategory?.name || "قسم جديد",
        percentage: Number(savedCategory.percentage ?? baseCategory?.percentage ?? 0),
        color: savedCategory.color || baseCategory?.color || "#A78BFA",
        icon: baseCategory?.icon || PiggyBank,
      };
    });
  } catch (error) {
    return defaultCategories;
  }

}

function getInitialBankAccounts() {
  if (typeof window === "undefined") return [];

  try {
    const saved = JSON.parse(window.localStorage.getItem(bankAccountsStorageKey) || "[]");
    if (!Array.isArray(saved)) return [];

    return saved.filter((account) =>
      account?.id
      && account?.bankName
      && account?.cardName
      && /^\d{4}$/.test(account?.lastFour)
      && Number.isFinite(Number(account?.balance))
      && Number(account.balance) >= 0,
    ).map((account) => ({
      id: account.id,
      bankName: account.bankName,
      cardName: account.cardName,
      cardType: account.cardType || "بطاقة خصم",
      lastFour: account.lastFour,
      balance: roundMoney(Number(account.balance)),
      debt: roundMoney(Number(account.debt || 0)),
    }));
  } catch {
    return [];
  }
}

function getInitialDebts() {
  if (typeof window === "undefined") return [];

  try {
    const saved = JSON.parse(window.localStorage.getItem(debtsStorageKey) || "[]");
    return Array.isArray(saved) ? saved.filter((debt) =>
      debt?.id && debt?.sourceKey && Number(debt?.amount) > 0,
    ).map((debt) => ({
      id: debt.id,
      sourceKey: debt.sourceKey,
      amount: roundMoney(Number(debt.amount)),
      label: debt.label || "دين",
      dueDate: debt.dueDate || "",
    })) : [];
  } catch {
    return [];
  }
}

function getInitialAppSnapshot() {
  if (typeof window === "undefined") return null;

  try {
    const snapshot = JSON.parse(window.localStorage.getItem(localSnapshotStorageKey) || "null");
    return snapshot && typeof snapshot === "object" ? snapshot : null;
  } catch {
    return null;
  }
}

const defaultWallets = [
  { id: "fuel", balance: 2850 },
  { id: "maintenance", balance: 1400 },
  { id: "rent", balance: 5200, target: 6000 },
  { id: "savings", balance: 1850 },
  { id: "education", balance: 1100 },
  { id: "food", balance: 950 },
];

function getInitialWallets(categoryList) {
  return categoryList.map((category) => {
    const existing = defaultWallets.find((wallet) => wallet.id === category.id);
    return {
      id: category.id,
      balance: existing?.balance ?? 0,
      ...(existing?.target ? { target: existing.target } : {}),
    };
  });
}

const recentActivity = [];

const nav = [
  { icon: LayoutDashboard, label: "الرئيسية" },
  { icon: Wallet, label: "المحافظ" },
  { icon: CreditCard, label: "البنك" },
  { icon: FileBarChart, label: "التقارير" },
  { icon: CalendarDays, label: "التقويم" },
  { icon: Settings, label: "الإعدادات" },
];

function formatEGP(n) {
  return new Intl.NumberFormat("ar-EG").format(n) + " ج.م";
}

function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function buildDataSnapshot({ categoriesState, walletState, bankAccountsState, debtsState, cashBalanceState, monthIncomeState, monthlyTargetState, activityState, totalExpensesState, todayIncomeState }) {
  return {
    categories: categoriesState.map(({ id, name, percentage, color }) => ({ id, name, percentage, color })),
    walletBalances: walletState.map(({ id, balance, target }) => ({
      id,
      balance,
      ...(target ? { target } : {}),
    })),
    bankAccounts: bankAccountsState.map(({ id, bankName, cardName, cardType, lastFour, balance, debt }) => ({
      id,
      bankName,
      cardName,
      cardType,
      lastFour,
      balance,
      debt,
    })),
    debts: debtsState,
    cashBalance: cashBalanceState,
    monthIncome: monthIncomeState,
    monthlyTarget: monthlyTargetState,
    activity: activityState,
    totalExpenses: totalExpensesState,
    todayIncome: todayIncomeState,
    updatedAt: new Date().toISOString(),
  };
}

function isNewerVersion(latest, current) {
  const parse = (value) => String(value).split(".").map((part) => Number(part) || 0);
  const latestParts = parse(latest);
  const currentParts = parse(current);

  for (let index = 0; index < Math.max(latestParts.length, currentParts.length); index += 1) {
    if ((latestParts[index] || 0) > (currentParts[index] || 0)) return true;
    if ((latestParts[index] || 0) < (currentParts[index] || 0)) return false;
  }
  return false;
}

async function hashSecurityCode(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await window.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function getSnapshotKey(snapshot) {
  const { updatedAt, ...data } = snapshot;
  return JSON.stringify(data);
}

function restoreCategories(categoriesList) {
  return categoriesList.map((category) => ({
    ...category,
    icon: defaultCategories.find((item) => item.id === category.id)?.icon || PiggyBank,
  }));
}

export default function MoneySplitDashboard() {
  const initialLocalSnapshotRef = useRef(getInitialAppSnapshot());
  const initialLocalSnapshot = initialLocalSnapshotRef.current;
  const [activeNav, setActiveNav] = useState("الرئيسية");
  const [quickIncome, setQuickIncome] = useState("");
  const [todayIncome, setTodayIncome] = useState(initialLocalSnapshot?.todayIncome ?? 0);
  const [monthIncome, setMonthIncome] = useState(initialLocalSnapshot?.monthIncome ?? initialMonthIncome);
  const [categories, setCategories] = useState(() => (
    Array.isArray(initialLocalSnapshot?.categories)
      ? restoreCategories(initialLocalSnapshot.categories)
      : getInitialCategories()
  ));
  const [walletBalances, setWalletBalances] = useState(() => (
    Array.isArray(initialLocalSnapshot?.walletBalances)
      ? initialLocalSnapshot.walletBalances
      : getInitialWallets(getInitialCategories())
  ));
  const [bankAccounts, setBankAccounts] = useState(() => (
    Array.isArray(initialLocalSnapshot?.bankAccounts)
      ? initialLocalSnapshot.bankAccounts
      : getInitialBankAccounts()
  ));
  const [cashBalance, setCashBalance] = useState(initialLocalSnapshot?.cashBalance ?? 0);
  const [activity, setActivity] = useState(initialLocalSnapshot?.activity ?? recentActivity);
  const [totalExpenses, setTotalExpenses] = useState(initialLocalSnapshot?.totalExpenses ?? 450);
  const [monthlyTarget, setMonthlyTarget] = useState(initialLocalSnapshot?.monthlyTarget ?? monthTarget);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [authMode, setAuthMode] = useState("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [walletNameDraft, setWalletNameDraft] = useState("");
  const [walletPercentageDraft, setWalletPercentageDraft] = useState("0");
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [expenseSourceKey, setExpenseSourceKey] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [expenseLabel, setExpenseLabel] = useState("");
  const [bankModalOpen, setBankModalOpen] = useState(false);
  const [editingBankId, setEditingBankId] = useState("");
  const [bankNameDraft, setBankNameDraft] = useState("");
  const [cardNameDraft, setCardNameDraft] = useState("");
  const [cardTypeDraft, setCardTypeDraft] = useState(cardTypes[0]);
  const [cardLastFourDraft, setCardLastFourDraft] = useState("");
  const [bankBalanceDraft, setBankBalanceDraft] = useState("");
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [transferBankId, setTransferBankId] = useState("");
  const [transferAmount, setTransferAmount] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authUser, setAuthUser] = useState(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [authDataError, setAuthDataError] = useState("");
  const [debts, setDebts] = useState(initialLocalSnapshot?.debts ?? getInitialDebts());
  const [debtModalOpen, setDebtModalOpen] = useState(false);
  const [debtSourceKey, setDebtSourceKey] = useState("");
  const [debtAmount, setDebtAmount] = useState("");
  const [debtLabel, setDebtLabel] = useState("");
  const [debtDueDate, setDebtDueDate] = useState("");
  const [fundsModalOpen, setFundsModalOpen] = useState(false);
  const [fundsSourceKey, setFundsSourceKey] = useState("");
  const [fundsAmount, setFundsAmount] = useState("");
  const [openWalletDetails, setOpenWalletDetails] = useState("");
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantMode, setAssistantMode] = useState("chat");
  const [assistantQuestion, setAssistantQuestion] = useState("");
  const [assistantAnswer, setAssistantAnswer] = useState("مرحباً! اسألني عن رصيدك أو مصروفاتك، أو استخدم الآلة الحاسبة.");
  const [calculatorValue, setCalculatorValue] = useState("");
  const [securityModalOpen, setSecurityModalOpen] = useState(false);
  const [securityCodeDraft, setSecurityCodeDraft] = useState("");
  const [securitySetupOpen, setSecuritySetupOpen] = useState(false);
  const [securitySetupCode, setSecuritySetupCode] = useState("");
  const [securityAction, setSecurityAction] = useState(null);
  const [securityError, setSecurityError] = useState("");
  const [securityConfigured, setSecurityConfigured] = useState(false);
  const [securityUnlocked, setSecurityUnlocked] = useState(false);
  const [updateInfo, setUpdateInfo] = useState(null);
  const [calendarEvents, setCalendarEvents] = useState([]);
  const [calendarLoading, setCalendarLoading] = useState(false);
  const [calendarError, setCalendarError] = useState("");
  const [googleAccessToken, setGoogleAccessToken] = useState("");
  const lastSyncedSnapshot = useRef("");
  const latestSnapshotRef = useRef(null);

  latestSnapshotRef.current = buildDataSnapshot({
    categoriesState: categories,
    walletState: walletBalances,
    bankAccountsState: bankAccounts,
    debtsState: debts,
    cashBalanceState: cashBalance,
    monthIncomeState: monthIncome,
    monthlyTargetState: monthlyTarget,
    activityState: activity,
    totalExpensesState: totalExpenses,
    todayIncomeState: todayIncome,
  });

  const shareUrl = import.meta.env.VITE_APP_SHARE_URL || "https://money-split.app";

  useEffect(() => {
    if (!auth) {
      setAuthUser(null);
      setIsAuthReady(true);
      return undefined;
    }

    let unsubscribeUserData;
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribeUserData?.();
      unsubscribeUserData = undefined;
      lastSyncedSnapshot.current = "";
      setAuthDataError("");
      setAuthUser(user);

      if (!user) {
        setIsAuthReady(true);
        return;
      }

      setIsAuthReady(false);
      unsubscribeUserData = subscribeToUserData(
        user.uid,
        (profile) => {
          const localSnapshot = getInitialAppSnapshot();
          const profileUpdatedAt = Date.parse(profile?.updatedAt || 0);
          const localUpdatedAt = Date.parse(localSnapshot?.updatedAt || 0);
          const snapshot = profile && profileUpdatedAt >= localUpdatedAt
            ? profile
            : localSnapshot || profile || buildDataSnapshot({
            categoriesState: [],
            walletState: [],
            bankAccountsState: [],
            debtsState: [],
            cashBalanceState: 0,
            monthIncomeState: 0,
            monthlyTargetState: 0,
            activityState: [],
            totalExpensesState: 0,
            todayIncomeState: 0,
          });
          lastSyncedSnapshot.current = profile && profileUpdatedAt >= localUpdatedAt
            ? getSnapshotKey(snapshot)
            : profile ? getSnapshotKey(profile) : "";

          setCategories(restoreCategories(Array.isArray(snapshot.categories) ? snapshot.categories : []));
          setWalletBalances(Array.isArray(snapshot.walletBalances) ? snapshot.walletBalances : []);
          const savedBankAccounts = getInitialBankAccounts();
          const snapshotBankAccounts = Array.isArray(snapshot.bankAccounts) ? snapshot.bankAccounts : [];
          setBankAccounts(snapshotBankAccounts.length ? snapshotBankAccounts : savedBankAccounts);
          setDebts(Array.isArray(snapshot.debts) ? snapshot.debts : getInitialDebts());
          setCashBalance(typeof snapshot.cashBalance === "number" ? snapshot.cashBalance : 0);
          if (typeof snapshot.monthIncome === "number") setMonthIncome(snapshot.monthIncome);
          if (typeof snapshot.monthlyTarget === "number") setMonthlyTarget(snapshot.monthlyTarget);
          if (Array.isArray(snapshot.activity)) setActivity(snapshot.activity);
          if (typeof snapshot.totalExpenses === "number") setTotalExpenses(snapshot.totalExpenses);
          if (typeof snapshot.todayIncome === "number") setTodayIncome(snapshot.todayIncome);

          if (!profile || localUpdatedAt > profileUpdatedAt) {
            saveUserData(user.uid, snapshot).catch(() => {
              lastSyncedSnapshot.current = "";
              showToast("تعذر إنشاء بيانات الحساب على السحابة");
            });
          }

          setIsAuthReady(true);
        },
        () => {
          setAuthDataError("تعذر تحميل بيانات الحساب. تحقق من اتصال الإنترنت وإعدادات صلاحيات Firestore.");
          setIsAuthReady(true);
        },
      );
    });

    return () => {
      unsubscribe();
      unsubscribeUserData?.();
    };
  }, []);

  useEffect(() => {
    if (!authUser || !auth || !isAuthReady || authDataError) return;

    const snapshot = buildDataSnapshot({
      categoriesState: categories,
      walletState: walletBalances,
      bankAccountsState: bankAccounts,
      debtsState: debts,
      cashBalanceState: cashBalance,
      monthIncomeState: monthIncome,
      monthlyTargetState: monthlyTarget,
      activityState: activity,
      totalExpensesState: totalExpenses,
      todayIncomeState: todayIncome,
    });

    const snapshotKey = getSnapshotKey(snapshot);
    if (snapshotKey === lastSyncedSnapshot.current) return;

    const timeout = window.setTimeout(() => {
      saveUserData(authUser.uid, snapshot).then(() => {
        lastSyncedSnapshot.current = snapshotKey;
      }).catch(() => {
        showToast("فشل حفظ بيانات الحساب في السحابة");
      });
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [authUser, isAuthReady, authDataError, categories, walletBalances, bankAccounts, debts, cashBalance, monthIncome, monthlyTarget, activity, totalExpenses, todayIncome]);

  useEffect(() => {
    window.localStorage.setItem(
      localSnapshotStorageKey,
      JSON.stringify(latestSnapshotRef.current),
    );
  }, [categories, walletBalances, bankAccounts, debts, cashBalance, monthIncome, monthlyTarget, activity, totalExpenses, todayIncome]);

  useEffect(() => {
    const saveBeforeExit = () => {
      window.localStorage.setItem(
        localSnapshotStorageKey,
        JSON.stringify(latestSnapshotRef.current),
      );
    };

    window.addEventListener("pagehide", saveBeforeExit);
    document.addEventListener("visibilitychange", saveBeforeExit);
    return () => {
      window.removeEventListener("pagehide", saveBeforeExit);
      document.removeEventListener("visibilitychange", saveBeforeExit);
    };
  }, []);

  useEffect(() => {
    const todayKey = new Date().toLocaleDateString("en-CA");
    const savedDay = window.localStorage.getItem("money-split-today-key");
    if (savedDay && savedDay !== todayKey) setTodayIncome(0);
    window.localStorage.setItem("money-split-today-key", todayKey);

    const interval = window.setInterval(() => {
      const currentDay = new Date().toLocaleDateString("en-CA");
      if (window.localStorage.getItem("money-split-today-key") !== currentDay) {
        window.localStorage.setItem("money-split-today-key", currentDay);
        setTodayIncome(0);
      }
    }, 30000);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!auth) return undefined;

    completeGoogleRedirect().then((result) => {
      if (!result) return;
      const token = getGoogleAccessToken(result);
      if (token) {
        setGoogleAccessToken(token);
        window.localStorage.setItem("money-split-google-token", token);
      }
    }).catch(() => {
      setAuthError("تعذر إكمال تسجيل الدخول عبر Google.");
    });

    const savedToken = window.localStorage.getItem("money-split-google-token");
    if (savedToken) setGoogleAccessToken(savedToken);
  }, []);

  useEffect(() => {
    try {
      const security = JSON.parse(window.localStorage.getItem(securityStorageKey) || "{}");
      setSecurityConfigured(Boolean(security?.codeHash || security?.credentialId || security?.biometricEnabled));
      if (security?.codeHash || security?.credentialId || security?.biometricEnabled) {
        setSecurityModalOpen(true);
      }
    } catch {
      setSecurityConfigured(false);
    }
  }, []);

  useEffect(() => {
    if (!auth) return undefined;

    return subscribeToAppConfig(
      (config) => {
        if (config?.latestVersion && isNewerVersion(config.latestVersion, appVersion)) {
          setUpdateInfo(config);
        } else {
          setUpdateInfo(null);
        }
      },
      () => setUpdateInfo(null),
    );
  }, []);

  const donutData = categories.map((c) => ({ name: c.name, value: c.percentage, color: c.color }));

  const preview = useMemo(() => {
    const v = parseFloat(quickIncome);
    if (!v || v <= 0) return null;
    return categories.map((c) => ({
      ...c,
      amount: Math.round(((v * c.percentage) / 100) * 100) / 100,
    }));
  }, [quickIncome, categories]);

  const progressPct = monthlyTarget > 0 ? Math.min(100, Math.round((monthIncome / monthlyTarget) * 100)) : 0;
  const availableBalance = roundMoney(
    walletBalances.reduce((total, wallet) => total + Number(wallet.balance || 0), 0)
      + bankAccounts.reduce((total, account) => total + Number(account.balance || 0), 0)
      + Number(cashBalance || 0),
  );
  const categoryTotal = roundMoney(
    categories.reduce((sum, category) => sum + Number(category.percentage || 0), 0),
  );

  function showToast(message) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2800);
  }

  function requestSecurity(action) {
    if (!securityConfigured) {
      setSecurityAction(() => action);
      setSecuritySetupOpen(true);
      return;
    }

    setSecurityAction(() => action);
    setSecurityError("");
    setSecurityModalOpen(true);
  }

  async function verifySerial() {
    try {
      const security = JSON.parse(window.localStorage.getItem(securityStorageKey) || "{}");
      const codeHash = await hashSecurityCode(securityCodeDraft);
      if (codeHash !== security.codeHash) {
        setSecurityError("الرقم السري غير صحيح.");
        return;
      }

      setSecurityUnlocked(true);
      setSecurityModalOpen(false);
      setSecurityCodeDraft("");
      setSecurityError("");
      const action = securityAction;
      setSecurityAction(null);
      action?.();
    } catch {
      setSecurityError("تعذر التحقق من الرقم السري.");
    }
  }

  async function registerBiometric() {
    if (Capacitor.isNativePlatform()) {
      try {
        const info = await BiometricAuth.checkBiometry();
        if (!info.isAvailable) {
          setSecurityError("البصمة أو رمز الجهاز غير متاح على هذا الهاتف.");
          return;
        }

        await BiometricAuth.authenticate({
          reason: "تسجيل البصمة لتأمين Money Split",
          cancelTitle: "إلغاء",
          allowDeviceCredential: true,
          androidTitle: "تسجيل الدخول بالبصمة",
          androidSubtitle: "استخدم بصمتك أو رمز الجهاز",
        });
        const security = JSON.parse(window.localStorage.getItem(securityStorageKey) || "{}");
        security.biometricEnabled = true;
        window.localStorage.setItem(securityStorageKey, JSON.stringify(security));
        setSecurityConfigured(true);
        setSecurityError("");
        setSecuritySetupOpen(false);
        showToast("تم تسجيل البصمة بنجاح");
        const action = securityAction;
        setSecurityAction(null);
        action?.();
      } catch {
        setSecurityError("تعذر تسجيل البصمة على هذا الهاتف.");
      }
      return;
    }

    if (!window.PublicKeyCredential || !navigator.credentials) {
      setSecurityError("البصمة غير مدعومة على هذا الجهاز.");
      return;
    }

    try {
      const challenge = window.crypto.getRandomValues(new Uint8Array(32));
      const userId = window.crypto.getRandomValues(new Uint8Array(16));
      const credential = await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: { name: "Money Split" },
          user: {
            id: userId,
            name: authUser?.email || "money-split-user",
            displayName: authUser?.email || "مستخدم Money Split",
          },
          pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }],
          authenticatorSelection: {
            authenticatorAttachment: "platform",
            userVerification: "required",
            residentKey: "discouraged",
          },
          timeout: 60000,
          attestation: "none",
        },
      });

      if (!credential) throw new Error("Biometric registration failed");
      const security = JSON.parse(window.localStorage.getItem(securityStorageKey) || "{}");
      security.credentialId = Array.from(new Uint8Array(credential.rawId))
        .map((byte) => byte.toString(16).padStart(2, "0")).join("");
      window.localStorage.setItem(securityStorageKey, JSON.stringify(security));
      setSecurityConfigured(true);
      setSecurityError("");
      setSecuritySetupOpen(false);
      showToast("تم تسجيل البصمة بنجاح");
      const action = securityAction;
      setSecurityAction(null);
      action?.();
    } catch {
      setSecurityError("تعذر تسجيل البصمة. استخدم الرقم السري.");
    }
  }

  async function verifyBiometric() {
    if (Capacitor.isNativePlatform()) {
      try {
        const security = JSON.parse(window.localStorage.getItem(securityStorageKey) || "{}");
        if (!security.biometricEnabled) {
          setSecurityError("لم يتم تسجيل بصمة لهذا الجهاز.");
          return;
        }

        await BiometricAuth.authenticate({
          reason: "تحقق من هويتك للدخول إلى Money Split",
          cancelTitle: "إلغاء",
          allowDeviceCredential: true,
          androidTitle: "تسجيل الدخول بالبصمة",
          androidSubtitle: "استخدم بصمتك أو رمز الجهاز",
        });
        setSecurityUnlocked(true);
        setSecurityModalOpen(false);
        setSecurityError("");
        const action = securityAction;
        setSecurityAction(null);
        action?.();
      } catch {
        setSecurityError("تعذر التحقق بالبصمة.");
      }
      return;
    }

    try {
      const security = JSON.parse(window.localStorage.getItem(securityStorageKey) || "{}");
      if (!security.credentialId || !window.PublicKeyCredential || !navigator.credentials) {
        setSecurityError("لم يتم تسجيل بصمة لهذا الجهاز.");
        return;
      }

      const credentialId = Uint8Array.from(
        security.credentialId.match(/.{1,2}/g).map((byte) => parseInt(byte, 16)),
      );
      const challenge = window.crypto.getRandomValues(new Uint8Array(32));
      const credential = await navigator.credentials.get({
        publicKey: {
          challenge,
          allowCredentials: [{ id: credentialId, type: "public-key" }],
          userVerification: "required",
          timeout: 60000,
        },
      });

      if (!credential) throw new Error("Biometric verification failed");
      setSecurityUnlocked(true);
      setSecurityModalOpen(false);
      setSecurityError("");
      const action = securityAction;
      setSecurityAction(null);
      action?.();
    } catch {
      setSecurityError("تعذر التحقق بالبصمة.");
    }
  }

  async function saveSecuritySetup(event) {
    event.preventDefault();
    if (!/^\d{4,8}$/.test(securitySetupCode)) {
      setSecurityError("الرقم السري يجب أن يتكون من 4 إلى 8 أرقام.");
      return;
    }

    const codeHash = await hashSecurityCode(securitySetupCode);
    const existingSecurity = JSON.parse(window.localStorage.getItem(securityStorageKey) || "{}");
    window.localStorage.setItem(securityStorageKey, JSON.stringify({ ...existingSecurity, codeHash }));
    setSecurityConfigured(true);
    setSecuritySetupOpen(false);
    setSecuritySetupCode("");
    setSecurityError("");
    showToast("تم تفعيل الحماية بالرقم السري");
    const action = securityAction;
    setSecurityAction(null);
    action?.();
  }

  async function handleShareApp() {
    const shareData = {
      title: "Money Split",
      text: "حمّل تطبيق Money Split لتتبع دخلك ومصروفاتك بذكاء وسهولة.",
      url: shareUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        showToast("تمت مشاركة التطبيق بنجاح");
        return;
      }

      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        showToast("تم نسخ رابط التطبيق");
        return;
      }

      showToast("لا توجد مشاركة متاحة على هذا الجهاز");
    } catch (error) {
      if (error && error.name !== "AbortError") {
        showToast("فشل في مشاركة التطبيق");
      }
    }
  }

  async function handleAuthSubmit(event) {
    event.preventDefault();
    setAuthError("");
    setAuthLoading(true);

    try {
      if (!auth) {
        throw new Error("الحسابات والمزامنة غير مفعّلة بعد. أضف إعدادات Firebase إلى ملف .env.");
      }

      if (authMode === "signup") {
        await signUpWithEmail(authEmail.trim(), authPassword);
        showToast("تم إنشاء الحساب بنجاح");
      } else {
        await signInWithEmail(authEmail.trim(), authPassword);
        showToast("تم تسجيل الدخول بنجاح");
      }
    } catch (error) {
      const message = error?.message || "حدث خطأ غير متوقع";
      const code = error?.code;
      const friendlyMessage = code === "auth/email-already-in-use" || message.includes("already in use")
        ? "هذا البريد مستخدم بالفعل. سجل الدخول به بدلًا من إنشاء حساب جديد."
        : code === "auth/invalid-email" || message.includes("invalid-email")
          ? "عنوان البريد الإلكتروني غير صالح."
          : code === "auth/invalid-credential" || code === "auth/wrong-password"
            ? "البريد الإلكتروني أو كلمة المرور غير صحيحة."
            : code === "auth/user-not-found" || message.includes("user-not-found")
              ? "لا يوجد حساب بهذا البريد. استخدم زر إنشاء حساب أولاً."
              : code === "auth/weak-password"
                ? "كلمة المرور يجب ألا تقل عن 6 أحرف."
                : code === "auth/api-key-not-valid" || code === "auth/invalid-api-key"
                  ? "إعدادات Firebase غير صحيحة. راجع قيم ملف .env وإعدادات مشروع Firebase."
                : message;
      setAuthError(friendlyMessage);
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setAuthError("");
    setAuthLoading(true);

    try {
      if (!auth) {
        throw new Error("الحسابات والمزامنة غير مفعّلة بعد. أضف إعدادات Firebase إلى ملف .env.");
      }

      const result = await signInWithGoogle();
      const token = getGoogleAccessToken(result);
      if (token) {
        setGoogleAccessToken(token);
        window.localStorage.setItem("money-split-google-token", token);
      }
      showToast("تم تسجيل الدخول عبر Google بنجاح");
    } catch (error) {
      const message = error?.message || "تعذر تسجيل الدخول عبر Google";
      setAuthError(message.includes("popup-closed") ? "تم إغلاق نافذة تسجيل الدخول" : message);
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    if (auth) {
      await signUserOut();
    }
    setAuthUser(null);
    setIsAuthReady(false);
    setAuthEmail("");
    setAuthPassword("");
    setAuthMode("login");
    setAuthDataError("");
  }

  function updateCategory(categoryId, field, value) {
    setCategories((current) => current.map((category) => {
      if (category.id !== categoryId) return category;

      if (field === "percentage") {
        const parsedPercent = Number(value);
        const nextPercent = Number.isFinite(parsedPercent)
          ? roundMoney(Math.min(100, Math.max(0, parsedPercent)))
          : 0;
        return { ...category, percentage: nextPercent };
      }

      return { ...category, [field]: value };
    }));
  }

  function syncWalletBalances(nextCategories) {
    setWalletBalances((current) => nextCategories.map((category) => {
      const currentWallet = current.find((wallet) => wallet.id === category.id);
      return {
        id: category.id,
        balance: currentWallet?.balance ?? 0,
        ...(currentWallet?.target ? { target: currentWallet.target } : category.id === "rent" ? { target: 6000 } : {}),
      };
    }));
  }

  function addCustomCategory(name = "قسم جديد", percentage = 0) {
    const parsedPercentage = Number(percentage);
    const nextPercentage = Number.isFinite(parsedPercentage)
      ? roundMoney(Math.min(100, Math.max(0, parsedPercentage)))
      : 0;
    const nextTotal = categories.reduce((sum, category) => sum + Number(category.percentage || 0), 0) + nextPercentage;

    if (nextTotal > 100) {
      showToast("المجموع لا يمكن أن يتجاوز 100%");
      return;
    }

    const newCategory = {
      id: `custom-${Date.now()}`,
      name: name.trim() || "قسم جديد",
      percentage: nextPercentage,
      color: "#A78BFA",
      icon: PiggyBank,
    };

    setCategories((current) => [...current, newCategory]);
    setWalletBalances((current) => [...current, { id: newCategory.id, balance: 0 }]);
    showToast("تم إضافة قسم جديد");
  }

  function deleteCustomCategory(categoryId) {
    requestSecurity(() => {
      const category = categories.find((item) => item.id === categoryId);
      if (!category || !window.confirm(`هل تريد حذف محفظة "${category.name}"؟`)) return;

      const nextCategories = categories.filter((item) => item.id !== categoryId);
      setCategories(nextCategories);
      setWalletBalances((current) => current.filter((item) => item.id !== categoryId));
      window.localStorage.setItem(storageKey, JSON.stringify(nextCategories));
      showToast("تم حذف المحفظة");
    });
  }

  function updateWalletBalance(walletId, value) {
    const balance = roundMoney(Number(value));
    if (!Number.isFinite(balance) || balance < 0) return;

    setWalletBalances((current) => current.map((wallet) => (
      wallet.id === walletId ? { ...wallet, balance } : wallet
    )));
  }

  function updateCashBalance(value) {
    const balance = roundMoney(Number(value));
    if (!Number.isFinite(balance) || balance < 0) return;
    setCashBalance(balance);
  }

  function openBankAccountModal(account = null) {
    setEditingBankId(account?.id || "");
    setBankNameDraft(account?.bankName || "");
    setCardNameDraft(account?.cardName || "");
    setCardTypeDraft(account?.cardType || cardTypes[0]);
    setCardLastFourDraft(account?.lastFour || "");
    setBankBalanceDraft(account ? String(account.balance) : "");
    setBankModalOpen(true);
  }

  function closeBankAccountModal() {
    setBankModalOpen(false);
    setEditingBankId("");
    setBankNameDraft("");
    setCardNameDraft("");
    setCardTypeDraft(cardTypes[0]);
    setCardLastFourDraft("");
    setBankBalanceDraft("");
  }

  function submitBankAccount(event) {
    event.preventDefault();
    requestSecurity(() => {
      const lastFour = cardLastFourDraft.replace(/\D/g, "").slice(-4);

    if (!bankNameDraft.trim() || !cardNameDraft.trim() || lastFour.length !== 4) {
      showToast("أدخل اسم البنك، اسم البطاقة، وآخر 4 أرقام");
      return;
    }

    const wasEditing = Boolean(editingBankId);
    const existing = bankAccounts.find((item) => item.id === editingBankId);
    const account = {
      id: editingBankId || `bank-${Date.now()}`,
      bankName: bankNameDraft.trim(),
      cardName: cardNameDraft.trim(),
      cardType: cardTypeDraft,
      lastFour,
      balance: existing?.balance || 0,
      debt: existing?.debt || 0,
    };

      setBankAccounts((current) => {
      const nextAccounts = wasEditing
        ? current.map((item) => item.id === editingBankId ? account : item)
        : [...current, account];
      window.localStorage.setItem(bankAccountsStorageKey, JSON.stringify(nextAccounts));
      return nextAccounts;
      });
      closeBankAccountModal();
      showToast(wasEditing ? "تم تحديث الحساب البنكي" : "تمت إضافة الحساب البنكي");
    });
  }

  function deleteBankAccount(accountId) {
    requestSecurity(() => {
      const account = bankAccounts.find((item) => item.id === accountId);
      if (!account || !window.confirm(`هل تريد حذف بطاقة ${account.bankName}؟`)) return;
      setBankAccounts((current) => {
        const nextAccounts = current.filter((item) => item.id !== accountId);
        window.localStorage.setItem(bankAccountsStorageKey, JSON.stringify(nextAccounts));
        return nextAccounts;
      });
      showToast("تم حذف الحساب البنكي");
    });
  }

  function openFundsModal(sourceKey = "") {
    setFundsSourceKey(sourceKey || (categories[0]?.id ? `category:${categories[0].id}` : bankAccounts[0]?.id ? `bank:${bankAccounts[0].id}` : ""));
    setFundsAmount("");
    setFundsModalOpen(true);
  }

  function submitFunds(event) {
    event.preventDefault();
    requestSecurity(() => {
      const amount = roundMoney(Number(fundsAmount));
      const [sourceType, sourceId] = fundsSourceKey.split(":");
      if (!Number.isFinite(amount) || amount <= 0) {
        showToast("أدخل مبلغًا صحيحًا لإضافة الرصيد");
        return;
      }

      if (sourceType === "category") {
        setWalletBalances((current) => current.map((wallet) => (
          wallet.id === sourceId ? { ...wallet, balance: roundMoney(wallet.balance + amount) } : wallet
        )));
      } else if (sourceType === "bank") {
        setBankAccounts((current) => current.map((account) => (
          account.id === sourceId ? { ...account, balance: roundMoney(account.balance + amount) } : account
        )));
      } else {
        showToast("اختر المحفظة أو البطاقة المستهدفة");
        return;
      }

      setActivity((current) => [{
        id: Date.now(),
        type: "funds",
        label: "إضافة رصيد",
        amount,
        when: "الآن",
        categoryId: sourceId,
        sourceKey: expenseSourceKey,
      }, ...current]);
      setFundsModalOpen(false);
      setFundsAmount("");
      showToast(`تمت إضافة ${formatEGP(amount)}`);
    });
  }

  function openDebtModal(sourceKey = "") {
    setDebtSourceKey(sourceKey || (categories[0]?.id ? `category:${categories[0].id}` : bankAccounts[0]?.id ? `bank:${bankAccounts[0].id}` : ""));
    setDebtAmount("");
    setDebtLabel("");
    setDebtDueDate("");
    setDebtModalOpen(true);
  }

  function submitDebt(event) {
    event.preventDefault();
    requestSecurity(() => {
      const amount = roundMoney(Number(debtAmount));
      if (!debtSourceKey || !Number.isFinite(amount) || amount <= 0) {
        showToast("اختر الوجهة وأدخل قيمة الدين");
        return;
      }

      const debt = {
        id: `debt-${Date.now()}`,
        sourceKey: debtSourceKey,
        amount,
        label: debtLabel.trim() || "دين",
        dueDate: debtDueDate,
      };
      setDebts((current) => [debt, ...current]);
      window.localStorage.setItem(debtsStorageKey, JSON.stringify([debt, ...debts]));
      setActivity((current) => [{
        id: Date.now(),
        type: "debt",
        label: `تسجيل دين — ${debt.label}`,
        amount: -amount,
        when: "الآن",
        categoryId: debtSourceKey,
      }, ...current]);
      setDebtModalOpen(false);
      setDebtAmount("");
      setDebtLabel("");
      setDebtDueDate("");
      showToast("تم تسجيل الدين");
    });
  }

  function openTransferModal(bankId = "") {
    setTransferBankId(bankId || bankAccounts[0]?.id || "");
    setTransferAmount("");
    setTransferModalOpen(true);
  }

  function closeTransferModal() {
    setTransferModalOpen(false);
    setTransferAmount("");
  }

  function submitTransfer(event) {
    event.preventDefault();
    requestSecurity(() => {
      const amount = roundMoney(Number(transferAmount));
      const account = bankAccounts.find((item) => item.id === transferBankId);

    if (!account || !Number.isFinite(amount) || amount <= 0) {
      showToast("اختر الحساب البنكي وأدخل مبلغًا صحيحًا");
      return;
    }

    if (amount > cashBalance) {
      showToast(`الرصيد النقدي المتاح هو ${formatEGP(cashBalance)}`);
      return;
    }

    setCashBalance((current) => roundMoney(current - amount));
    setBankAccounts((current) => current.map((item) => (
      item.id === transferBankId ? { ...item, balance: roundMoney(item.balance + amount) } : item
    )));
    setActivity((current) => [
      {
        id: Date.now(),
        type: "transfer",
        label: `تحويل نقدي إلى ${account.bankName}`,
        amount,
        when: "الآن",
        categoryId: account.id,
      },
      ...current,
    ]);
      closeTransferModal();
      showToast(`تم تحويل ${formatEGP(amount)} إلى ${account.bankName}`);
    });
  }

  function saveCategorySettings() {
    requestSecurity(() => {
      const total = categories.reduce((sum, category) => sum + Number(category.percentage || 0), 0);

      if (total > 100 || categories.some((category) => category.percentage < 0 || category.percentage > 100)) {
        showToast("المجموع لا يمكن أن يتجاوز 100%");
        return;
      }

      try {
        window.localStorage.setItem(storageKey, JSON.stringify(categories));
        syncWalletBalances(categories);
        showToast("تم حفظ نسب الأقسام والتعديلات");
      } catch (error) {
        showToast("تعذر حفظ الإعدادات في هذا المتصفح");
      }
    });
  }

  function saveIncome() {
    requestSecurity(() => {
      const income = roundMoney(parseFloat(quickIncome));
      if (!income || income <= 0) return;

      setWalletBalances((current) => current.map((wallet) => {
        const category = categories.find((item) => item.id === wallet.id);
        return {
          ...wallet,
          balance: roundMoney(wallet.balance + (income * (category?.percentage || 0)) / 100),
        };
      }));
      setTodayIncome((current) => roundMoney(current + income));
      setMonthIncome((current) => roundMoney(current + income));
      setActivity((current) => [
        { id: Date.now(), type: "income", label: "دخل يومي", amount: income, when: "الآن" },
        ...current,
      ]);
      setQuickIncome("");
      showToast("تم حفظ الدخل وتوزيعه على المحافظ");
    });
  }

  function addExpense(sourceType = "", sourceId = "") {
    const firstSource = categories[0]?.id
      ? `category:${categories[0].id}`
      : bankAccounts[0]?.id ? `bank:${bankAccounts[0].id}` : "";
    setExpenseSourceKey(sourceType && sourceId ? `${sourceType}:${sourceId}` : firstSource);
    setExpenseAmount("");
    setExpenseLabel("");
    setExpenseModalOpen(true);
  }

  function closeExpense() {
    setExpenseModalOpen(false);
    setExpenseSourceKey("");
    setExpenseAmount("");
    setExpenseLabel("");
  }

  function submitExpense(event) {
    event.preventDefault();
    requestSecurity(() => {
      const amount = roundMoney(parseFloat(expenseAmount));
    const [sourceType, sourceId] = expenseSourceKey.split(":");
    const category = sourceType === "category"
      ? categories.find((item) => item.id === sourceId)
      : null;
    const wallet = sourceType === "category"
      ? walletBalances.find((item) => item.id === sourceId)
      : null;
    const bankAccount = sourceType === "bank"
      ? bankAccounts.find((item) => item.id === sourceId)
      : null;
    const sourceName = category?.name || bankAccount?.bankName;
    const available = wallet?.balance ?? bankAccount?.balance;

    if (!sourceName || !Number.isFinite(available) || !amount || amount <= 0) {
      showToast("اختر مصدرًا وأدخل قيمة مصروف صحيحة");
      return;
    }

    if (amount > available) {
      showToast(`الرصيد المتاح في ${sourceName} هو ${formatEGP(available)}`);
      return;
    }

    if (sourceType === "category") {
      setWalletBalances((current) => current.map((item) => (
        item.id === sourceId ? { ...item, balance: roundMoney(item.balance - amount) } : item
      )));
    } else {
      setBankAccounts((current) => current.map((item) => (
        item.id === sourceId ? { ...item, balance: roundMoney(item.balance - amount) } : item
      )));
    }
    setTotalExpenses((current) => roundMoney(current + amount));
    setActivity((current) => [
      {
        id: Date.now(),
        type: "expense",
        label: expenseLabel.trim() || `مصروف — ${sourceName}`,
        amount: -amount,
        when: "الآن",
        categoryId: sourceId,
      },
      ...current,
    ]);
      closeExpense();
      showToast(`تم خصم ${formatEGP(amount)} من ${sourceName}`);
    });
  }

  function updateExpenseRecord(recordId, nextAmountValue) {
    requestSecurity(() => {
      const record = activity.find((item) => item.id === recordId && item.type === "expense");
      const nextAmount = roundMoney(Number(nextAmountValue));
      if (!record || !Number.isFinite(nextAmount) || nextAmount <= 0) {
        showToast("أدخل قيمة مصروف صحيحة");
        return;
      }

      const oldAmount = Math.abs(Number(record.amount || 0));
      const difference = roundMoney(nextAmount - oldAmount);
      const inferredSourceKey = record.sourceKey
        || (categories.some((category) => category.id === record.categoryId) ? `category:${record.categoryId}` : bankAccounts.some((account) => account.id === record.categoryId) ? `bank:${record.categoryId}` : "");
      const [sourceType, sourceId] = inferredSourceKey.split(":");
      const sourceBalance = sourceType === "category"
        ? walletBalances.find((wallet) => wallet.id === sourceId)?.balance
        : sourceType === "bank"
          ? bankAccounts.find((account) => account.id === sourceId)?.balance
          : undefined;
      if (!Number.isFinite(sourceBalance) || (difference > 0 && difference > sourceBalance)) {
        showToast("الرصيد غير كافٍ لتعديل المصروف");
        return;
      }

      if (sourceType === "category") {
        setWalletBalances((current) => current.map((wallet) => (
          wallet.id === sourceId ? { ...wallet, balance: roundMoney(wallet.balance - difference) } : wallet
        )));
      } else if (sourceType === "bank") {
        setBankAccounts((current) => current.map((account) => (
          account.id === sourceId ? { ...account, balance: roundMoney(account.balance - difference) } : account
        )));
      } else {
        showToast("تعذر تحديد مصدر المصروف");
        return;
      }

      setActivity((current) => current.map((item) => (
        item.id === recordId ? { ...item, amount: -nextAmount } : item
      )));
      setTotalExpenses((current) => roundMoney(current + difference));
      showToast("تم تعديل المصروف");
    });
  }

  function clearAllData() {
    requestSecurity(() => {
      if (!window.confirm("هل أنت متأكد من مسح جميع البيانات؟ لا يمكن التراجع عن هذا الإجراء.")) return;

      setQuickIncome("");
      setTodayIncome(0);
      setMonthIncome(0);
      setCategories([]);
      setWalletBalances([]);
      setBankAccounts([]);
      setCashBalance(0);
      window.localStorage.setItem(storageKey, JSON.stringify([]));
      window.localStorage.removeItem(bankAccountsStorageKey);
      setActivity([]);
      setTotalExpenses(0);
      setMonthlyTarget(0);
      setSearchOpen(false);
      showToast("تم مسح جميع البيانات وإعادتها للوضع الافتراضي");
    });
  }

  function navigate(label) {
    setActiveNav(label);
    setSearchOpen(false);
  }

  function printReport() {
    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const report = document.querySelector(".report-print-area");
    const printable = report ? report.cloneNode(true) : null;
    if (!printable) {
      iframe.remove();
      window.print();
      return;
    }

    printable.querySelectorAll(".print-button").forEach((button) => button.remove());
    iframe.contentDocument.write(`<!doctype html><html dir="rtl"><head><meta charset="utf-8"><title>تقرير Money Split</title><style>body{font-family:Tahoma,Arial,sans-serif;background:#fff;color:#111827;padding:24px}.report-print-area{width:100%}.grid{display:grid;gap:12px}.sm\\:grid-cols-3{grid-template-columns:repeat(3,1fr)}.rounded-2xl,.rounded-\\[24px\\]{border:1px solid #e5e7eb;border-radius:16px;padding:16px;margin-bottom:12px}.text-slate-500{color:#64748b}.text-emerald-400{color:#059669}.text-pink-400{color:#db2777}.text-indigo-400{color:#4f46e5}button{display:none}@media print{body{padding:0}}</style></head><body>${printable.outerHTML}</body></html>`);
    iframe.contentDocument.close();
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
    window.setTimeout(() => iframe.remove(), 1000);
  }

  async function loadGoogleCalendarEvents() {
    if (!googleAccessToken) {
      setCalendarError("سجّل دخول Google أولاً لربط التقويم.");
      return;
    }

    setCalendarLoading(true);
    setCalendarError("");
    try {
      const now = new Date();
      const end = new Date(now);
      end.setMonth(end.getMonth() + 1);
      const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${encodeURIComponent(now.toISOString())}&timeMax=${encodeURIComponent(end.toISOString())}&singleEvents=true&orderBy=startTime`;
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${googleAccessToken}` },
      });
      if (!response.ok) throw new Error("Calendar request failed");
      const data = await response.json();
      setCalendarEvents(Array.isArray(data.items) ? data.items : []);
    } catch {
      setCalendarError("تعذر تحميل أحداث تقويم Google.");
    } finally {
      setCalendarLoading(false);
    }
  }

  function openGoogleCalendarEvent() {
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: "تسجيل دخل Money Split",
      dates: `${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z/${new Date(Date.now() + 3600000).toISOString().replace(/[-:]/g, "").split(".")[0]}Z`,
      details: "تم إنشاء الحدث من تطبيق Money Split.",
    });
    window.open(`https://calendar.google.com/calendar/render?${params.toString()}`, "_blank", "noopener,noreferrer");
  }

  function askAssistant() {
    const question = assistantQuestion.trim();
    if (!question) return;

    const normalized = question.toLowerCase();
    let answer;
    if (normalized.includes("رصيد") || normalized.includes("متاح")) {
      answer = `الرصيد المتاح حالياً هو ${formatEGP(availableBalance)}.`;
    } else if (normalized.includes("دخل") || normalized.includes("يوم")) {
      answer = `دخل اليوم ${formatEGP(todayIncome)}، ودخل الشهر ${formatEGP(monthIncome)}.`;
    } else if (normalized.includes("مصروف")) {
      answer = `إجمالي المصروفات المسجلة هو ${formatEGP(totalExpenses)}.`;
    } else if (normalized.includes("دين")) {
      const debtTotal = debts.reduce((sum, debt) => sum + Number(debt.amount || 0), 0);
      answer = `إجمالي الديون المسجلة هو ${formatEGP(debtTotal)}.`;
    } else {
      answer = "يمكنني مساعدتك في معرفة الرصيد والدخل والمصروفات والديون. اكتب سؤالك بوضوح.";
    }

    setAssistantAnswer(answer);
    setAssistantQuestion("");
  }

  function calculate() {
    if (!/^[0-9+\-*/().\s]+$/.test(calculatorValue)) {
      setCalculatorValue("خطأ");
      return;
    }

    function downloadUpdate() {
      if (!updateInfo?.downloadUrl) return;
      const anchor = document.createElement("a");
      anchor.href = updateInfo.downloadUrl;
      anchor.rel = "noopener";
      anchor.setAttribute("download", "");
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
    }

    try {
      const result = Function(`"use strict"; return (${calculatorValue})`)();
      setCalculatorValue(Number.isFinite(result) ? String(roundMoney(result)) : "خطأ");
    } catch {
      setCalculatorValue("خطأ");
    }
  }

  if (!isAuthReady) {
    return (
      <div dir="rtl" className="min-h-screen flex items-center justify-center bg-[#0B1120] text-white">
        <div className="rounded-3xl border border-white/10 bg-slate-900/80 px-6 py-5 text-sm text-slate-300">
          جاري تجهيز التطبيق...
        </div>
      </div>
    );
  }

  if (!authUser) {
    return (
      <div dir="rtl" className="min-h-screen flex items-center justify-center bg-[#0B1120] p-4 text-slate-100">
        <div className="w-full max-w-md rounded-[30px] border border-white/10 bg-slate-900/80 p-6 shadow-2xl shadow-slate-950/30">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-emerald-400 font-bold text-slate-900">M</div>
            <div>
              <div className="text-xl font-semibold">Money Split</div>
              <div className="text-xs text-slate-400">الحساب الشخصي</div>
            </div>
          </div>

          <div className="mb-5 flex rounded-2xl bg-slate-950/70 p-1">
            <button type="button" onClick={() => setAuthMode("login")} className={`flex-1 rounded-xl px-3 py-2 text-sm ${authMode === "login" ? "bg-indigo-500 text-white" : "text-slate-400"}`}>
              تسجيل الدخول
            </button>
            <button type="button" onClick={() => setAuthMode("signup")} className={`flex-1 rounded-xl px-3 py-2 text-sm ${authMode === "signup" ? "bg-indigo-500 text-white" : "text-slate-400"}`}>
              إنشاء حساب
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm text-slate-300">البريد الإلكتروني</label>
              <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-3">
                <Mail size={16} className="text-slate-500" />
                <input value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} type="email" required placeholder="example@email.com" className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-600 outline-none" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-slate-300">كلمة المرور</label>
              <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-3">
                <ShieldCheck size={16} className="text-slate-500" />
                <input value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} type="password" required minLength={6} placeholder="••••••••" className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-600 outline-none" />
              </div>
            </div>

            {authError && <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">{authError}</div>}

            <button type="submit" disabled={authLoading} className="w-full rounded-2xl bg-gradient-to-l from-indigo-500 to-emerald-400 px-4 py-3 text-sm font-semibold text-slate-950 disabled:opacity-60">
              {authLoading ? "جاري المعالجة..." : authMode === "signup" ? "إنشاء الحساب" : "تسجيل الدخول"}
            </button>
          </form>

          <div className="mt-5">
            <div className="relative my-4 flex items-center justify-center">
              <div className="absolute inset-x-0 border-t border-white/10" />
              <span className="relative bg-slate-900 px-3 text-[11px] text-slate-500">أو</span>
            </div>

            <button type="button" onClick={handleGoogleLogin} disabled={authLoading} className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white">
              <Globe size={16} />
              متابعة عبر Google
            </button>
          </div>

          {!isFirebaseConfigured && (
            <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
              أضف بيانات Firebase في ملف .env وفعّل تسجيل البريد الإلكتروني وقاعدة Firestore لاستخدام الحسابات والمزامنة.
            </div>
          )}
        </div>
      </div>
    );
  }

  if (authDataError) {
    return (
      <div dir="rtl" className="min-h-screen flex items-center justify-center bg-[#0B1120] p-4 text-slate-100">
        <div className="w-full max-w-md rounded-3xl border border-rose-400/20 bg-slate-900/80 p-6 text-center">
          <p className="text-sm text-rose-200">{authDataError}</p>
          <button onClick={handleLogout} className="mt-4 rounded-xl bg-white/10 px-4 py-2 text-sm">تسجيل الخروج</button>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen w-full text-slate-100" style={{ background: "radial-gradient(1200px 600px at 80% -10%, rgba(99,102,241,0.18), transparent), radial-gradient(1000px 500px at -10% 110%, rgba(52,211,153,0.10), transparent), #0B1120", fontFamily: "'Segoe UI', Tahoma, Arial, sans-serif" }}>
      <div className="flex">
        <aside className="hidden md:flex md:flex-col md:w-64 shrink-0 border-s border-white/5 min-h-screen p-5">
          <div className="flex items-center gap-2 mb-8 px-1">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-emerald-400 flex items-center justify-center font-bold text-slate-900">M</div>
            <span className="text-lg font-semibold tracking-tight">Money Split</span>
          </div>

          <nav className="flex-1 space-y-1">
            {nav.map(({ icon: Icon, label }) => (
              <button key={label} onClick={() => navigate(label)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${activeNav === label ? "bg-white/10 text-white" : "text-slate-400 hover:bg-white/5 hover:text-slate-200"}`}>
                <Icon size={18} />
                {label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3 px-2 py-3 border-t border-white/5 mt-4">
            <div className="h-9 w-9 rounded-full bg-slate-700 flex items-center justify-center text-sm font-medium">
              {authUser?.email?.charAt(0)?.toUpperCase() || "م"}
            </div>
            <div className="flex-1 overflow-hidden">
              <div className="text-sm font-medium truncate">{authUser?.email || "مستخدم"}</div>
              <div className="text-xs text-slate-500">حساب شخصي</div>
            </div>
            <button onClick={handleLogout} aria-label="تسجيل الخروج">
              <LogOut size={16} className="text-slate-500" />
            </button>
          </div>
        </aside>

        <main className="flex-1 px-4 sm:px-6 lg:px-10 py-6 pb-24 md:pb-10 max-w-6xl mx-auto w-full">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-xs text-indigo-300 uppercase tracking-[0.26em]">dashboard</p>
              <h1 className="text-xl sm:text-2xl font-semibold mt-2">مرحباً، {authUser?.email?.split("@")[0] || "مستخدم"} 👋</h1>
              <p className="text-slate-400 text-sm mt-1">إليك ملخص حساباتك اليوم</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={handleShareApp} className="hidden sm:flex items-center gap-2 text-slate-200 text-sm bg-white/5 px-3 py-2.5 rounded-2xl border border-white/10 shadow-lg shadow-slate-950/20 transition hover:bg-white/10">
                <Share2 size={15} />
                مشاركة
              </button>
              <button onClick={() => setSearchOpen(true)} className="hidden sm:flex items-center gap-2 text-slate-200 text-sm bg-white/5 px-3 py-2.5 rounded-2xl border border-white/10 shadow-lg shadow-slate-950/20 transition hover:bg-white/10">
                <Search size={15} />
                بحث سريع
                <span className="text-[10px] text-slate-400 border border-white/10 rounded px-1.5 py-0.5 ms-2">Ctrl K</span>
              </button>
            </div>
          </div>

          {searchOpen && (
            <div className="mb-5 rounded-2xl bg-slate-900/95 border border-white/10 p-4 flex items-center gap-3 shadow-xl shadow-slate-950/20">
              <Search size={18} className="text-indigo-400" />
              <input autoFocus placeholder="ابحث في الأقسام أو العمليات..." className="flex-1 bg-transparent outline-none text-sm" />
              <button onClick={() => setSearchOpen(false)} aria-label="إغلاق البحث"><X size={18} className="text-slate-500" /></button>
            </div>
          )}

          {activeNav === "الرئيسية" ? (
            <>
              <div className="mb-6 rounded-[28px] border border-indigo-400/20 bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/70 p-5 shadow-2xl shadow-indigo-950/30 overflow-hidden relative">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(99,102,241,0.23),_transparent_35%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.18),_transparent_25%)]" />
                <div className="relative flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-indigo-300 mb-2">ملخص اليوم</p>
                    <h2 className="text-xl font-semibold">موازناتك في صورة واضحة</h2>
                  </div>
                  <div className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">{categories.length} أقسام نشطة</div>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
                <SummaryCard label="دخل اليوم" value={formatEGP(todayIncome)} accent="from-indigo-500/20 via-indigo-500/5 to-transparent" />
                <SummaryCard label="دخل الشهر" value={formatEGP(monthIncome)} accent="from-emerald-500/20 via-emerald-500/5 to-transparent" />
                <SummaryCard label="المصروف الفعلي" value={formatEGP(totalExpenses)} accent="from-pink-500/20 via-pink-500/5 to-transparent" />
                <SummaryCard label="الرصيد المتاح" value={formatEGP(availableBalance)} accent="from-purple-500/20 via-purple-500/5 to-transparent" />
              </div>

              <div className="grid lg:grid-cols-5 gap-4 mb-6">
                <div className="lg:col-span-2 rounded-[26px] bg-gradient-to-br from-slate-900/90 to-slate-800/80 border border-white/10 p-5 shadow-2xl shadow-slate-950/20">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-medium text-slate-200">إضافة دخل سريع</h2>
                    <div className="h-9 w-9 rounded-xl bg-indigo-500/15 flex items-center justify-center"><Plus size={18} className="text-indigo-300" /></div>
                  </div>
                  <input type="number" value={quickIncome} onChange={(e) => setQuickIncome(e.target.value)} placeholder="دخل اليوم" className="w-full bg-slate-950/60 border border-white/10 rounded-2xl px-4 py-3 text-lg outline-none focus:border-indigo-400/60 transition-colors placeholder:text-slate-600 shadow-inner shadow-slate-950/30" />

                  {preview && (
                    <div className="mt-4 space-y-2">
                      {preview.map((c) => (
                        <div key={c.id} className="flex items-center justify-between text-sm rounded-xl bg-white/[0.03] px-3 py-2">
                          <span className="flex items-center gap-2 text-slate-300">
                            <span className="h-2 w-2 rounded-full" style={{ background: c.color }} />
                            {c.name} ({c.percentage}%)
                          </span>
                          <span className="font-medium text-slate-100">{formatEGP(c.amount)}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <button disabled={!preview} onClick={saveIncome} className="w-full mt-5 py-2.5 rounded-2xl bg-gradient-to-l from-indigo-500 to-emerald-400 text-slate-900 font-medium disabled:opacity-30 disabled:cursor-not-allowed transition-opacity shadow-lg shadow-indigo-500/30">
                    حفظ اليومية
                  </button>
                </div>

                <div className="lg:col-span-3 rounded-[26px] bg-gradient-to-br from-slate-900/90 to-slate-800/80 border border-white/10 p-5 shadow-2xl shadow-slate-950/20">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="font-medium text-slate-200">توزيع الدخل</h2>
                    <span className="text-xs rounded-full bg-white/5 px-2 py-1 text-slate-400">{categories.length} أسهم</span>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    <div style={{ width: 180, height: 180 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={donutData} dataKey="value" innerRadius={52} outerRadius={82} paddingAngle={4} stroke="rgba(15, 23, 42, 0.8)" strokeWidth={4}>
                            {donutData.map((d, i) => (
                              <Cell key={i} fill={d.color} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={{ background: "#111827", border: "none", borderRadius: 14, fontSize: 12 }} formatter={(v) => `${v}%`} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="flex-1 w-full grid grid-cols-2 gap-3">
                      {categories.map((c) => (
                        <div key={c.id} className="flex items-center gap-2 text-sm rounded-xl bg-white/[0.03] px-2.5 py-2.5">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />
                          <span className="text-slate-300">{c.name}</span>
                          <span className="text-slate-500 ms-auto">{c.percentage}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <h2 className="font-medium text-slate-200 mb-3 px-1">المحافظ</h2>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
                {categories.map((c) => {
                  const w = walletBalances.find((x) => x.id === c.id);
                  const Icon = c.icon;
                  return (
                    <div key={c.id} className="rounded-[24px] bg-gradient-to-br from-slate-900/90 to-slate-800/80 border border-white/10 p-4 shadow-xl shadow-slate-950/20">
                      <div className="flex items-center justify-between mb-3">
                        <div className="h-10 w-10 rounded-2xl flex items-center justify-center" style={{ background: `${c.color}22`, color: c.color }}>
                          <Icon size={18} />
                        </div>
                        <span className="text-[10px] text-slate-400 bg-white/5 px-2 py-1 rounded-full">{c.percentage}%</span>
                      </div>
                      <div className="text-slate-400 text-xs mb-1">{c.name}</div>
                      <div className="font-semibold text-lg">{formatEGP(w?.balance ?? 0)}</div>
                      {w.target && (
                        <div className="mt-3">
                          <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                            <div className="h-full rounded-full" style={{ width: `${Math.min(100, (w.balance / w.target) * 100)}%`, background: c.color }} />
                          </div>
                          <div className="text-[11px] text-slate-500 mt-1">{formatEGP(w.balance)} / {formatEGP(w.target)}</div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="grid lg:grid-cols-5 gap-4">
                <div className="lg:col-span-2 rounded-[26px] bg-gradient-to-br from-slate-900/90 to-slate-800/80 border border-white/10 p-5 shadow-xl shadow-slate-950/20">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-medium text-slate-200">هدف الشهر</h2>
                    <div className="rounded-full bg-indigo-500/10 px-2 py-1 text-[10px] text-indigo-300">{progressPct}%</div>
                  </div>
                  <div className="flex items-baseline justify-between mb-2">
                    <span className="text-2xl font-semibold">{progressPct}%</span>
                    <span className="text-sm text-slate-500">{formatEGP(monthIncome)} / {formatEGP(monthlyTarget)}</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-l from-indigo-500 via-blue-500 to-emerald-400" style={{ width: `${progressPct}%` }} />
                  </div>
                </div>

                <div className="lg:col-span-3 rounded-[26px] bg-gradient-to-br from-slate-900/90 to-slate-800/80 border border-white/10 p-5 shadow-xl shadow-slate-950/20">
                  <h2 className="font-medium text-slate-200 mb-3">النشاط الأخير</h2>
                  <div className="space-y-3">
                    {activity.map((a) => (
                      <div key={a.id} className="flex items-center justify-between text-sm rounded-xl bg-white/[0.03] px-3 py-2.5">
                        <div>
                          <div className="text-slate-200">{a.label}</div>
                          <div className="text-xs text-slate-500">{a.when}</div>
                        </div>
                        <span className={a.amount > 0 ? "text-emerald-400" : "text-slate-300"}>
                          {a.amount > 0 ? "+" : ""}
                          {formatEGP(Math.abs(a.amount))}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <SectionPage activeNav={activeNav} walletBalances={walletBalances} updateWalletBalance={updateWalletBalance} cashBalance={cashBalance} updateCashBalance={updateCashBalance} bankAccounts={bankAccounts} debts={debts} openBankAccountModal={openBankAccountModal} deleteBankAccount={deleteBankAccount} openTransferModal={openTransferModal} openFundsModal={openFundsModal} openDebtModal={openDebtModal} openWalletDetails={openWalletDetails} setOpenWalletDetails={setOpenWalletDetails} monthIncome={monthIncome} todayIncome={todayIncome} monthlyTarget={monthlyTarget} setMonthlyTarget={setMonthlyTarget} activity={activity} totalExpenses={totalExpenses} addExpense={addExpense} updateExpenseRecord={updateExpenseRecord} showToast={showToast} clearAllData={clearAllData} categories={categories} updateCategory={updateCategory} saveCategorySettings={saveCategorySettings} categoryTotal={categoryTotal} addCustomCategory={addCustomCategory} deleteCustomCategory={deleteCustomCategory} walletNameDraft={walletNameDraft} setWalletNameDraft={setWalletNameDraft} walletPercentageDraft={walletPercentageDraft} setWalletPercentageDraft={setWalletPercentageDraft} printReport={printReport} handleLogout={handleLogout} securityConfigured={securityConfigured} setSecuritySetupOpen={setSecuritySetupOpen} calendarEvents={calendarEvents} calendarLoading={calendarLoading} calendarError={calendarError} loadGoogleCalendarEvents={loadGoogleCalendarEvents} openGoogleCalendarEvent={openGoogleCalendarEvent} googleAccessToken={googleAccessToken} handleGoogleLogin={handleGoogleLogin} />
          )}
        </main>
      </div>

      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-slate-950/90 backdrop-blur border-t border-white/10 px-2 py-2">
        <div className="flex items-center justify-between relative">
          {nav.slice(0, 2).map(({ icon: Icon, label }) => (
            <NavButton key={label} icon={Icon} label={label} active={activeNav === label} onClick={() => setActiveNav(label)} />
          ))}
          <NavButton icon={CreditCard} label="البنك" active={activeNav === "البنك"} onClick={() => setActiveNav("البنك")} />
          <button onClick={addExpense} aria-label="إضافة مصروف" className="h-12 w-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-emerald-400 flex items-center justify-center text-slate-900 -mt-6 shadow-lg shadow-indigo-500/30">
            <Plus size={22} />
          </button>
          {nav.slice(3, 6).map(({ icon: Icon, label }) => (
            <NavButton key={label} icon={Icon} label={label} active={activeNav === label} onClick={() => setActiveNav(label)} />
          ))}
        </div>
      </nav>

      {updateInfo && (
        <div className="fixed top-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 rounded-2xl border border-indigo-400/30 bg-slate-900/95 p-4 shadow-2xl backdrop-blur">
          <div className="flex items-center gap-3">
            <RefreshCw size={20} className="text-indigo-300" />
            <div className="flex-1">
              <div className="text-sm font-semibold">تحديث جديد متاح ({updateInfo.latestVersion})</div>
              <div className="text-xs text-slate-400">{updateInfo.message || "يتوفر إصدار أحدث من Money Split."}</div>
            </div>
            <button type="button" onClick={downloadUpdate} className="rounded-xl bg-indigo-500 px-3 py-2 text-xs font-medium text-white">تنزيل التحديث</button>
          </div>
        </div>
      )}

      <div className="fixed bottom-24 md:bottom-6 left-4 z-30 flex flex-col items-end gap-2">
        {assistantOpen && (
          <div className="w-[min(92vw,360px)] rounded-[24px] border border-white/10 bg-slate-900/95 p-4 shadow-2xl backdrop-blur">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex gap-2">
                <button type="button" onClick={() => setAssistantMode("chat")} className={`rounded-xl px-3 py-2 text-xs ${assistantMode === "chat" ? "bg-indigo-500 text-white" : "bg-white/5 text-slate-400"}`}><MessageCircle size={14} className="inline ms-1" />الشات بوت</button>
                <button type="button" onClick={() => setAssistantMode("calculator")} className={`rounded-xl px-3 py-2 text-xs ${assistantMode === "calculator" ? "bg-indigo-500 text-white" : "bg-white/5 text-slate-400"}`}><Calculator size={14} className="inline ms-1" />الحاسبة</button>
              </div>
              <button type="button" onClick={() => setAssistantOpen(false)} aria-label="إغلاق"><X size={18} className="text-slate-500" /></button>
            </div>
            {assistantMode === "chat" ? (
              <div>
                <div className="mb-3 rounded-2xl bg-white/5 p-3 text-sm text-slate-200">{assistantAnswer}</div>
                <div className="flex gap-2">
                  <input value={assistantQuestion} onChange={(event) => setAssistantQuestion(event.target.value)} onKeyDown={(event) => event.key === "Enter" && askAssistant()} placeholder="اسأل عن رصيدك أو مصروفاتك..." className="min-w-0 flex-1 rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2 text-sm outline-none" />
                  <button type="button" onClick={askAssistant} className="rounded-xl bg-indigo-500 px-3 text-sm text-white">إرسال</button>
                </div>
              </div>
            ) : (
              <div>
                <input value={calculatorValue} onChange={(event) => setCalculatorValue(event.target.value)} onKeyDown={(event) => event.key === "Enter" && calculate()} placeholder="مثال: 1250 * 0.15" className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 py-3 text-lg outline-none" />
                <button type="button" onClick={calculate} className="mt-3 w-full rounded-xl bg-emerald-400 py-2 text-sm font-medium text-slate-950">احسب</button>
              </div>
            )}
          </div>
        )}
        <button type="button" onClick={() => setAssistantOpen((open) => !open)} aria-label="فتح الشات بوت والحاسبة" className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-emerald-400 text-slate-950 shadow-xl">
          {assistantOpen ? <X size={22} /> : <MessageCircle size={22} />}
        </button>
      </div>

      {toast && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-xl bg-emerald-400 text-slate-950 px-4 py-3 text-sm font-medium shadow-xl">
          {toast}
        </div>
      )}

      {securitySetupOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm">
          <form onSubmit={saveSecuritySetup} className="w-full max-w-md rounded-[28px] border border-white/10 bg-slate-900 p-5 shadow-2xl">
            <div className="flex items-center gap-3">
              <ShieldCheck size={24} className="text-indigo-300" />
              <div><h2 className="text-lg font-semibold">تفعيل الحماية الشخصية</h2><p className="text-xs text-slate-500">سيُطلب الرقم السري عند فتح التطبيق أو تعديل البيانات.</p></div>
            </div>
            <input value={securitySetupCode} onChange={(event) => setSecuritySetupCode(event.target.value)} inputMode="numeric" pattern="[0-9]{4,8}" required placeholder="رقم سرى من 4 إلى 8 أرقام" className="mt-5 w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-3 text-lg outline-none" />
            {securityError && <div className="mt-3 text-xs text-rose-300">{securityError}</div>}
            <button type="submit" className="mt-4 w-full rounded-2xl bg-indigo-500 py-3 text-sm font-medium text-white">حفظ الرقم السري</button>
            <button type="button" onClick={registerBiometric} className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 py-3 text-sm text-emerald-200"><Fingerprint size={18} /> تسجيل البصمة لهذا الجهاز</button>
          </form>
        </div>
      )}

      {securityModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[28px] border border-white/10 bg-slate-900 p-5 shadow-2xl">
            <div className="flex items-center gap-3">
              <ShieldCheck size={24} className="text-indigo-300" />
              <div><h2 className="text-lg font-semibold">التحقق الشخصى</h2><p className="text-xs text-slate-500">أدخل الرقم السري أو استخدم البصمة.</p></div>
            </div>
            <input value={securityCodeDraft} onChange={(event) => setSecurityCodeDraft(event.target.value)} inputMode="numeric" type="password" placeholder="الرقم السري" className="mt-5 w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-3 text-lg outline-none" />
            {securityError && <div className="mt-3 text-xs text-rose-300">{securityError}</div>}
            <button type="button" onClick={verifySerial} className="mt-4 w-full rounded-2xl bg-indigo-500 py-3 text-sm font-medium text-white">تحقق بالرقم السري</button>
            <button type="button" onClick={verifyBiometric} className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 py-3 text-sm text-emerald-200"><Fingerprint size={18} /> التحقق بالبصمة</button>
          </div>
        </div>
      )}

      {fundsModalOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <form onSubmit={submitFunds} className="w-full max-w-md rounded-[28px] border border-white/10 bg-slate-900 p-5 shadow-2xl">
            <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">إضافة رصيد</h2><button type="button" onClick={() => setFundsModalOpen(false)}><X size={18} /></button></div>
            <select value={fundsSourceKey} onChange={(event) => setFundsSourceKey(event.target.value)} required className="mt-5 w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-3 text-sm">
              {categories.map((category) => <option key={`category-${category.id}`} value={`category:${category.id}`}>{category.name}</option>)}
              {bankAccounts.map((account) => <option key={`bank-${account.id}`} value={`bank:${account.id}`}>{account.bankName} •••• {account.lastFour}</option>)}
            </select>
            <input type="number" min="0.01" step="0.01" required value={fundsAmount} onChange={(event) => setFundsAmount(event.target.value)} placeholder="المبلغ المراد إضافته" className="mt-3 w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-3 text-lg" />
            <button type="submit" className="mt-5 w-full rounded-2xl bg-emerald-400 py-3 text-sm font-semibold text-slate-950">إضافة الرصيد</button>
          </form>
        </div>
      )}

      {debtModalOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <form onSubmit={submitDebt} className="w-full max-w-md rounded-[28px] border border-white/10 bg-slate-900 p-5 shadow-2xl">
            <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">تسجيل دين</h2><button type="button" onClick={() => setDebtModalOpen(false)}><X size={18} /></button></div>
            <select value={debtSourceKey} onChange={(event) => setDebtSourceKey(event.target.value)} required className="mt-5 w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-3 text-sm">
              {categories.map((category) => <option key={`category-${category.id}`} value={`category:${category.id}`}>{category.name}</option>)}
              {bankAccounts.map((account) => <option key={`bank-${account.id}`} value={`bank:${account.id}`}>{account.bankName} •••• {account.lastFour}</option>)}
            </select>
            <input type="number" min="0.01" step="0.01" required value={debtAmount} onChange={(event) => setDebtAmount(event.target.value)} placeholder="قيمة الدين" className="mt-3 w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-3 text-lg" />
            <input value={debtLabel} onChange={(event) => setDebtLabel(event.target.value)} placeholder="وصف الدين أو جهة الدين" className="mt-3 w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-3 text-sm" />
            <input type="date" value={debtDueDate} onChange={(event) => setDebtDueDate(event.target.value)} className="mt-3 w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-3 text-sm" />
            <button type="submit" className="mt-5 w-full rounded-2xl bg-rose-400 py-3 text-sm font-semibold text-slate-950">تسجيل الدين</button>
          </form>
        </div>
      )}

      {expenseModalOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <form onSubmit={submitExpense} className="w-full max-w-md rounded-[28px] border border-white/10 bg-slate-900 p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-semibold">تسجيل مصروف</h2>
                <p className="text-xs text-slate-500 mt-1">سيتم خصم القيمة من المحفظة المختارة</p>
              </div>
              <button type="button" onClick={closeExpense} aria-label="إغلاق" className="rounded-xl p-2 text-slate-400 hover:bg-white/10"><X size={18} /></button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs text-slate-500 mb-2">مصدر المصروف</label>
                <select value={expenseSourceKey} onChange={(event) => setExpenseSourceKey(event.target.value)} className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-3 text-sm text-slate-100 outline-none focus:border-indigo-400/60">
                  {categories.map((category) => (
                    <option key={`category-${category.id}`} value={`category:${category.id}`}>{category.name} — {formatEGP(walletBalances.find((wallet) => wallet.id === category.id)?.balance ?? 0)}</option>
                  ))}
                  {bankAccounts.map((account) => (
                    <option key={`bank-${account.id}`} value={`bank:${account.id}`}>{account.bankName} •••• {account.lastFour} — {formatEGP(account.balance)}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-500 mb-2">قيمة المصروف (ج.م)</label>
                <input type="number" min="0.01" step="0.01" required value={expenseAmount} onChange={(event) => setExpenseAmount(event.target.value)} className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-3 text-lg outline-none focus:border-indigo-400/60" />
              </div>

              <div>
                <label className="block text-xs text-slate-500 mb-2">وصف المصروف</label>
                <input value={expenseLabel} onChange={(event) => setExpenseLabel(event.target.value)} placeholder="مثال: فاتورة كهرباء" className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-3 text-sm outline-none focus:border-indigo-400/60" />
              </div>
            </div>

            <button type="submit" className="mt-5 w-full rounded-2xl bg-gradient-to-l from-indigo-500 to-emerald-400 px-4 py-3 text-sm font-semibold text-slate-950">
              خصم وتسجيل المصروف
            </button>
          </form>
        </div>
      )}

      {bankModalOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <form onSubmit={submitBankAccount} className="w-full max-w-md rounded-[28px] border border-white/10 bg-slate-900 p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-semibold">{editingBankId ? "تعديل الحساب البنكي" : "إضافة حساب بنكي"}</h2>
                <p className="text-xs text-slate-500 mt-1">أدخل بيانات البطاقة والرصيد المتاح حالياً</p>
              </div>
              <button type="button" onClick={closeBankAccountModal} aria-label="إغلاق" className="rounded-xl p-2 text-slate-400 hover:bg-white/10"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <input
                value={bankNameDraft}
                onChange={(event) => setBankNameDraft(event.target.value)}
                list="global-bank-list"
                required
                placeholder="ابحث أو اكتب اسم البنك"
                autoComplete="organization"
                className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-3 text-sm outline-none focus:border-indigo-400/60"
              />
              <datalist id="global-bank-list">
                {globalBanks.map((bank) => <option key={bank} value={bank} />)}
              </datalist>
              <input value={cardNameDraft} onChange={(event) => setCardNameDraft(event.target.value)} required placeholder="اسم البطاقة أو الحساب" className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-3 text-sm outline-none focus:border-indigo-400/60" />
              <select value={cardTypeDraft} onChange={(event) => setCardTypeDraft(event.target.value)} required className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-3 text-sm outline-none focus:border-indigo-400/60">
                {cardTypes.map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
              <input value={cardLastFourDraft} onChange={(event) => setCardLastFourDraft(event.target.value)} required inputMode="numeric" maxLength="4" placeholder="آخر 4 أرقام" className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-3 text-sm outline-none focus:border-indigo-400/60" />
              <p className="text-xs text-slate-500">الرصيد يُضاف من زر "إضافة رصيد" ولا يُعدّل من بيانات البطاقة.</p>
            </div>
            <button type="submit" className="mt-5 w-full rounded-2xl bg-gradient-to-l from-indigo-500 to-emerald-400 px-4 py-3 text-sm font-semibold text-slate-950">
              {editingBankId ? "حفظ التعديلات" : "إضافة البطاقة"}
            </button>
          </form>
        </div>
      )}

      {transferModalOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <form onSubmit={submitTransfer} className="w-full max-w-md rounded-[28px] border border-white/10 bg-slate-900 p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-semibold">تحويل نقدي إلى البنك</h2>
                <p className="text-xs text-slate-500 mt-1">الرصيد النقدي المتاح: {formatEGP(cashBalance)}</p>
              </div>
              <button type="button" onClick={closeTransferModal} aria-label="إغلاق" className="rounded-xl p-2 text-slate-400 hover:bg-white/10"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <select value={transferBankId} onChange={(event) => setTransferBankId(event.target.value)} required className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-3 text-sm outline-none focus:border-indigo-400/60">
                {bankAccounts.map((account) => (
                  <option key={account.id} value={account.id}>{account.bankName} •••• {account.lastFour}</option>
                ))}
              </select>
              <input type="number" min="0.01" step="0.01" required value={transferAmount} onChange={(event) => setTransferAmount(event.target.value)} placeholder="المبلغ المراد تحويله" className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-3 text-lg outline-none focus:border-indigo-400/60" />
            </div>
            <button type="submit" className="mt-5 w-full rounded-2xl bg-gradient-to-l from-indigo-500 to-emerald-400 px-4 py-3 text-sm font-semibold text-slate-950">
              تأكيد التحويل
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function SectionPage({ activeNav, walletBalances, updateWalletBalance, cashBalance, updateCashBalance, bankAccounts, debts, openBankAccountModal, deleteBankAccount, openTransferModal, openFundsModal, openDebtModal, openWalletDetails, setOpenWalletDetails, monthIncome, todayIncome, monthlyTarget, setMonthlyTarget, activity, totalExpenses, addExpense, updateExpenseRecord, showToast, clearAllData, categories, updateCategory, saveCategorySettings, categoryTotal, addCustomCategory, deleteCustomCategory, walletNameDraft, setWalletNameDraft, walletPercentageDraft, setWalletPercentageDraft, printReport, handleLogout, securityConfigured, setSecuritySetupOpen, calendarEvents, calendarLoading, calendarError, loadGoogleCalendarEvents, openGoogleCalendarEvent, googleAccessToken, handleGoogleLogin }) {
  if (activeNav === "البنك") {
    return (
      <BankPage
        cashBalance={cashBalance}
        updateCashBalance={updateCashBalance}
        bankAccounts={bankAccounts}
        debts={debts}
        openBankAccountModal={openBankAccountModal}
        deleteBankAccount={deleteBankAccount}
        openTransferModal={openTransferModal}
        openFundsModal={openFundsModal}
        openDebtModal={openDebtModal}
        addExpense={addExpense}
      />
    );
  }

  if (activeNav === "المحافظ") {
    return (
      <div className="space-y-4">
        <PageTitle
          icon={Wallet}
          title="المحافظ"
          subtitle="اضغط على المحفظة لعرض التفاصيل، أو سجّل مصروفًا أو رصيدًا جديدًا."
          action={
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => openFundsModal()} className="flex items-center gap-2 rounded-2xl bg-emerald-400 px-4 py-2.5 text-sm font-medium text-slate-950"><Plus size={16} /> إضافة رصيد</button>
              <button type="button" onClick={() => openDebtModal()} className="flex items-center gap-2 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300"><BadgeDollarSign size={16} /> تسجيل دين</button>
            </div>
          }
        />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {categories.map((category) => {
            const wallet = walletBalances.find((item) => item.id === category.id);
            const Icon = category.icon;
            const detailsOpen = openWalletDetails === category.id;
            const debtTotal = debts.filter((debt) => debt.sourceKey === `category:${category.id}`).reduce((sum, debt) => sum + Number(debt.amount || 0), 0);
            return (
              <div key={category.id} className="rounded-2xl bg-white/[0.04] border border-white/5 p-5">
                <button type="button" onClick={() => setOpenWalletDetails(detailsOpen ? "" : category.id)} className="w-full text-right">
                  <div className="flex items-center justify-between">
                    <div className="h-10 w-10 rounded-xl flex items-center justify-center" style={{ background: `${category.color}22`, color: category.color }}><Icon size={20} /></div>
                    <ChevronDown size={18} className={`text-slate-500 transition ${detailsOpen ? "rotate-180" : ""}`} />
                  </div>
                  <div className="mt-4 text-lg font-semibold">{category.name}</div>
                  {debtTotal > 0 && <div className="mt-2 inline-flex rounded-full bg-rose-500/10 px-2 py-1 text-xs text-rose-300">دين {formatEGP(debtTotal)}</div>}
                </button>
                {detailsOpen && (
                  <div className="mt-4 border-t border-white/10 pt-4">
                    <div className="text-xs text-slate-500">الرصيد المتاح</div>
                    <div className="mt-1 text-xl font-semibold text-emerald-300">{formatEGP(wallet?.balance ?? 0)}</div>
                    <div className="mt-3 text-xs text-slate-500">نسبة توزيع الدخل: {category.percentage}%</div>
                    <button type="button" onClick={() => openFundsModal(`category:${category.id}`)} className="mt-4 w-full rounded-xl bg-emerald-400/15 py-2 text-sm text-emerald-200"><Plus size={15} className="inline ms-1" /> إضافة رصيد</button>
                    <button type="button" onClick={() => addExpense("category", category.id)} className="mt-2 w-full rounded-xl bg-white/5 py-2 text-sm text-slate-300"><ArrowDownRight size={15} className="inline ms-1" /> تسجيل مصروف</button>
                    <button type="button" onClick={() => openDebtModal(`category:${category.id}`)} className="mt-2 w-full rounded-xl border border-rose-400/20 bg-rose-500/10 py-2 text-sm text-rose-300"><BadgeDollarSign size={15} className="inline ms-1" /> تسجيل دين</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (activeNav === "التقارير") {
    return (
      <div className="report-print-area space-y-4">
        <PageTitle
          icon={FileBarChart}
          title="التقارير"
          subtitle="ملخص واضح للدخل والمصروفات"
          action={
            <button type="button" onClick={printReport} className="print-button flex items-center gap-2 rounded-2xl bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white">
              <Printer size={16} /> طباعة التقرير
            </button>
          }
        />
        <div className="grid sm:grid-cols-3 gap-4">
          <MetricCard label="إجمالي الدخل" value={formatEGP(monthIncome)} color="text-emerald-400" icon={ArrowUpRight} />
          <MetricCard label="إجمالي المصروفات" value={formatEGP(totalExpenses)} color="text-pink-400" icon={ArrowDownRight} />
          <MetricCard label="نسبة تحقيق الهدف" value={`${monthlyTarget > 0 ? Math.min(100, Math.round((monthIncome / monthlyTarget) * 100)) : 0}%`} color="text-indigo-400" icon={Check} />
        </div>
        <div className="rounded-2xl bg-white/[0.04] border border-white/5 p-5">
          <h2 className="font-medium text-slate-200 mb-4">آخر العمليات</h2>
          <ActivityList activity={activity} />
        </div>
      </div>
    );
  }

  if (activeNav === "التقويم") {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstWeekDay = new Date(year, month, 1).getDay();
    const days = Array.from({ length: daysInMonth }, (_, index) => index + 1);
    const monthName = now.toLocaleDateString("ar-EG", { month: "long", year: "numeric" });
    return (
      <div className="space-y-4">
        <PageTitle icon={CalendarDays} title="التقويم" subtitle="تقويم Google مرتبط بسجل الدخل والمصروفات" />
        <div className="rounded-2xl bg-white/[0.04] border border-white/5 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <h2 className="font-medium">{monthName}</h2>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={googleAccessToken ? loadGoogleCalendarEvents : handleGoogleLogin} className="rounded-xl bg-indigo-500 px-3 py-2 text-xs text-white">{calendarLoading ? "جاري التحميل..." : googleAccessToken ? "تحميل أحداث Google" : "ربط تقويم Google"}</button>
              <button type="button" onClick={openGoogleCalendarEvent} className="rounded-xl border border-indigo-400/30 bg-indigo-500/10 px-3 py-2 text-xs text-indigo-200">إضافة حدث إلى Google</button>
            </div>
          </div>
          {calendarError && <div className="mb-4 rounded-xl border border-rose-400/20 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">{calendarError}</div>}
          <div className="mb-4 text-sm text-slate-400">دخل اليوم: <span className="text-emerald-300">{formatEGP(todayIncome)}</span> — دخل الشهر: <span className="text-indigo-300">{formatEGP(monthIncome)}</span></div>
          <div className="grid grid-cols-7 gap-2 text-center text-xs text-slate-500 mb-2">{["أحد", "اثن", "ثلا", "أرب", "خمي", "جمع", "سبت"].map((day) => <span key={day}>{day}</span>)}</div>
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: firstWeekDay }, (_, index) => <div key={`empty-${index}`} />)}
            {days.map((day) => <div key={day} className={`min-h-12 rounded-xl border p-2 text-sm ${day === now.getDate() ? "border-indigo-400 bg-indigo-500/20 text-white" : "border-white/5 text-slate-400"}`}><span>{day}</span>{day === now.getDate() && <span className="block mt-1 h-1 w-1 rounded-full bg-emerald-400" />}</div>)}
          </div>
        </div>
        {calendarEvents.length > 0 && (
          <div className="rounded-2xl bg-white/[0.04] border border-white/5 p-5">
            <h2 className="font-medium mb-3">أحداث تقويم Google القادمة</h2>
            <div className="space-y-2">
              {calendarEvents.slice(0, 8).map((event) => (
                <div key={event.id} className="rounded-xl bg-white/[0.03] px-3 py-2 text-sm">
                  <div>{event.summary || "حدث بدون عنوان"}</div>
                  <div className="text-xs text-slate-500">{new Date(event.start?.dateTime || event.start?.date || Date.now()).toLocaleString("ar-EG")}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageTitle icon={Settings} title="الإعدادات" subtitle="خصص هدفك الشهري ونسب توزيع الدخل" />
      <div className="rounded-[28px] bg-gradient-to-br from-slate-900/90 to-slate-800/80 border border-white/10 p-5 space-y-5 shadow-2xl shadow-slate-950/20">
        <div className="rounded-2xl bg-slate-950/40 border border-white/10 p-4">
          <label className="text-sm text-slate-300 block mb-2">الهدف الشهري</label>
          <div className="flex gap-3">
            <input type="number" min="0" step="0.01" value={monthlyTarget} onChange={(event) => setMonthlyTarget(roundMoney(Number(event.target.value) || 0))} className="flex-1 bg-slate-900/70 border border-white/10 rounded-2xl px-4 py-3 outline-none focus:border-indigo-400/60" />
            <button onClick={() => showToast("تم حفظ الهدف الشهري")} className="flex items-center gap-2 rounded-2xl bg-gradient-to-l from-indigo-500 to-blue-400 px-4 py-2 text-sm text-white shadow-lg shadow-indigo-500/30"><Save size={16} /> حفظ</button>
          </div>
        </div>

        <div className="rounded-2xl bg-slate-950/40 border border-white/10 p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm text-slate-300">تعديل الأقسام والنسب</h2>
            <span className={`text-xs rounded-full px-2 py-1 ${categoryTotal > 100 ? "text-rose-300 bg-rose-500/10" : "text-emerald-300 bg-emerald-500/10"}`}>{categoryTotal}% من المجموع</span>
          </div>

          <div className="space-y-3">
            {categories.map((category) => (
              <div key={category.id} className="grid grid-cols-1 sm:grid-cols-[1.4fr_0.8fr_auto_auto] gap-3 rounded-2xl bg-white/[0.03] px-4 py-3 border border-white/5">
                <input value={category.name} onChange={(event) => updateCategory(category.id, "name", event.target.value)} className="bg-slate-900/60 border border-white/10 rounded-xl px-3 py-2 text-sm text-slate-100 outline-none focus:border-indigo-400/60" placeholder="اسم القسم" />
                <div className="flex items-center gap-2">
                  <input type="number" min="0" max="100" value={category.percentage} onChange={(event) => updateCategory(category.id, "percentage", event.target.value)} className="w-full bg-slate-900/60 border border-white/10 rounded-xl px-3 py-2 text-sm text-slate-100 outline-none focus:border-indigo-400/60" placeholder="%" />
                  <span className="text-slate-500 text-sm">%</span>
                </div>
                <input type="color" value={category.color} onChange={(event) => updateCategory(category.id, "color", event.target.value)} aria-label={`لون ${category.name}`} className="h-10 w-10 cursor-pointer rounded-xl border border-white/10 bg-transparent p-1" />
                <button type="button" onClick={() => deleteCustomCategory(category.id)} aria-label={`حذف ${category.name}`} className="flex items-center justify-center rounded-xl border border-rose-400/20 bg-rose-500/10 px-3 py-2 text-rose-300 hover:bg-rose-500/20">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button onClick={() => addCustomCategory()} className="flex items-center gap-2 rounded-2xl border border-indigo-400/30 bg-indigo-500/10 px-4 py-2.5 text-sm text-indigo-200"><Plus size={16} /> إضافة قسم جديد</button>
            <button onClick={saveCategorySettings} className="flex items-center gap-2 rounded-2xl bg-gradient-to-l from-emerald-400 to-teal-300 px-4 py-2.5 text-sm text-slate-950 font-medium shadow-lg shadow-emerald-500/20"><Save size={16} /> تطبيق التغييرات</button>
          </div>
        </div>

        <div className="rounded-2xl bg-slate-950/40 border border-white/10 p-4">
          <h2 className="text-sm text-slate-300 mb-3">تعديل المصروفات المسجلة</h2>
          <p className="text-xs text-slate-500 mb-3">يمكن تعديل قيمة المصروف من هذه الصفحة فقط، وتُحدّث قيمة الرصيد تلقائيًا.</p>
          <div className="space-y-2">
            {activity.filter((item) => item.type === "expense").slice(0, 10).map((item) => (
              <div key={item.id} className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl bg-white/[0.03] px-3 py-3">
                <div className="flex-1 text-sm text-slate-300">{item.label}</div>
                <input key={`${item.id}-${Math.abs(item.amount)}`} type="number" min="0.01" step="0.01" defaultValue={Math.abs(item.amount)} onBlur={(event) => updateExpenseRecord(item.id, event.target.value)} className="w-32 rounded-xl border border-white/10 bg-slate-900/60 px-3 py-2 text-sm" />
                <span className="text-xs text-slate-500">ج.م</span>
              </div>
            ))}
            {!activity.some((item) => item.type === "expense") && <div className="text-xs text-slate-500">لا توجد مصروفات مسجلة.</div>}
          </div>
        </div>

        <div className="border-t border-white/10 pt-5">
          <h2 className="text-sm text-slate-300 mb-2">الحماية وتسجيل الخروج</h2>
          <p className="text-xs text-slate-500 mb-3">{securityConfigured ? "الحماية بالرقم السري والبصمة مفعّلة." : "فعّل رقمًا سريًا وبصمة لحماية التعديلات وفتح التطبيق."}</p>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => setSecuritySetupOpen(true)} className="flex items-center gap-2 rounded-2xl border border-indigo-400/30 bg-indigo-500/10 px-4 py-2.5 text-sm text-indigo-200"><Fingerprint size={16} /> إعداد الحماية</button>
            <button type="button" onClick={handleLogout} className="flex items-center gap-2 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300"><LogOut size={16} /> تسجيل الخروج</button>
          </div>
        </div>

        <div className="border-t border-white/10 pt-5">
          <h2 className="text-sm text-slate-300 mb-2">إدارة البيانات</h2>
          <p className="text-xs text-slate-500 mb-3">يمسح الدخل والمصروفات والنشاط ويعيد القيم الافتراضية.</p>
          <button onClick={clearAllData} className="flex items-center gap-2 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300 hover:bg-rose-500/20"><Trash2 size={16} /> مسح جميع البيانات</button>
        </div>
      </div>
    </div>
  );
}

function BankPage({ cashBalance, updateCashBalance, bankAccounts, debts, openBankAccountModal, deleteBankAccount, openTransferModal, openFundsModal, openDebtModal, addExpense }) {
  return (
    <div className="space-y-4">
      <PageTitle icon={CreditCard} title="البنك" subtitle="أضف بطاقاتك البنكية وحدد الرصيد المتاح لكل بطاقة" />
      <div className="rounded-2xl bg-white/[0.04] border border-white/5 p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold">حساباتك البنكية</h2>
            <p className="text-xs text-slate-500 mt-1">اضغط على البطاقة لتعديل بياناتها ورصيدها</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => openFundsModal()} className="flex items-center gap-2 rounded-xl bg-emerald-400 px-3 py-2 text-sm font-medium text-slate-950"><Plus size={16} /> إضافة رصيد</button>
            <button type="button" onClick={() => openDebtModal()} className="flex items-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300"><BadgeDollarSign size={16} /> تسجيل دين</button>
            <button type="button" onClick={() => openBankAccountModal()} className="flex items-center gap-2 rounded-xl bg-indigo-500 px-3 py-2 text-sm font-medium text-white"><Plus size={16} /> إضافة بطاقة</button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="rounded-[24px] border border-emerald-400/20 bg-gradient-to-br from-emerald-500/15 to-slate-900/70 p-5">
            <div className="flex items-center justify-between">
              <div className="h-11 w-11 rounded-2xl bg-emerald-400/15 text-emerald-300 flex items-center justify-center"><Wallet size={20} /></div>
              <span className="text-xs text-emerald-300">نقدي</span>
            </div>
            <label className="mt-5 block text-xs text-slate-500">الرصيد النقدي (ج.م)</label>
            <input type="number" min="0" step="0.01" value={cashBalance} onChange={(event) => updateCashBalance(event.target.value)} className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2 text-lg font-semibold outline-none focus:border-emerald-400/60" />
            <button type="button" disabled={!bankAccounts.length} onClick={() => openTransferModal()} className="mt-4 w-full flex items-center justify-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-500/10 py-2 text-sm text-emerald-200 disabled:opacity-40">
              <ArrowRightLeft size={16} /> تحويل إلى حساب بنكي
            </button>
          </div>

          {bankAccounts.map((account) => {
            const debtTotal = debts.filter((debt) => debt.sourceKey === `bank:${account.id}`).reduce((sum, debt) => sum + Number(debt.amount || 0), 0);
            return (
            <div key={account.id} className="rounded-[24px] border border-indigo-400/20 bg-gradient-to-br from-indigo-500/20 via-slate-900/80 to-emerald-500/10 p-5">
              <button type="button" onClick={() => openBankAccountModal(account)} className="w-full text-right">
                <div className="flex items-center justify-between">
                  <div className="h-11 w-11 rounded-2xl bg-indigo-400/15 text-indigo-300 flex items-center justify-center"><CreditCard size={20} /></div>
                  <span className="text-xs text-slate-400">اضغط لتعديل بيانات البطاقة</span>
                </div>
                <div className="mt-5 text-sm text-slate-400">{account.bankName}</div>
                <div className="mt-1 text-lg font-semibold">{account.cardName}</div>
                <div className="mt-1 text-xs text-indigo-300">{account.cardType || "بطاقة خصم"}</div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-sm tracking-[0.24em] text-slate-300">•••• {account.lastFour}</span>
                  <span className="text-lg font-semibold text-emerald-300">{formatEGP(account.balance)}</span>
                </div>
                {debtTotal > 0 && <div className="mt-3 rounded-xl border border-rose-400/20 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">إشعار دين: {formatEGP(debtTotal)}</div>}
              </button>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => openFundsModal(`bank:${account.id}`)} className="flex items-center justify-center gap-2 rounded-xl bg-emerald-400/15 border border-emerald-400/20 py-2 text-sm text-emerald-200">
                  <Plus size={16} /> إضافة رصيد
                </button>
                <button type="button" onClick={() => addExpense("bank", account.id)} className="flex items-center justify-center gap-2 rounded-xl bg-white/5 border border-white/10 py-2 text-sm text-slate-300 hover:bg-white/10">
                  <ArrowDownRight size={16} /> مصروف
                </button>
                <button type="button" onClick={() => openDebtModal(`bank:${account.id}`)} className="flex items-center justify-center gap-2 rounded-xl border border-rose-400/20 bg-rose-500/10 py-2 text-sm text-rose-300 hover:bg-rose-500/20">
                  <BadgeDollarSign size={16} /> دين
                </button>
                <button type="button" onClick={() => deleteBankAccount(account.id)} className="flex items-center justify-center gap-2 rounded-xl border border-rose-400/20 bg-rose-500/10 py-2 text-sm text-rose-300 hover:bg-rose-500/20">
                  <Trash2 size={16} /> حذف
                </button>
              </div>
            </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function PageTitle({ icon: Icon, title, subtitle, action }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-emerald-500/10 text-indigo-400 flex items-center justify-center border border-indigo-400/20">
          <Icon size={21} />
        </div>
        <div>
          <h2 className="text-xl font-semibold">{title}</h2>
          <p className="text-sm text-slate-500 mt-1">{subtitle}</p>
        </div>
      </div>
      {action}
    </div>
  );
}

function MetricCard({ label, value, color, icon: Icon }) {
  return <div className="rounded-[24px] bg-gradient-to-br from-slate-900/90 to-slate-800/80 border border-white/10 p-5 shadow-xl shadow-slate-950/20"><Icon size={18} className={`${color} mb-4`} /><div className="text-sm text-slate-500">{label}</div><div className={`text-xl font-semibold mt-1 ${color}`}>{value}</div></div>;
}

function ActivityList({ activity }) {
  return <div className="space-y-3">{activity.slice(0, 8).map((item) => <div key={item.id} className="flex items-center justify-between rounded-2xl bg-white/[0.03] px-4 py-3 border border-white/5"><div><div className="text-sm text-slate-200">{item.label}</div><div className="text-xs text-slate-500 mt-1">{item.when}</div></div><span className={item.amount > 0 ? "text-emerald-400" : "text-slate-300"}>{item.amount > 0 ? "+" : "-"}{formatEGP(Math.abs(item.amount))}</span></div>)}</div>;
}

function SummaryCard({ label, value, accent }) {
  return (
    <div className={`rounded-[24px] border border-white/10 p-4 bg-gradient-to-br ${accent} bg-white/[0.04] shadow-xl shadow-slate-950/20 backdrop-blur-sm`}>
      <div className="text-slate-400 text-xs mb-2">{label}</div>
      <div className="text-lg sm:text-xl font-semibold text-white">{value}</div>
    </div>
  );
}

function NavButton({ icon: Icon, label, active, onClick }) {
  return (
    <button onClick={onClick} className={`flex flex-col items-center gap-1 px-3 py-1 text-[11px] ${active ? "text-indigo-400" : "text-slate-500"}`}>
      <Icon size={20} />
      {label}
    </button>
  );
}
