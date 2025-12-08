import React, { useMemo, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Sector,
} from "recharts";
import type { Transaction, FinancialSummary } from "../types";
import { TrendingUp, TrendingDown, IndianRupee } from "lucide-react";

interface DashboardProps {
  transactions: Transaction[];
  summary: FinancialSummary;
}

// Updated Color Palette (Blue, Cyan, Teal focused, removed Violets)
const COLORS = [
  "#3b82f6",
  "#06b6d4",
  "#f43f5e",
  "#f59e0b",
  "#10b981",
  "#ec4899",
  "#6366f1",
  "#14b8a6",
  "#f97316",
  "#8b5cf6",
  "#d946ef",
  "#64748b",
];

const StatCard: React.FC<{
  title: string;
  amount: number;
  icon: React.ReactNode;
  colorClass: string;
  iconColor: string;
}> = ({ title, amount, icon, colorClass, iconColor }) => (
  <div className="bg-white dark:bg-dark-card p-6 rounded-2xl border border-slate-200 dark:border-dark-border flex items-center justify-between shadow-sm hover:shadow-md transition-shadow">
    <div>
      <p className="text-slate-500 dark:text-dark-muted text-sm font-medium mb-1">
        {title}
      </p>
      <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
        ₹{amount.toFixed(2)}
      </h3>
    </div>
    <div className={`p-3 rounded-full ${colorClass} bg-opacity-20`}>
      {React.cloneElement(icon as React.ReactElement<{ className?: string }>, {
        className: `w-6 h-6 ${iconColor}`,
      })}
    </div>
  </div>
);

// --- Custom Active Shape for Pie Chart ---
const renderActiveShape = (props: any) => {
  const {
    cx,
    cy,
    innerRadius,
    outerRadius,
    startAngle,
    endAngle,
    fill,
    payload,
    percent,
    value,
  } = props;

  return (
    <g>
      <text
        x={cx}
        y={cy - 10} // Adjusted position to make space for percentage
        dy={8}
        textAnchor="middle"
        fill={fill}
        className="text-lg font-bold"
      >
        {payload.name}
      </text>
      <text
        x={cx}
        y={cy + 10} // Position for percentage
        dy={8}
        textAnchor="middle"
        fill="#94a3b8"
        className="text-sm"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
      <text
        x={cx}
        y={cy + 30} // Position for amount
        dy={8}
        textAnchor="middle"
        fill="#94a3b8"
        className="text-sm"
      >
        {`₹${value.toFixed(0)}`}
      </text>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
      <Sector
        cx={cx}
        cy={cy}
        startAngle={startAngle}
        endAngle={endAngle}
        innerRadius={outerRadius + 6}
        outerRadius={outerRadius + 10}
        fill={fill}
      />
    </g>
  );
};

const Dashboard: React.FC<DashboardProps> = ({ transactions, summary }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const onPieEnter = (_: any, index: number) => {
    setActiveIndex(index);
  };

  // Calculate Category Data for Pie Chart
  const categoryData = useMemo(() => {
    const expenses = transactions.filter((t) => t.type === "expense");
    const categories: Record<string, number> = {};
    expenses.forEach((t) => {
      categories[t.category] = (categories[t.category] || 0) + t.amount;
    });
    return Object.keys(categories).map((name) => ({
      name,
      value: categories[name],
    }));
  }, [transactions]);

  // Calculate Daily Spend for Area Chart
  const dailyData = useMemo(() => {
    const data: Record<string, { income: number; expense: number }> = {};
    // Sort transactions by date first
    const sorted = [...transactions].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    sorted.forEach((t) => {
      if (!data[t.date]) data[t.date] = { income: 0, expense: 0 };
      if (t.type === "income") data[t.date].income += t.amount;
      else data[t.date].expense += t.amount;
    });

    return Object.keys(data).map((date) => ({
      date: new Date(date).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      }),
      income: data[date].income,
      expense: data[date].expense,
    }));
  }, [transactions]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Total Balance"
          amount={summary.balance}
          icon={<IndianRupee />}
          colorClass="bg-blue-500"
          iconColor="text-blue-600 dark:text-blue-400"
        />
        <StatCard
          title="Income"
          amount={summary.totalIncome}
          icon={<TrendingUp />}
          colorClass="bg-emerald-500"
          iconColor="text-emerald-600 dark:text-emerald-400"
        />
        <StatCard
          title="Expenses"
          amount={summary.totalExpense}
          icon={<TrendingDown />}
          colorClass="bg-rose-500"
          iconColor="text-rose-600 dark:text-rose-400"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Spending Trend */}
        <div className="bg-white dark:bg-dark-card p-6 rounded-2xl border border-slate-200 dark:border-dark-border flex flex-col shadow-sm min-h-[500px] outline-none">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-4">
            Financial Trends
          </h3>
          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%" className="outline-none">
              <AreaChart data={dailyData} className="outline-none">
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#e2e8f0"
                  className="dark:stroke-slate-700"
                  vertical={false}
                />
                <XAxis
                  dataKey="date"
                  stroke="#94a3b8"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `₹${value}`}
                />
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: "var(--tooltip-bg, #1e293b)",
                    borderColor: "var(--tooltip-border, #334155)",
                    color: "#f8fafc",
                  }}
                  itemStyle={{ color: "#f8fafc" }}
                  // Custom content for the tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-dark-card p-3 rounded-lg shadow-lg border border-slate-700 text-slate-100 text-sm">
                          <p className="font-bold mb-1">{label}</p>
                          {payload.map((entry, index) => (
                            <p key={`item-${index}`} style={{ color: entry.color }}>
                              {entry.name}: ₹{entry.value?.toFixed(2)}
                            </p>
                          ))}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="income"
                  stroke="#10b981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorIncome)"
                />
                <Area
                  type="monotone"
                  dataKey="expense"
                  stroke="#f43f5e"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorExpense)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Categories */}
        <div className="bg-white dark:bg-dark-card p-6 rounded-2xl border border-slate-200 dark:border-dark-border flex flex-col shadow-sm min-h-[500px] outline-none">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-4">
            Expense Breakdown
          </h3>
          <div className="flex-1 w-full min-h-0 flex flex-col">
            {categoryData.length > 0 ? (
              <>
                <div className="flex-1 h-[300px]">
                  <ResponsiveContainer width="100%" height="100%" className="outline-none">
                    <PieChart className="outline-none">
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={70}
                        outerRadius={100}
                        fill="#3b82f6"
                        dataKey="value"
                        onMouseEnter={onPieEnter}
                        paddingAngle={2}
                        {...({
                          activeIndex,
                          activeShape: renderActiveShape,
                        } as any)}
                      >
                        {categoryData.map((_, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                            strokeWidth={0}
                          />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Custom Badges / Legend Below */}
                <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3 overflow-y-auto max-h-[150px] pr-2 custom-scrollbar">
                  {categoryData.map((entry, index) => (
                    <div
                      key={entry.name}
                      className={`flex items-center gap-2 p-2 rounded-lg border border-slate-100 dark:border-slate-800 transition-colors cursor-pointer outline-none ${
                        activeIndex === index
                          ? "bg-slate-50 dark:bg-slate-800 ring-1 ring-blue-500/20"
                          : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                      }`}
                      onMouseEnter={() => setActiveIndex(index)}
                    >
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{
                          backgroundColor: COLORS[index % COLORS.length],
                        }}
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">
                          {entry.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-500">
                          ₹{entry.value.toFixed(0)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 dark:text-slate-500">
                No expense data yet
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
