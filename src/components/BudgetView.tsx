import React, { useState, useMemo } from "react";
import type { Transaction, Budgets } from "../types";
import { CATEGORIES } from "../types";
import { Edit2, Check, Target, AlertTriangle } from "lucide-react";

interface BudgetViewProps {
  transactions: Transaction[];
  budgets: Budgets;
  onUpdateBudget: (category: string, amount: number) => void;
}

const BudgetView: React.FC<BudgetViewProps> = ({
  transactions,
  budgets,
  onUpdateBudget,
}) => {
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editAmount, setEditAmount] = useState<string>("");

  // Calculate spending per category for current month
  const categorySpending = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const spending: Record<string, number> = {};

    transactions.forEach((t) => {
      const tDate = new Date(t.date);
      if (
        t.type === "expense" &&
        tDate.getMonth() === currentMonth &&
        tDate.getFullYear() === currentYear
      ) {
        spending[t.category] = (spending[t.category] || 0) + t.amount;
      }
    });
    return spending;
  }, [transactions]);

  const handleEditClick = (category: string, currentBudget: number) => {
    setEditingCategory(category);
    setEditAmount(currentBudget ? currentBudget.toString() : "");
  };

  const handleSaveClick = (category: string) => {
    const amount = parseFloat(editAmount);
    if (!isNaN(amount) && amount >= 0) {
      onUpdateBudget(category, amount);
    }
    setEditingCategory(null);
  };

  // Only show categories relevant for expenses (exclude 'Salary', 'Investment' if preferred)
  const budgetCategories = CATEGORIES.filter((c) => c !== "Salary");

  const totalBudget = (Object.values(budgets) as number[]).reduce(
    (a, b) => a + b,
    0
  );
  const totalSpent = (Object.values(categorySpending) as number[]).reduce(
    (a, b) => a + b,
    0
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Summary Card */}
      <div className="bg-gradient-to-r from-blue-500 to-cyan-600 dark:from-blue-900/40 dark:to-cyan-900/40 p-6 rounded-2xl border border-blue-400/20 dark:border-blue-500/30 flex items-center justify-between shadow-lg text-white">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Target className="w-5 h-5 text-blue-100 dark:text-blue-400" />
            Monthly Budget Overview
          </h2>
          <p className="text-blue-100 dark:text-slate-400 text-sm mt-1 hidden md:block">
            Track your spending limits per category
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-blue-100 dark:text-slate-400 uppercase tracking-wider">
            Total Spent / Budget
          </p>
          <p className="text-xl sm:text-2xl font-bold">
            <span
              className={
                totalSpent > totalBudget && totalBudget > 0
                  ? "text-rose-300 dark:text-rose-400"
                  : "text-emerald-300 dark:text-emerald-400"
              }
            >
              ₹{totalSpent.toFixed(0)}
            </span>
            <span className="opacity-70 mx-1">/</span>
            <span className="opacity-90">₹{totalBudget.toFixed(0)}</span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {budgetCategories.map((category) => {
          const spent = categorySpending[category] || 0;
          const limit = budgets[category] || 0;
          const percentage =
            limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;
          const isOverBudget = limit > 0 && spent > limit;
          const isEditing = editingCategory === category;

          return (
            <div
              key={category}
              className="bg-white dark:bg-dark-card p-5 rounded-xl border border-slate-200 dark:border-dark-border hover:shadow-md transition-all"
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-slate-800 dark:text-slate-200">
                      {category}
                    </h3>
                    {isOverBudget && (
                      <AlertTriangle className="w-4 h-4 text-rose-500" />
                    )}
                  </div>

                  {isEditing ? (
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-slate-500 text-sm">Limit: ₹</span>
                      <input
                        type="number"
                        autoFocus
                        value={editAmount}
                        onChange={(e) => setEditAmount(e.target.value)}
                        className="max-w-[80px] bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded px-2 py-1 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                      />
                      <button
                        onClick={() => handleSaveClick(category)}
                        className="p-1 bg-emerald-600 hover:bg-emerald-500 rounded text-white"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div
                      className="text-sm text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2 group cursor-pointer"
                      onClick={() => handleEditClick(category, limit)}
                    >
                      <span>Limit: ₹{limit}</span>
                      <Edit2 className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-blue-500 dark:text-blue-400" />
                    </div>
                  )}
                </div>

                <div className="text-right">
                  <p
                    className={`font-bold ${
                      isOverBudget
                        ? "text-rose-500 dark:text-rose-400"
                        : "text-slate-700 dark:text-slate-200"
                    }`}
                  >
                    ₹{spent.toFixed(0)}
                  </p>
                  <p className="text-xs text-slate-500">Spent</p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isOverBudget
                      ? "bg-rose-500"
                      : percentage > 80
                      ? "bg-amber-500"
                      : "bg-emerald-500"
                  }`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BudgetView;
