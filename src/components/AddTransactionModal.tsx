import React, { useState, useEffect } from "react";
import type { Transaction, TransactionType } from "../types";
import { CATEGORIES } from "../types";
import { X, Wand2 } from "lucide-react";
import { suggestCategory } from "../services/geminiService";

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (transaction: Omit<Transaction, "id"> | Transaction) => void;
  transactionToEdit: Transaction | null;
}

const AddTransactionModal: React.FC<AddTransactionModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  transactionToEdit,
}) => {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<TransactionType>("expense");
  const [category, setCategory] = useState<string>("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [isSuggestingCategory, setIsSuggestingCategory] = useState(false);

  const isEditMode = Boolean(transactionToEdit);

  useEffect(() => {
    if (isEditMode && transactionToEdit) {
      setAmount(String(transactionToEdit.amount));
      setDescription(transactionToEdit.description);
      setType(transactionToEdit.type);
      setCategory(transactionToEdit.category);
      setDate(transactionToEdit.date);
    }
  }, [transactionToEdit, isEditMode]);

  if (!isOpen) return null;

  const resetForm = () => {
    setAmount("");
    setDescription("");
    setType("expense");
    setCategory("");
    setDate(new Date().toISOString().split("T")[0]);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const transactionData = {
      amount: parseFloat(amount),
      type,
      category: category || "General",
      description,
      date,
    };

    if (isEditMode && transactionToEdit) {
      onSubmit({ ...transactionData, id: transactionToEdit.id });
    } else {
      onSubmit(transactionData);
    }
    handleClose();
  };

  const handleDescriptionBlur = async () => {
    if (description && !category) {
      setIsSuggestingCategory(true);
      const suggested = await suggestCategory(description, type);
      setCategory(suggested);
      setIsSuggestingCategory(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center p-6 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {isEditMode ? "Edit Transaction" : "Add Transaction"}
          </h2>
          <button
            onClick={handleClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Type Toggle */}
            <div className="flex p-1 bg-slate-100 dark:bg-slate-950 rounded-lg">
              <button
                type="button"
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                  type === "income"
                    ? "bg-emerald-500 text-white shadow"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
                onClick={() => setType("income")}
              >
                Income
              </button>
              <button
                type="button"
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                  type === "expense"
                    ? "bg-rose-500 text-white shadow"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
                onClick={() => setType("expense")}
              >
                Expense
              </button>
            </div>

            {/* Amount */}
            <div>
              <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">
                Amount
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                  ₹
                </span>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg py-2.5 pl-8 pr-4 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                  placeholder="0.00"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">
                Description
              </label>
              <input
                type="text"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                onBlur={handleDescriptionBlur}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg py-2.5 px-4 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                placeholder="Grocery, Salary, etc."
              />
            </div>

            {/* Category Select */}
            <div>
              <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1 flex items-center justify-between">
                Category
                {isSuggestingCategory && (
                  <span className="text-xs text-blue-500 dark:text-blue-400 flex items-center gap-1">
                    <Wand2 className="w-3 h-3 animate-pulse" /> AI Suggesting...
                  </span>
                )}
              </label>
              <select
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg py-2.5 px-4 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none appearance-none transition-colors"
              >
                <option value="" disabled>
                  Select a category
                </option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Date */}
            <div>
              <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">
                Date
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg py-2.5 px-4 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors [color-scheme:light] dark:[color-scheme:dark]"
              />
            </div>

            <button
              type="submit"
              className="w-full mt-6 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-semibold py-3 rounded-lg shadow-lg transition-all transform hover:scale-[1.02]"
            >
              {isEditMode ? "Update Transaction" : "Save Transaction"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddTransactionModal;
