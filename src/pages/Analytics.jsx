import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { loadFromLocalStorage } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Cell,
} from "recharts";
import { ArrowLeft, BarChart3, TrendingUp, Users, AlertCircle, CheckCircle } from "lucide-react";

const COLORS = ["#6366f1", "#8b5cf6", "#a855f7", "#d946ef", "#ec4899"];

export default function Analytics() {
  const { formId } = useParams();
  const navigate = useNavigate();

  const [selectedFormId, setSelectedFormId] = useState(formId || "");
  const [forms, setForms] = useState([]);

  // Load forms from localStorage
  useEffect(() => {
    const savedForms = loadFromLocalStorage("formcraft_forms") || [];
    setForms(Array.isArray(savedForms) ? savedForms : []);
  }, []);

  //  Generate simple mock analytics for now
  const generateAnalytics = () => ({
    totalViews: Math.floor(Math.random() * 500) + 50,
    totalSubmissions: Math.floor(Math.random() * 200) + 20,
    completionRate: (Math.random() * 60 + 20).toFixed(1),
    avgTimeToComplete: "2m 30s",
    fieldErrors: [
      { name: "Email", errors: 30 },
      { name: "Phone", errors: 20 },
      { name: "Date", errors: 15 },
    ],
    dropOffData: [
      { stage: "Started", value: 300 },
      { stage: "Halfway", value: 200 },
      { stage: "Submitted", value: 120 },
    ],
    dailySubmissions: [
      { date: "Mon", submissions: 12, views: 30 },
      { date: "Tue", submissions: 18, views: 45 },
      { date: "Wed", submissions: 15, views: 38 },
      { date: "Thu", submissions: 22, views: 52 },
      { date: "Fri", submissions: 14, views: 41 },
      { date: "Sat", submissions: 8, views: 28 },
      { date: "Sun", submissions: 10, views: 31 },
    ],
    fieldInteractions: [
      { name: "Name", focuses: 200, completions: 180 },
      { name: "Email", focuses: 180, completions: 150 },
      { name: "Phone", focuses: 150, completions: 120 },
    ],
  });

  const analytics = useMemo(() => generateAnalytics(), [selectedFormId]);

  const handleFormSelect = (value) => {
    const val = value === "all" ? "" : value;
    setSelectedFormId(val);
    navigate(val ? `/analytics/${val}` : "/analytics");
  };

  return (
    <div className="p-6 md:p-8 lg:p-12">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* HEADER */}
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold">Analytics</h1>
              <p className="text-muted-foreground">Track form performance</p>
            </div>
          </div>

          <Select
            value={selectedFormId || "all"}
            onValueChange={handleFormSelect}
          >
            <SelectTrigger className="w-[220px]">
              <SelectValue placeholder="All Forms" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Forms</SelectItem>
              {forms.map((form) => (
                <SelectItem key={form.id} value={form.id}>
                  {form.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={<Users />} value={analytics.totalViews} label="Views" />
          <StatCard icon={<CheckCircle />} value={analytics.totalSubmissions} label="Submissions" />
          <StatCard icon={<TrendingUp />} value={`${analytics.completionRate}%`} label="Completion" />
          <StatCard icon={<AlertCircle />} value={analytics.avgTimeToComplete} label="Avg. Time" />
        </div>

        {/* DAILY ACTIVITY */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Daily Activity
            </CardTitle>
            <CardDescription>Last 7 days</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analytics.dailySubmissions}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="views" stroke="#6366f1" strokeWidth={2} />
                <Line type="monotone" dataKey="submissions" stroke="#22c55e" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* DROPOFF */}
        <Card>
          <CardHeader>
            <CardTitle>Completion Funnel</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.dropOffData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="stage" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value">
                  {analytics.dropOffData.map((entry, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

/* 🔹 Reusable Stat Card */
function StatCard({ icon, value, label }) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-muted">
            {icon}
          </div>
          <div>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-sm text-muted-foreground">{label}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
