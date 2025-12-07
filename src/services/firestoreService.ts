import { db } from "../firebaseConfig";
import {
  collection,
  query,
  onSnapshot,
  addDoc,
  deleteDoc,
  doc,
  setDoc,
  getDoc,
  orderBy,
} from "firebase/firestore";
import type { Transaction, Budgets } from "../types";

// Transactions CRUD
export const getTransactions = (
  userId: string,
  callback: (transactions: Transaction[]) => void
) => {
  const transactionsCollection = collection(db, "users", userId, "transactions");
  const q = query(transactionsCollection, orderBy("date", "desc"));
  return onSnapshot(q, (querySnapshot) => {
    const transactions: Transaction[] = [];
    querySnapshot.forEach((doc) => {
      transactions.push({ id: doc.id, ...doc.data() } as Transaction);
    });
    callback(transactions);
  });
};

export const addTransaction = (
  userId: string,
  transaction: Omit<Transaction, "id">
) => {
  const transactionsCollection = collection(db, "users", userId, "transactions");
  return addDoc(transactionsCollection, transaction);
};

export const deleteTransaction = (userId: string, transactionId: string) => {
  const transactionDoc = doc(
    db,
    "users",
    userId,
    "transactions",
    transactionId
  );
  return deleteDoc(transactionDoc);
};

export const updateTransaction = (
  userId: string,
  transactionId: string,
  transaction: Partial<Transaction>
) => {
  const transactionDoc = doc(
    db,
    "users",
    userId,
    "transactions",
    transactionId
  );
  return setDoc(transactionDoc, transaction, { merge: true });
};

// Budgets CRUD
const BUDGET_DOC_ID = "main";

export const getBudgets = async (userId: string): Promise<Budgets> => {
  const budgetDoc = doc(db, "users", userId, "budgets", BUDGET_DOC_ID);
  const docSnap = await getDoc(budgetDoc);

  if (docSnap.exists()) {
    return docSnap.data() as Budgets;
  } else {
    // If no budget doc, create a default one and return it
    const defaultBudgets: Budgets = {
      Food: 5000,
      Transport: 2000,
      Entertainment: 1500,
      Shopping: 3000,
    };
    await setDoc(budgetDoc, defaultBudgets);
    return defaultBudgets;
  }
};

export const updateBudget = (userId: string, budgets: Budgets) => {
  const budgetDoc = doc(db, "users", userId, "budgets", BUDGET_DOC_ID);
  return setDoc(budgetDoc, budgets, { merge: true });
};
