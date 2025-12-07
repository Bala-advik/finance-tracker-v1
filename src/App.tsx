import { useAuth } from "./contexts/AuthContext";
import AIAdvisor from "./components/AIAdvisor";
import AddTransactionModal from "./components/AddTransactionModal";
import BudgetView from "./components/BudgetView";
import Dashboard from "./components/Dashboard";
import TransactionList from "./components/TransactionList";
import type { Budgets, FinancialSummary, Transaction } from "./types";
import {
  LayoutDashboard,
  List,
  LogOut,
  MessageSquare,
  Moon,
  PieChart,
  Plus,
  Sun,
  Wallet,
} from "lucide-react";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  addTransaction,
  deleteTransaction,
  getBudgets,
  getTransactions,
  updateBudget,
} from "./services/firestoreService";

const App: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<
    "dashboard" | "transactions" | "advisor" | "budget"
  >("dashboard");
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budgets>({});
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [transactionToEdit, setTransactionToEdit] = useState<Transaction | null>(
    null
  );

  useEffect(() => {
    if (user) {
      const unsubscribe = getTransactions(user.uid, setTransactions);
      return () => unsubscribe();
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      getBudgets(user.uid).then(setBudgets);
    }
  }, [user]);

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const summary: FinancialSummary = transactions.reduce(
    (acc, t) => {
      if (t.type === "income") acc.totalIncome += t.amount;
      else acc.totalExpense += t.amount;
      acc.balance = acc.totalIncome - acc.totalExpense;
      return acc;
    },
    { totalIncome: 0, totalExpense: 0, balance: 0 }
  );

  const handleTransactionSubmit = (
    transactionData: Omit<Transaction, "id"> | Transaction
  ) => {
    if (!user) return;
    if ("id" in transactionData) {
      // Update transaction
      updateTransaction(user.uid, transactionData.id, transactionData);
    } else {
      // Add new transaction
      addTransaction(user.uid, transactionData);
    }
  };

  const handleDeleteTransaction = (id: string) => {
    if (!user) return;
    deleteTransaction(user.uid, id);
  };

  const handleUpdateBudget = (category: string, amount: number) => {
    if (!user) return;
    const newBudgets = {
      ...budgets,
      [category]: amount,
    };
    setBudgets(newBudgets);
    updateBudget(user.uid, newBudgets);
  };

  const handleOpenEditModal = (transaction: Transaction) => {
    setTransactionToEdit(transaction);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTransactionToEdit(null);
  };

  const handleLogout = async () => {
    if (window.confirm("Are you sure you want to log out?")) {
      try {
        await logout();
        navigate("/login");
      } catch (error) {
        console.error("Failed to log out", error);
      }
    }
  };

  return (
    <div className="min-h-screen bg-light dark:bg-dark text-slate-900 dark:text-slate-100 font-sans selection:bg-blue-500/30 transition-colors duration-300">
      <div className="relative flex min-h-screen">
        {/* Sidebar */}
        <aside className="hidden md:flex flex-col w-64 border-r border-slate-200 dark:border-dark-border bg-white/50 dark:bg-dark-card/50 backdrop-blur-xl fixed inset-y-0 z-20">
          <div className="p-6 flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
              <PieChart className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-cyan-600 dark:from-blue-400 dark:to-cyan-400">
              Expense Tracker
            </h1>
          </div>

          <div className="px-6 mb-2">
            <p className="text-xs text-slate-500 dark:text-dark-muted uppercase font-semibold tracking-wider">
              Welcome,
            </p>
            <p className="text-sm text-slate-900 dark:text-slate-200 font-medium truncate">
              {user ? user.email : "User"}
            </p>
          </div>

          <nav className="flex-1 px-4 space-y-2 mt-4">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                activeTab === "dashboard"
                  ? "bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 font-medium"
                  : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <LayoutDashboard className="w-5 h-5" />
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab("transactions")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                activeTab === "transactions"
                  ? "bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 font-medium"
                  : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <List className="w-5 h-5" />
              Transactions
            </button>
            <button
              onClick={() => setActiveTab("budget")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                activeTab === "budget"
                  ? "bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 font-medium"
                  : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <Wallet className="w-5 h-5" />
              Budgets
            </button>
            <button
              onClick={() => setActiveTab("advisor")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                activeTab === "advisor"
                  ? "bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 font-medium"
                  : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <MessageSquare className="w-5 h-5" />
              AI Advisor
            </button>
          </nav>

          <div className="p-4 border-t border-slate-200 dark:border-dark-border space-y-4">
            {/* Theme Toggle */}
            <div className="flex items-center justify-between px-2">
              <span className="text-sm text-slate-500 dark:text-slate-400">
                Theme
              </span>
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                {theme === "dark" ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </button>
            </div>

            <div className="bg-slate-100 dark:bg-slate-800/50 rounded-xl p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                Total Balance
              </p>
              <p className="text-xl font-bold text-slate-900 dark:text-white">
                ₹{summary.balance.toFixed(2)}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 text-slate-500 dark:text-slate-400 hover:text-rose-500 dark:hover:text-rose-400 text-sm transition-colors py-2"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 md:ml-64 p-4 md:p-8 pb-24 md:pb-8 w-full relative z-10">
          <header className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 capitalize">
              {activeTab === "advisor"
                ? "Financial Advisor"
                : activeTab === "budget"
                ? "Budget Planning"
                : activeTab}
            </h2>
            <div className="flex items-center gap-3">
              <button
                onClick={handleLogout}
                className="md:hidden p-2 rounded-lg bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border text-slate-600 dark:text-slate-300 hover:text-rose-500 dark:hover:text-rose-400"
              >
                <LogOut className="w-5 h-5" />
              </button>
              <button
                onClick={toggleTheme}
                className="md:hidden p-2 rounded-lg bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border text-slate-600 dark:text-slate-300"
              >
                {theme === "dark" ? (
                  <Sun className="w-5 h-5" />
                ) : (
                  <Moon className="w-5 h-5" />
                )}
              </button>
                          <button
                            onClick={() => {
                              setTransactionToEdit(null);
                              setIsModalOpen(true);
                            }}
                            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl font-medium shadow-lg shadow-blue-500/20 transition-all hover:scale-105 active:scale-95"
                          >
                            <Plus className="w-5 h-5" />
                            <span className="hidden sm:inline">Add Transaction</span>
                          </button>
                        </div>
                      </header>
              
                      <div className="min-h-[500px] max-w-7xl mx-auto">
                        {activeTab === "dashboard" && (
                          <Dashboard transactions={transactions} summary={summary} />
                        )}
                        {activeTab === "transactions" && (
                          <TransactionList
                            transactions={transactions}
                            onDelete={handleDeleteTransaction}
                            onEdit={handleOpenEditModal}
                          />
                        )}
                        {activeTab === "budget" && (
                          <BudgetView
                            transactions={transactions}
                            budgets={budgets}
                            onUpdateBudget={handleUpdateBudget}
                          />
                        )}
                        {activeTab === "advisor" && <AIAdvisor transactions={transactions} />}
                      </div>
                    </main>
              
                    {/* Mobile Navigation */}
                    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-dark-card/90 backdrop-blur-xl border-t border-slate-200 dark:border-dark-border p-2 z-30 flex justify-around">
                      <button
                        onClick={() => setActiveTab("dashboard")}
                        className={`p-3 rounded-xl flex flex-col items-center gap-1 ${
                          activeTab === "dashboard"
                            ? "text-blue-600 dark:text-blue-400"
                            : "text-slate-500 dark:text-slate-500"
                        }`}
                      >
                        <LayoutDashboard className="w-6 h-6" />
                        <span className="text-[10px]">Home</span>
                      </button>
                      <button
                        onClick={() => setActiveTab("transactions")}
                        className={`p-3 rounded-xl flex flex-col items-center gap-1 ${
                          activeTab === "transactions"
                            ? "text-blue-600 dark:text-blue-400"
                            : "text-slate-500 dark:text-slate-500"
                        }`}
                      >
                        <List className="w-6 h-6" />
                        <span className="text-[10px]">History</span>
                      </button>
                      <button
                        onClick={() => {
                          setTransactionToEdit(null);
                          setIsModalOpen(true);
                        }}
                        className="p-3 bg-blue-600 rounded-full -mt-8 shadow-lg shadow-blue-600/40 text-white border-4 border-slate-50 dark:border-dark"
                      >
                        <Plus className="w-6 h-6" />
                      </button>
                      <button
                        onClick={() => setActiveTab("budget")}
                        className={`p-3 rounded-xl flex flex-col items-center gap-1 ${
                          activeTab === "budget"
                            ? "text-blue-600 dark:text-blue-400"
                            : "text-slate-500 dark:text-slate-500"
                        }`}
                      >
                        <Wallet className="w-6 h-6" />
                        <span className="text-[10px]">Budget</span>
                      </button>
                      <button
                        onClick={() => setActiveTab("advisor")}
                        className={`p-3 rounded-xl flex flex-col items-center gap-1 ${
                          activeTab === "advisor"
                            ? "text-blue-600 dark:text-blue-400"
                            : "text-slate-500 dark:text-slate-500"
                        }`}
                      >
                        <MessageSquare className="w-6 h-6" />
                        <span className="text-[10px]">AI</span>
                      </button>
                    </div>
                  </div>
              
                  <AddTransactionModal
                    isOpen={isModalOpen}
                    onClose={handleCloseModal}
                    onSubmit={handleTransactionSubmit}
                    transactionToEdit={transactionToEdit}
                  />
                </div>
              );
              
};

export default App;
