import {
  Activity,
  ArrowDown,
  ArrowUp,
  BarChart3,
  ChevronDown,
  ChevronRight,
  Clock,
  Coins,
  Copy,
  Crown,
  Download,
  Edit3,
  Eye,
  Filter,
  Flame,
  Gift,
  Globe,
  Heart,
  LineChart,
  MoreVertical,
  Plus,
  RefreshCw,
  Send,
  Settings,
  Share2,
  Shield,
  Sparkles,
  Star,
  TrendingDown,
  TrendingUp,
  Trophy,
  UserPlus,
  Users,
  Zap
} from "lucide-react";
import React, { useEffect, useState } from "react";

import { BestPractices } from "../../components/BestPractices";
import { CodeBlock } from "../../components/CodeBlock";
import { Accordion, Alert , Badge, Button, Card, Chip, Divider, ProgressIndicator, SectionHeader, Skeleton, Switch, Table, Tooltip} from "../../index";
import { PageNavigation } from "../../components/PageNavigation";

// Dashboard Skeleton Loading Component
const DashboardSkeleton: React.FC = () => {
  return (
    <div className="w-full flex justify-center">
      <div className="w-full max-w-[1440px] mx-auto p-6 space-y-8">
        {/* Header skeleton */}
        <div className="space-y-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex items-start gap-4">
              <Skeleton variant="rounded" width={48} height={48} />
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Skeleton variant="text" width={280} height={36} />
                  <div className="flex items-center gap-2">
                    <Skeleton variant="circular" width={12} height={12} />
                    <Skeleton variant="text" width={40} height={16} />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Skeleton variant="circular" width={16} height={16} />
                  <Skeleton variant="text" width={200} height={20} />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Skeleton variant="rounded" width={100} height={36} />
              <Skeleton variant="rounded" width={120} height={36} />
              <Skeleton variant="rounded" width={120} height={36} />
            </div>
          </div>

          {/* Alert banners skeleton */}
          <div className="space-y-3">
            <Skeleton variant="rounded" width="100%" height={56} />
            <Skeleton variant="rounded" width="100%" height={56} />
          </div>
        </div>

        {/* Metrics Grid skeleton */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="p-6 border border-[--md-sys-color-outline-variant]">
              <div className="flex items-start justify-between mb-4">
                <Skeleton variant="rounded" width={48} height={48} />
              </div>
              <div className="space-y-3">
                <Skeleton variant="text" width={120} height={20} />
                <Skeleton variant="text" width={80} height={14} />
                <div className="flex items-end justify-between">
                  <Skeleton variant="text" width={80} height={36} />
                  <Skeleton variant="rounded" width={60} height={24} />
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Two column layout skeleton */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Main content skeleton */}
          <div className="lg:col-span-2 space-y-6">
            {/* Chart card skeleton */}
            <Card className="p-6 border border-[--md-sys-color-outline-variant]">
              <div className="flex justify-between items-center mb-6">
                <div className="space-y-2">
                  <Skeleton variant="text" width={200} height={24} />
                  <Skeleton variant="text" width={300} height={16} />
                </div>
                <div className="flex gap-2">
                  <Skeleton variant="rounded" width={80} height={32} />
                  <Skeleton variant="rounded" width={80} height={32} />
                </div>
              </div>
              <Skeleton variant="rounded" width="100%" height={280} />
            </Card>

            {/* Table skeleton */}
            <Card className="p-6 border border-[--md-sys-color-outline-variant]">
              <div className="flex justify-between items-center mb-4">
                <Skeleton variant="text" width={180} height={24} />
                <Skeleton variant="rounded" width={100} height={32} />
              </div>
              <div className="space-y-3">
                {/* Table header */}
                <div className="flex gap-4 pb-3 border-b border-[--md-sys-color-outline-variant]">
                  {[150, 100, 80, 80, 80].map((w, i) => (
                    <Skeleton key={i} variant="text" width={w} height={16} />
                  ))}
                </div>
                {/* Table rows */}
                {[1, 2, 3, 4, 5].map((row) => (
                  <div key={row} className="flex gap-4 py-3">
                    <div className="flex items-center gap-3">
                      <Skeleton variant="circular" width={40} height={40} />
                      <div>
                        <Skeleton variant="text" width={120} height={16} />
                        <Skeleton variant="text" width={80} height={12} />
                      </div>
                    </div>
                    <Skeleton variant="text" width={100} height={16} />
                    <Skeleton variant="rounded" width={60} height={24} />
                    <Skeleton variant="rounded" width={70} height={24} />
                    <Skeleton variant="text" width={60} height={16} />
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Sidebar skeleton */}
          <div className="space-y-6">
            {/* Insights skeleton */}
            <div className="space-y-4">
              <Skeleton variant="text" width={140} height={24} />
              {[1, 2, 3].map((i) => (
                <Card key={i} className="p-6 border border-[--md-sys-color-outline-variant]">
                  <div className="flex items-center justify-between mb-4">
                    <Skeleton variant="rounded" width={44} height={44} />
                    <Skeleton variant="rounded" width={50} height={24} />
                  </div>
                  <div className="space-y-3">
                    <Skeleton variant="text" width="80%" height={20} />
                    <Skeleton variant="text" width="60%" height={14} />
                    <Skeleton variant="rounded" width="100%" height={8} />
                  </div>
                </Card>
              ))}
            </div>

            {/* Quick actions skeleton */}
            <div className="space-y-4">
              <Skeleton variant="text" width={120} height={24} />
              {[1, 2, 3].map((i) => (
                <Card key={i} className="p-6 border border-[--md-sys-color-outline-variant]">
                  <div className="flex items-start gap-4">
                    <Skeleton variant="rounded" width={48} height={48} />
                    <div className="flex-1 space-y-3">
                      <Skeleton variant="text" width="70%" height={20} />
                      <Skeleton variant="text" width="90%" height={14} />
                      <Skeleton variant="rounded" width={100} height={32} />
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isLiveMode, setIsLiveMode] = useState(true);
  const [expandedInsights, setExpandedInsights] = useState<Set<string>>(
    new Set()
  );
  const [sortBy, setSortBy] = useState<string>("");
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc' | null>(null);

  // Simulate initial data loading - show skeleton for minimum 1 second
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  {
    /* Update time every minute */
  }
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const handleSortChange = (columnId: string, direction: 'asc' | 'desc' | null) => {
    setSortBy(columnId);
    setSortDirection(direction);
  };

  {
    /* Enhanced sample data for loyalty platform */
  }
  const recentActivity = [
    {
      id: "1",
      member: "Sarah Johnson",
      email: "sarah.j@email.com",
      action: "Tier Promotion",
      points: "+2,500",
      amount: "$125.00",
      date: "2 mins ago",
      status: "Completed",
      tier: "Platinum",
      avatar: "https://i.pravatar.cc/150?img=1",
      type: "promotion",
    },
    {
      id: "2",
      member: "Marcus Chen",
      email: "marcus.c@email.com",
      action: "Premium Reward Claimed",
      points: "-1,500",
      amount: "$75.00",
      date: "5 mins ago",
      status: "Processing",
      tier: "Gold",
      avatar: "https://i.pravatar.cc/150?img=2",
      type: "redemption",
    },
    {
      id: "3",
      member: "Emma Rodriguez",
      email: "emma.r@email.com",
      action: "Welcome Bonus",
      points: "+1,000",
      amount: "$0.00",
      date: "8 mins ago",
      status: "Completed",
      tier: "Silver",
      avatar: "https://i.pravatar.cc/150?img=3",
      type: "bonus",
    },
    {
      id: "4",
      member: "James Wilson",
      email: "james.w@email.com",
      action: "Purchase Points",
      points: "+750",
      amount: "$45.50",
      date: "12 mins ago",
      status: "Completed",
      tier: "Gold",
      avatar: "https://i.pravatar.cc/150?img=4",
      type: "earning",
    },
    {
      id: "5",
      member: "Olivia Taylor",
      email: "olivia.t@email.com",
      action: "Birthday Reward",
      points: "+500",
      amount: "$0.00",
      date: "18 mins ago",
      status: "Completed",
      tier: "Diamond",
      avatar: "https://i.pravatar.cc/150?img=5",
      type: "special",
    },
  ];

  const campaignData = [
    {
      id: "1",
      name: "Summer Rewards Boost",
      status: "Active",
      participants: "12.5K",
      conversion: "18.5%",
      budget: "$50K",
      spent: "$32K",
      endDate: "2024-08-31",
      performance: "excellent",
    },
    {
      id: "2",
      name: "New Member Welcome",
      status: "Active",
      participants: "3.2K",
      conversion: "24.2%",
      budget: "$25K",
      spent: "$18K",
      endDate: "2024-12-31",
      performance: "good",
    },
    {
      id: "3",
      name: "VIP Exclusive Offers",
      status: "Paused",
      participants: "856",
      conversion: "45.1%",
      budget: "$15K",
      spent: "$8K",
      endDate: "2024-09-15",
      performance: "excellent",
    },
  ];

  const tableColumns = [
    {
      id: "member",
      key: "member",
      label: "Member",
      sortable: true,
      accessor: "member",
      render: (value: string, row: any) => (
        <div className="flex items-center min-w-0 gap-3">
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-[--md-sys-color-on-surface] truncate text-sm">
              {value}
            </p>
            <p className="text-xs text-[--md-sys-color-on-surface-variant] truncate opacity-75">
              {row.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "action",
      key: "action",
      label: "Activity",
      sortable: true,
      accessor: "action",
      render: (value: string, row: any) => (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full ${row.type === "promotion"
                ? "bg-purple-500"
                : row.type === "redemption"
                  ? "bg-red-500"
                  : row.type === "bonus"
                    ? "bg-green-500"
                    : row.type === "earning"
                      ? "bg-blue-500"
                      : "bg-yellow-500"
                }`}
            />
            <span className="text-[--md-sys-color-on-surface] font-medium text-sm">
              {value}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Chip
              label={row.tier}
              size="small"
              color={
                row.tier === "Diamond"
                  ? "primary"
                  : row.tier === "Platinum"
                    ? "secondary"
                    : row.tier === "Gold"
                      ? "error"
                      : "success"
              }
              className="text-xs"
            />
            <Chip
              label={row.points}
              color={row.points.includes("+") ? "success" : "error"}
              size="small"
              className="font-mono text-xs"
            />
          </div>
        </div>
      ),
    },
    {
      id: "amount",
      key: "amount",
      label: "Value",
      sortable: true,
      accessor: "amount",
      render: (value: string, row: any) => (
        <div className="space-y-1 text-left">
          <span className="font-bold text-body-small text-[--md-sys-color-on-surface] block">
            {value}
          </span>
          <div className="flex items-center gap-1">
            <Clock className="w-3 h-3 text-[--md-sys-color-on-surface-variant]" />
            <span className="text-xs text-[--md-sys-color-on-surface-variant]">
              {row.date}
            </span>
          </div>
        </div>
      ),
    },
    {
      id: "status",
      key: "status",
      label: "Status",
      sortable: true,
      accessor: "status",
      render: (value: string) => (
        <div className="flex items-center min-w-[100px] justify-center">
          <Badge
            color={value === "Completed" ? "success" : "secondary"}
            content={value}
          >
            <span />
          </Badge>
        </div>
      ),
      align: "center",
    },
  ];

  const MetricCard = ({
    icon,
    title,
    value,
    change,
    trend,
    color = "primary",
    subtitle = "",
    gradient = false,
    actionIcon,
    onClick
  }: {
    icon: React.ReactNode;
    title: string;
    value: string;
    change: string;
    trend: "up" | "down";
    color?: "primary" | "secondary" | "success" | "error";
    subtitle?: string;
    gradient?: boolean;
    actionIcon?: React.ReactNode;
    onClick?: () => void;
    sparkline?: boolean;
  }) => (
    <Card
      className={`relative overflow-hidden group hover:shadow-elevation-3 transition-all duration-300 cursor-pointer h-full ${gradient
        ? "bg-gradient-to-br from-[--md-sys-color-primary-container] to-[--md-sys-color-secondary-container]"
        : "bg-[--md-sys-color-surface] border border-[--md-sys-color-outline-variant]"
        }`}
      onClick={onClick}
    >
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div
            className={`p-3 rounded-xl bg-[--md-sys-color-${color}-container] group-hover:scale-110 transition-transform duration-300`}
          >
            <div className={`w-6 h-6 text-[--md-sys-color-${color}]`}>
              {icon}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {actionIcon && (
              <Button
                variant="text"
                size="icon"
                className="transition-opacity opacity-0 group-hover:opacity-100 p-1"
              >
                {actionIcon}
              </Button>
            )}
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <h3
              className={`text-base font-semibold text-[--md-sys-color-on-surface] group-hover:text-opacity-90 transition-colors`}
            >
              {title}
            </h3>
            {subtitle && (
              <p
                className={`text-xs mt-1 text-[--md-sys-color-on-surface-variant]`}
              >
                {subtitle}
              </p>
            )}
          </div>
          <div className="flex items-end justify-between">
            <span
              className={`text-3xl font-bold text-[--md-sys-color-on-surface] group-hover:scale-105 transition-transform duration-300`}
            >
              {value}
            </span>
            <div
              className={`flex items-center gap-1 text-body-small font-semibold px-2 py-1 rounded-full ${trend === "up"
                ? gradient
                  ? "bg-green-500/20 text-green-700"
                  : "bg-green-100 text-green-700"
                : gradient
                  ? "bg-red-500/20 text-red-200"
                  : "bg-red-100 text-red-700"
                }`}
            >
              {trend === "up" ? (
                <ArrowUp className="w-3 h-3" />
              ) : (
                <ArrowDown className="w-3 h-3" />
              )}
              <span className="text-xs">{change}</span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );

  const InsightCard = ({
    title,
    subtitle,
    progress,
    icon,
    color = "primary",
    actionLabel = "View Details",
    trending,
    details,
    id,
  }: {
    title: string;
    subtitle: string;
    progress: number;
    icon: React.ReactNode;
    color?: "primary" | "secondary" | "success" | "error";
    actionLabel?: string;
    trending?: "up" | "down" | "stable";
    details?: string[];
    id: string;
  }) => {
    const isExpanded = expandedInsights.has(id);

    const toggleExpanded = () => {
      const newExpanded = new Set(expandedInsights);
      if (isExpanded) {
        newExpanded.delete(id);
      } else {
        newExpanded.add(id);
      }
      setExpandedInsights(newExpanded);
    };

    return (
      <Card
        className={`hover:shadow-elevation-2 transition-all duration-300 border border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface] group ${isExpanded && details ? "min-h-fit" : "h-full"
          }`}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div
              className={`p-3 rounded-xl bg-[--md-sys-color-${color}-container] group-hover:scale-110 transition-transform duration-300`}
            >
              <div className={`w-5 h-5 text-[--md-sys-color-${color}]`}>
                {icon}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {trending && (
                <div
                  className={`p-1 rounded ${trending === "up"
                    ? "bg-green-100 text-green-600"
                    : trending === "down"
                      ? "bg-red-100 text-red-600"
                      : "bg-gray-100 text-gray-600"
                    }`}
                >
                  {trending === "up" ? (
                    <TrendingUp className="w-3 h-3" />
                  ) : trending === "down" ? (
                    <TrendingDown className="w-3 h-3" />
                  ) : (
                    <Activity className="w-3 h-3" />
                  )}
                </div>
              )}
              <Chip label={`${progress}%`} size="small" color={color} />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-bold text-[--md-sys-color-on-surface] group-hover:text-opacity-90 transition-colors">
                {title}
              </h3>
              <p className="text-body-small text-[--md-sys-color-on-surface-variant] mt-1">
                {subtitle}
              </p>
            </div>

            <div className="space-y-2">
              <ProgressIndicator
                value={progress}
                color={color}
                className="h-2 transition-all duration-300 rounded-full group-hover:h-3"
              />
              {details && (
                <div
                  className={`space-y-1 transition-all duration-300 overflow-hidden ${isExpanded
                    ? "max-h-40 opacity-100 mt-3"
                    : "max-h-0 opacity-0"
                    }`}
                >
                  {details.map((detail, index) => (
                    <p
                      key={index}
                      className="text-xs text-[--md-sys-color-on-surface-variant]"
                    >
                      • {detail}
                    </p>
                  ))}
                </div>
              )}
            </div>

            <Button
              variant="text"
              size="medium"
              className="w-full justify-between text-body-small text-[--md-sys-color-primary] hover:text-[--md-sys-color-primary-hover] group-hover:bg-[--md-sys-color-primary-container-low] transition-colors duration-200"
              onClick={details ? toggleExpanded : undefined}
            >
              {actionLabel}
              {details ? (
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-300 ${isExpanded ? "rotate-180" : ""
                    }`}
                />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
      </Card>
    );
  };

  const QuickActionCard = ({
    icon,
    title,
    description,
    buttonText,
    color = "primary",
    onClick,
  }: {
    icon: React.ReactNode;
    title: string;
    description: string;
    buttonText: string;
    color?: "primary" | "secondary" | "success" | "error";
    onClick?: () => void;
  }) => (
    <Card
      className="p-6 hover:shadow-elevation-2 transition-all duration-300 border border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface] group cursor-pointer"
      onClick={onClick}
    >
      <div className="flex items-start gap-4">
        <div
          className={`p-3 rounded-xl bg-[--md-sys-color-${color}-container] group-hover:scale-110 transition-transform duration-300`}
        >
          <div className={`w-6 h-6 text-[--md-sys-color-${color}]`}>{icon}</div>
        </div>
        <div className="flex-1 space-y-3">
          <div>
            <h4 className="text-title-medium font-semibold text-[--md-sys-color-on-surface] group-hover:text-opacity-90 transition-colors">
              {title}
            </h4>
            <p className="text-xs text-[--md-sys-color-on-surface-variant] mt-1">
              {description}
            </p>
          </div>
          <Button
            variant="outlined"
            size="medium"
            className="group-hover:bg-[--md-sys-color-surface-container] transition-colors"
          >
            {buttonText}
          </Button>
        </div>
      </div>
    </Card>
  );

  // Show skeleton while loading
  if (isLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="w-full flex justify-center">
      <div className="w-full max-w-[1440px] mx-auto p-6 space-y-8">
        {/* Enhanced Header Section */}
        <div className="space-y-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-3">
              <div className="flex items-start gap-4">
                <div className="p-2 rounded-xl bg-[--md-sys-color-primary-container] mt-1">
                  <BarChart3 className="w-6 h-6 text-[--md-sys-color-primary]" />
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-3">
                    <h1 className="text-3xl lg:text-display-medium font-medium text-[--md-sys-color-on-surface]">
                      Analytics Dashboard
                    </h1>
                    <div className="flex items-center gap-2 mt-1">
                      <div
                        className={`w-3 h-3 rounded-full ${isLiveMode
                          ? "bg-green-500 animate-pulse"
                          : "bg-gray-400"
                          }`}
                      />
                      <span className="text-body-small text-[--md-sys-color-on-surface-variant]">
                        {isLiveMode ? "Live" : "Static"}
                      </span>
                    </div>
                  </div>
                  <p className="text-base text-[--md-sys-color-on-surface-variant] flex items-center gap-2">
                    <Globe className="w-4 h-4" />
                    Welcome back!
                    <span className="text-xs opacity-75">
                      Last Activity: {currentTime.toLocaleTimeString()}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="text-body-small text-[--md-sys-color-on-surface-variant]">
                  Live Mode
                </span>
                <Switch
                  checked={isLiveMode}
                  onChange={setIsLiveMode}
                  size="medium"
                />
              </div>
              <Button
                variant="outlined"
                size="medium"
                startIcon={<Share2 className="w-4 h-4" />}
              >
                Share Report
              </Button>
              <Button
                variant="outlined"
                size="medium"
                startIcon={<RefreshCw className="w-4 h-4" />}
              >
                Refresh Data
              </Button>
            </div>
          </div>

          {/* Enhanced Alert Banners */}
          <div className="space-y-3">
            <Alert
              type="success"
              action={
                <Button
                  variant="filled"
                  size="medium"
                  color="success"
                  endIcon={<Eye className="w-4 h-4" />}
                  className="bg-[--md-sys-color-success] text-white hover:bg-[--md-sys-color-success-hover] transition-colors duration-200"
                >
                  View Details
                </Button>
              }
            >
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4" />
                <span>
                  <strong>Great News!</strong> Your loyalty program achieved
                  98.5% member satisfaction this month!
                </span>
              </div>
            </Alert>

            <Alert
              type="info"
              action={
                <Button
                  variant="text"
                  size="medium"
                  endIcon={<Settings className="w-4 h-4" />}
                >
                  Configure
                </Button>
              }
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                <span>
                  <strong>AI Insights:</strong> New personalization features are
                  now available to boost engagement by up to 25%.
                </span>
              </div>
            </Alert>
          </div>
        </div>

        {/* Enhanced Key Metrics Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            icon={<Coins className="w-6 h-6" />}
            title="Total Points Issued"
            value="2.4M"
            change="+12.5%"
            trend="up"
            color="primary"
            subtitle="This month"
          />
          <MetricCard
            icon={<Users className="w-6 h-6" />}
            title="Active Members"
            value="45.2K"
            change="+8.3%"
            trend="up"
            color="success"
            subtitle="+1.2K this week"
          />
          <MetricCard
            icon={<Gift className="w-6 h-6" />}
            title="Rewards Redeemed"
            value="18.7K"
            change="+15.2%"
            trend="up"
            color="secondary"
            subtitle="$125K value"
          />
          <MetricCard
            icon={<Heart className="w-6 h-6" />}
            title="Member Satisfaction"
            value="98.5%"
            change="+2.1%"
            trend="up"
            color="error"
            subtitle="Based on 2.1K reviews"
            gradient={true}
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 gap-8 xl:grid-cols-4">
          {/* Left Content - 3/4 width */}
          <div className="space-y-8 xl:col-span-3">
            {/* Enhanced Analytics Chart */}
            <Card className="border border-[--md-sys-color-outline-variant] shadow-elevation-2 bg-[--md-sys-color-surface]">
              <div className="p-8">
                <div className="flex flex-col gap-4 mb-8 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-2">
                    <h2 className="text-2xl lg:text-3xl font-bold text-[--md-sys-color-on-surface]">
                      Program Performance
                    </h2>
                    <p className="text-base text-[--md-sys-color-on-surface-variant]">
                      Real-time analytics and member engagement trends
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <Tooltip title="Export as PDF">
                      <Button
                        variant="outlined"
                        size="medium"
                        startIcon={<Download className="w-4 h-4" />}
                      >
                        Export
                      </Button>
                    </Tooltip>
                    <Tooltip title="Chart Settings">
                      <Button
                        variant="outlined"
                        size="medium"
                        startIcon={<Settings className="w-4 h-4" />}
                      >
                        Configure
                      </Button>
                    </Tooltip>
                  </div>
                </div>

                <div className="h-96  rounded-2xl flex items-center justify-center relative overflow-hidden border border-[--md-sys-color-outline-variant]">
                  <div className="z-10 space-y-4 text-center">
                    <div className="flex justify-center">
                      <div className="p-6 rounded-2xl bg-white/20 backdrop-blur-sm">
                        <LineChart className="w-20 h-20 text-[--md-sys-color-primary]" />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <p className="text-2xl font-bold text-[--md-sys-color-on-surface]">
                        Advanced Analytics Dashboard
                      </p>
                      <p className="text-base text-[--md-sys-color-on-surface-variant] max-w-md mx-auto">
                        Real-time insights into member behavior, campaign
                        performance, and program growth
                      </p>
                      <div className="flex flex-wrap justify-center gap-3 mt-4">
                        <Chip
                          label="Real-time Updates"
                          size="medium"
                          color="success"
                          className="px-4 py-2"
                        />
                        <Chip
                          label="AI-Powered"
                          size="medium"
                          color="primary"
                          className="px-4 py-2"
                        />
                        <Chip
                          label="Interactive Charts"
                          size="medium"
                          color="secondary"
                          className="px-4 py-2"
                        />
                        <Chip
                          label="Export Ready"
                          size="medium"
                          color="error"
                          className="px-4 py-2"
                        />
                      </div>
                    </div>
                  </div>
               </div>
              </div>
            </Card>

            {/* Enhanced Recent Activity */}
            <Card className="border border-[--md-sys-color-outline-variant] shadow-elevation-2 bg-[--md-sys-color-surface]">
              <div className="p-8">
                <div className="flex flex-col gap-4 mb-8 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-2">
                    <h2 className="text-2xl lg:text-3xl font-bold text-[--md-sys-color-on-surface]">
                      Member Activity Feed
                    </h2>
                    <p className="text-base text-[--md-sys-color-on-surface-variant]">
                      Real-time member interactions and program participation
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      variant="outlined"
                      size="medium"
                      startIcon={<Filter className="w-4 h-4" />}
                    >
                      Filter Activity
                    </Button>
                    <Button
                      variant="outlined"
                      size="medium"
                      startIcon={<Download className="w-4 h-4" />}
                    >
                      Export Data
                    </Button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <Table
                    data={recentActivity}
                    columns={tableColumns as any}
                    pagination={false}
                    className="border-0"
                    sortable={true}
                    sortBy={sortBy}
                    sortDirection={sortDirection}
                    onSortChange={handleSortChange}
                  />
                </div>
              </div>
            </Card>

            {/* Campaign Management Section */}
            <Card className="border border-[--md-sys-color-outline-variant] shadow-elevation-2 bg-[--md-sys-color-surface]">
              <div className="p-8">
                <div className="flex flex-col gap-4 mb-8 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-2">
                    <h2 className="text-2xl lg:text-3xl font-bold text-[--md-sys-color-on-surface]">
                      Active Campaigns
                    </h2>
                    <p className="text-base text-[--md-sys-color-on-surface-variant]">
                      Monitor and manage your loyalty campaigns
                    </p>
                  </div>
                  <Button
                    variant="filled"
                    startIcon={<Plus className="w-4 h-4" />}
                    className="bg-[--md-sys-color-primary]"
                  >
                    Create Campaign
                  </Button>
                </div>

                <div className="space-y-4">
                  {campaignData.map((campaign) => (
                    <Card
                      key={campaign.id}
                      className="p-6 border border-[--md-sys-color-outline-variant] hover:shadow-elevation-1 transition-all duration-300"
                    >
                      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
                        <div className="flex-1 space-y-4">
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                            <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface] min-w-0 truncate">
                              {campaign.name}
                            </h3>
                            <div className="flex items-center gap-1.5 ml-7">
                              <Badge
                                color={
                                  campaign.status === "Active"
                                    ? "success"
                                    : "secondary"
                                }
                                content={campaign.status}
                              >
                                <span />
                              </Badge>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4 text-body-small md:grid-cols-4">
                            <div className="flex flex-col min-w-[100px]">
                              <span className="text-[--md-sys-color-on-surface-variant] mb-1">
                                Participants
                              </span>
                              <span className="font-semibold text-[--md-sys-color-on-surface] tabular-nums">
                                {campaign.participants}
                              </span>
                            </div>
                            <div className="flex flex-col min-w-[100px]">
                              <span className="text-[--md-sys-color-on-surface-variant] mb-1">
                                Conversion
                              </span>
                              <span className="font-semibold text-[--md-sys-color-success] tabular-nums">
                                {campaign.conversion}
                              </span>
                            </div>
                            <div className="flex flex-col min-w-[100px]">
                              <span className="text-[--md-sys-color-on-surface-variant] mb-1">
                                Budget
                              </span>
                              <span className="font-semibold text-[--md-sys-color-on-surface] tabular-nums">
                                {campaign.budget}
                              </span>
                            </div>
                            <div className="flex flex-col min-w-[100px]">
                              <span className="text-[--md-sys-color-on-surface-variant] mb-1">
                                Spent
                              </span>
                              <span className="font-semibold text-[--md-sys-color-on-surface] tabular-nums">
                                {campaign.spent}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center h-full gap-2 lg:self-start mt-7">
                          <Button
                            variant="outlined"
                            size="medium"
                            startIcon={<Edit3 className="w-4 h-4" />}
                            className="min-w-fit"
                            onClick={() =>
                              console.log("Editing campaign: " + campaign.name)
                            }
                          >
                            Edit
                          </Button>
                          <Button
                            variant="outlined"
                            size="medium"
                            startIcon={<Copy className="w-4 h-4" />}
                            className="min-w-fit"
                            onClick={() =>
                              console.log("Cloning campaign: " + campaign.name)
                            }
                          >
                            Clone
                          </Button>
                          <Button
                            variant="text"
                            size="icon"
                            className="min-w-fit p-2"
                            onClick={() =>
                              console.log(
                                "More options for campaign: " + campaign.name
                              )
                            }
                          >
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            </Card>
          </div>

          {/* Enhanced Sidebar - Right Panel */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="space-y-4">
              <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface] flex items-center gap-2">
                <Zap className="w-5 h-5" />
                Quick Actions
              </h3>
              <div className="grid grid-cols-1 gap-3">
                <QuickActionCard
                  icon={<UserPlus className="w-6 h-6" />}
                  title="Add Members"
                  description="Bulk import or individual enrollment"
                  buttonText="Add Now"
                  color="primary"
                />
                <QuickActionCard
                  icon={<Gift className="w-6 h-6" />}
                  title="Create Reward"
                  description="Design new rewards and incentives"
                  buttonText="Create"
                  color="secondary"
                />
                <QuickActionCard
                  icon={<Send className="w-6 h-6" />}
                  title="Send Campaign"
                  description="Launch targeted marketing campaigns"
                  buttonText="Launch"
                  color="success"
                />
              </div>
            </div>

            {/* Enhanced Insights */}
            <div className="space-y-4">
              <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface] flex items-center gap-2">
                <Activity className="w-5 h-5" />
                Program Insights
              </h3>
              <div className="grid grid-cols-1 gap-4">
                <InsightCard
                  id="retention"
                  title="Member Retention"
                  subtitle="30-day retention rate"
                  progress={94}
                  icon={<Shield className="w-5 h-5" />}
                  color="success"
                  actionLabel="Retention Analysis"
                  trending="up"
                  details={[
                    "Increased by 5% this month",
                    "Above industry average",
                    "Tier 2+ members: 98%",
                  ]}
                />
                <InsightCard
                  id="engagement"
                  title="Engagement Score"
                  subtitle="Weekly engagement rate"
                  progress={87}
                  icon={<Flame className="w-5 h-5" />}
                  color="primary"
                  actionLabel="Engagement Report"
                  trending="up"
                  details={[
                    "Mobile app: 92%",
                    "Email campaigns: 78%",
                    "Social media: 65%",
                  ]}
                />
                <InsightCard
                  id="tiers"
                  title="Tier Distribution"
                  subtitle="Member tier balance"
                  progress={76}
                  icon={<Crown className="w-5 h-5" />}
                  color="secondary"
                  actionLabel="Tier Analysis"
                  trending="stable"
                  details={[
                    "Gold: 45%",
                    "Silver: 35%",
                    "Platinum: 15%",
                    "Diamond: 5%",
                  ]}
                />
              </div>
            </div>

            {/* Program Statistics */}
            <Card className="border border-[--md-sys-color-outline-variant] shadow-elevation-2 bg-[--md-sys-color-surface]">
              <div className="p-6">
                <div className="mb-6 space-y-1">
                  <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface] flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    Program Stats
                  </h3>
                  <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                    Key performance indicators
                  </p>
                </div>

                <div className="space-y-6">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-body-small text-[--md-sys-color-on-surface-variant]">
                        Member Growth Rate
                      </span>
                      <span className="text-body-small font-semibold text-[--md-sys-color-success]">
                        +12.5%
                      </span>
                    </div>
                    <ProgressIndicator
                      value={85}
                      color="success"
                      className="h-2"
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-body-small text-[--md-sys-color-on-surface-variant]">
                        Points Velocity
                      </span>
                      <span className="text-body-small font-semibold text-[--md-sys-color-primary]">
                        +18.3%
                      </span>
                    </div>
                    <ProgressIndicator
                      value={92}
                      color="primary"
                      className="h-2"
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-body-small text-[--md-sys-color-on-surface-variant]">
                        Campaign ROI
                      </span>
                      <span className="text-body-small font-semibold text-[--md-sys-color-secondary]">
                        +24.7%
                      </span>
                    </div>
                    <ProgressIndicator
                      value={78}
                      color="secondary"
                      className="h-2"
                    />
                  </div>

                  <Divider className="my-4" />

                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div className="space-y-2">
                      <div className="text-2xl font-bold text-[--md-sys-color-on-surface]">
                        4.8
                      </div>
                      <div className="flex items-center justify-center gap-1">
                        <Star className="w-4 h-4 text-yellow-500 fill-current" />
                        <span className="text-xs text-[--md-sys-color-on-surface-variant]">
                          App Rating
                        </span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="text-2xl font-bold text-[--md-sys-color-on-surface]">
                        2.3M
                      </div>
                      <div className="flex items-center justify-center gap-1">
                        <Coins className="w-4 h-4 text-[--md-sys-color-primary]" />
                        <span className="text-xs text-[--md-sys-color-on-surface-variant]">
                          Points/Month
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Code Implementation Section */}
        <section className="mt-12 mb-8">
          <h2 className="text-headline-medium font-semibold text-[--md-sys-color-on-surface] mb-6">
            Implementation
          </h2>

          <Card className="border border-[--md-sys-color-outline-variant]">
            <div className="p-6">
              <h3 className="text-title-large font-medium text-[--md-sys-color-on-surface] mb-4">
                Dashboard Code Example
              </h3>
              <p className="text-[--md-sys-color-on-surface-variant] mb-6">
                Copy this code to create your own analytics dashboard with the
                same functionality and styling.
              </p>

              <Accordion
                title="Show Code"
                variant="code"
                defaultExpanded={false}
              >
                <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add these imports at the top of your <code>App.tsx</code>{" "}
                  page:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`import { useState, useEffect } from 'react';
import { 
  Card, Switch, Alert, Button,
  ProgressIndicator, Tooltip, Chip, Badge, Table
} from '@lm-org/rds';
import { 
  BarChart3, Globe, Share2, RefreshCw, Eye, Settings, 
  TrendingUp, TrendingDown, Users, Gift, Heart, Trophy,
  Coins, Download, Sparkles, MoreVertical,
  Zap, Activity, Shield, Flame, Crown, Send, UserPlus, ChevronRight,
  Clock, ArrowUp, ArrowDown, Edit3, Filter,
  LineChart, Plus, Copy,
  ChevronDown
} from 'lucide-react';`}
                />

                <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add this code above the &apos;return&apos; statement in{" "}
                  <code>App.tsx</code> page:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`const [currentTime, setCurrentTime] = useState<Date>(new Date());

const [isLiveMode, setIsLiveMode] = useState<boolean>(true);

const [expandedInsights, setExpandedInsights] = useState<Set<string>>(new Set());
const [sortBy, setSortBy] = useState<string>("");
const [sortDirection, setSortDirection] = useState<'asc' | 'desc' | null>(null);

{/* Update time every minute */}
useEffect(() => {
  const timer = setInterval(() => {
    setCurrentTime(new Date());
  }, 60000);
  return () => clearInterval(timer);
  }, []);

const handleSortChange = (columnId: string, direction: 'asc' | 'desc' | null) => {
  setSortBy(columnId);
  setSortDirection(direction);
};

{/* Enhanced sample data for loyalty platform */}
const recentActivity = [
  {
    id: "1",
    member: "Sarah Johnson",
    email: "sarah.j@email.com",
    action: "Tier Promotion",
    points: "+2,500",
    amount: "$125.00",
    date: "2 mins ago",
    status: "Completed",
    tier: "Platinum",
    avatar: "https://i.pravatar.cc/150?img=1",
    type: "promotion",
  },
  {
    id: "2",
    member: "Marcus Chen",
    email: "marcus.c@email.com",
    action: "Premium Reward Claimed",
    points: "-1,500",
    amount: "$75.00",
    date: "5 mins ago",
    status: "Processing",
    tier: "Gold",
    avatar: "https://i.pravatar.cc/150?img=2",
    type: "redemption",
  },
  {
    id: "3",
    member: "Emma Rodriguez",
    email: "emma.r@email.com",
    action: "Welcome Bonus",
    points: "+1,000",
    amount: "$0.00",
    date: "8 mins ago",
    status: "Completed",
    tier: "Silver",
    avatar: "https://i.pravatar.cc/150?img=3",
    type: "bonus",
  },
  {
    id: "4",
    member: "James Wilson",
    email: "james.w@email.com",
    action: "Purchase Points",
    points: "+750",
    amount: "$45.50",
    date: "12 mins ago",
    status: "Completed",
    tier: "Gold",
    avatar: "https://i.pravatar.cc/150?img=4",
    type: "earning",
  },
  {
    id: "5",
    member: "Olivia Taylor",
    email: "olivia.t@email.com",
    action: "Birthday Reward",
    points: "+500",
    amount: "$0.00",
    date: "18 mins ago",
    status: "Completed",
    tier: "Diamond",
    avatar: "https://i.pravatar.cc/150?img=5",
    type: "special",
  },
];

const campaignData = [
  {
    id: "1",
    name: "Summer Rewards Boost",
    status: "Active",
    participants: "12.5K",
    conversion: "18.5%",
    budget: "$50K",
    spent: "$32K",
    endDate: "2024-08-31",
    performance: "excellent",
  },
  {
    id: "2",
    name: "New Member Welcome",
    status: "Active",
    participants: "3.2K",
    conversion: "24.2%",
    budget: "$25K",
    spent: "$18K",
    endDate: "2024-12-31",
    performance: "good",
  },
  {
    id: "3",
    name: "VIP Exclusive Offers",
    status: "Paused",
    participants: "856",
    conversion: "45.1%",
    budget: "$15K",
    spent: "$8K",
    endDate: "2024-09-15",
    performance: "excellent",
  },
];

const tableColumns = [
  {
    id: "member",
    key: "member",
    label: "Member",
    sortable: true,
    accessor: "member",
    render: (value: string, row: any) => (
      <div className="flex items-center min-w-0 gap-3">
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-[--md-sys-color-on-surface] truncate text-sm">
            {value}
          </p>
          <p className="text-xs text-[--md-sys-color-on-surface-variant] truncate opacity-75">
            {row.email}
          </p>
        </div>
      </div>
    ),
  },
  {
    id: "action",
    key: "action",
    label: "Activity",
    sortable: true,
    accessor: "action",
    render: (value: string, row: any) => (
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <div
            className={\`w-2 h-2 rounded-full \${row.type === "promotion"
              ? "bg-purple-500"
              : row.type === "redemption"
                ? "bg-red-500"
                : row.type === "bonus"
                  ? "bg-green-500"
                  : row.type === "earning"
                    ? "bg-blue-500"
                    : "bg-yellow-500"
                }\`}
          />
          <span className="text-[--md-sys-color-on-surface] font-medium text-sm">
            {value}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Chip
            label={row.tier}
            size="small"
            color={
              row.tier === "Diamond"
                ? "primary"
                : row.tier === "Platinum"
                  ? "secondary"
                  : row.tier === "Gold"
                    ? "error"
                    : "success"
            }
            className="text-xs"
          />
          <Chip
            label={row.points}
            color={row.points.includes("+") ? "success" : "error"}
            size="small"
            className="font-mono text-xs"
          />
        </div>
      </div>
    ),
  },
  {
    id: "amount",
    key: "amount",
    label: "Value",
    sortable: true,
    accessor: "amount",
    render: (value: string, row: any) => (
      <div className="space-y-1 text-left">
        <span className="font-bold text-body-small text-[--md-sys-color-on-surface] block">
          {value}
        </span>
        <div className="flex items-center gap-1">
          <Clock className="w-3 h-3 text-[--md-sys-color-on-surface-variant]" />
          <span className="text-xs text-[--md-sys-color-on-surface-variant]">
            {row.date}
          </span>
        </div>
      </div>
    ),
  },
  {
    id: 'status',
    key: 'status',
    label: 'Status',
    sortable: true,
    accessor: 'status',
    render: (value: string) => (
      <div className="flex items-center min-w-[100px]">
        <Badge
          color={value === 'Completed' ? 'success' : 'secondary'}
          content={value}
        >
          <span />
        </Badge>
      </div>
    )
  },
];



const MetricCard = ({
  icon,
  title,
  value,
  change,
  trend,
  color = "primary",
  subtitle = "",
  gradient = false,
  actionIcon,
  onClick,
  sparkline = false,
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
  change: string;
  trend: "up" | "down";
  color?: "primary" | "secondary" | "success" | "error";
  subtitle?: string;
  gradient?: boolean;
  actionIcon?: React.ReactNode;
  onClick?: () => void;
  sparkline?: boolean;
}) => (
  <Card
    className={\`relative overflow-hidden group hover:shadow-elevation-3 transition-all duration-300 cursor-pointer h-full \${gradient
      ? "bg-gradient-to-br from-[--md-sys-color-primary-container] to-[--md-sys-color-secondary-container]"
      : "bg-[--md-sys-color-surface] border border-[--md-sys-color-outline-variant]"
      }\`}
    onClick={onClick}
  >
    <div className="p-6">
      <div className="flex items-start justify-between mb-4">
        <div
          className={\`p-3 rounded-xl bg-[--md-sys-color-\${color}-container] group-hover:scale-110 transition-transform duration-300\`}
        >
          <div className={\`w-6 h-6 text-[--md-sys-color-\${color}]\`}>
            {icon}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {actionIcon && (
            <Button
              variant="text"
              size="icon"
              className="transition-opacity opacity-0 group-hover:opacity-100 p-1"
            >
              {actionIcon}
            </Button>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <h3
            className={\`text-base font-semibold text-[--md-sys-color-on-surface] group-hover:text-opacity-90 transition-colors\`}
          >
            {title}
          </h3>
          {subtitle && (
            <p
              className={\`text-xs mt-1 text-[--md-sys-color-on-surface-variant]\`}
            >
              {subtitle}
            </p>
          )}
        </div>
        <div className="flex items-end justify-between">
          <span
            className={\`text-3xl font-bold text-[--md-sys-color-on-surface] group-hover:scale-105 transition-transform duration-300\`}
          >
            {value}
          </span>
          <div
            className={\`flex items-center gap-1 text-body-small font-semibold px-2 py-1 rounded-full \${trend === "up"
              ? gradient
                ? "bg-green-500/20 text-green-700"
                : "bg-green-100 text-green-700"
              : gradient
                ? "bg-red-500/20 text-red-200"
                : "bg-red-100 text-red-700"
              }\`}
          >
            {trend === "up" ? (
              <ArrowUp className="w-3 h-3" />
            ) : (
              <ArrowDown className="w-3 h-3" />
            )}
            <span className="text-xs">{change}</span>
          </div>
        </div>
      </div>
    </div>
  </Card>
);

const InsightCard = ({
  title,
  subtitle,
  progress,
  icon,
  color = "primary",
  actionLabel = "View Details",
  trending,
  details,
  id,
}: {
  title: string;
  subtitle: string;
  progress: number;
  icon: React.ReactNode;
  color?: "primary" | "secondary" | "success" | "error";
  actionLabel?: string;
  trending?: "up" | "down" | "stable";
  details?: string[];
  id: string;
}) => {
  const isExpanded = expandedInsights.has(id);

  const toggleExpanded = () => {
    const newExpanded = new Set(expandedInsights);
    if (isExpanded) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedInsights(newExpanded);
  };

  return (
    <Card
      className={\`hover:shadow-elevation-2 transition-all duration-300 border border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface] group \${isExpanded && details ? "min-h-fit" : "h-full"}\`}
    >
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div
            className={\`p-3 rounded-xl bg-[--md-sys-color-\${color}-container] group-hover:scale-110 transition-transform duration-300\`}
          >
            <div className={\`w-5 h-5 text-[--md-sys-color-\${color}]\`}>
              {icon}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {trending && (
              <div
                className={\`p-1 rounded \${trending === "up"
                  ? "bg-green-100 text-green-600"
                  : trending === "down"
                    ? "bg-red-100 text-red-600"
                    : "bg-gray-100 text-gray-600"
                  }\`}
              >
                {trending === "up" ? (
                  <TrendingUp className="w-3 h-3" />
                ) : trending === "down" ? (
                  <TrendingDown className="w-3 h-3" />
                ) : (
                  <Activity className="w-3 h-3" />
                )}
              </div>
            )}
            <Chip label={\`\${progress}%\`} size="small" color={color} />
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-bold text-[--md-sys-color-on-surface] group-hover:text-opacity-90 transition-colors">
              {title}
            </h3>
            <p className="text-body-small text-[--md-sys-color-on-surface-variant] mt-1">
              {subtitle}
            </p>
          </div>

          <div className="space-y-2">
            <ProgressIndicator
              value={progress}
              color={color}
              className="h-2 transition-all duration-300 rounded-full group-hover:h-3"
            />
            {details && (
              <div
                className={\`space-y-1 transition-all duration-300 overflow-hidden \${isExpanded
                  ? "max-h-40 opacity-100 mt-3"
                  : "max-h-0 opacity-0"
                  }\`}
              >
                {details.map((detail, index) => (
                  <p
                    key={index}
                    className="text-xs text-[--md-sys-color-on-surface-variant]"
                  >
                    • {detail}
                  </p>
                ))}
              </div>
            )}
          </div>

          <Button
            variant="text"
            size="medium"
            className="w-full justify-between text-body-small text-[--md-sys-color-primary] hover:text-[--md-sys-color-primary-hover] group-hover:bg-[--md-sys-color-primary-container-low] transition-colors duration-200"
            onClick={details ? toggleExpanded : undefined}
          >
            {actionLabel}
            {details ? (
              <ChevronDown
                className={\`w-4 h-4 transition-transform duration-300 \${isExpanded ? "rotate-180" : ""}\`}
              />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>
    </Card>
  );
};

const QuickActionCard = ({
  icon,
  title,
  description,
  buttonText,
  color = "primary",
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  buttonText: string;
  color?: "primary" | "secondary" | "success" | "error";
  onClick?: () => void;
}) => (
  <Card
    className="p-6 hover:shadow-elevation-2 transition-all duration-300 border border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface] group cursor-pointer"
    onClick={onClick}
  >
    <div className="flex items-start gap-4">
      <div
        className={\`p-3 rounded-xl bg-[--md-sys-color-\${color}-container] group-hover:scale-110 transition-transform duration-300\`}
      >
        <div className={\`w-6 h-6 text-[--md-sys-color-\${color}]\`}>{icon}</div>
      </div>
      <div className="flex-1 space-y-3">
        <div>
          <h4 className="text-title-medium font-semibold text-[--md-sys-color-on-surface] group-hover:text-opacity-90 transition-colors">
            {title}
          </h4>
          <p className="text-xs text-[--md-sys-color-on-surface-variant] mt-1">
            {description}
          </p>
        </div>
        <Button
          variant="outlined"
          size="medium"
          className="group-hover:bg-[--md-sys-color-surface-container] transition-colors"
        >
          {buttonText}
        </Button>
      </div>
    </div>
  </Card>
);`}
                />

                <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add this complete dashboard code inside your page, between the{" "}
                  <code>&lt;ThemeProvider&gt;</code> tags:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`<div className="w-full flex justify-center">
  <div className="w-full max-w-[1440px] mx-auto p-6 space-y-8">
    {/* Enhanced Header Section */}
    <div className="space-y-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-3">
          <div className="flex items-start gap-4">
            <div className="p-2 rounded-xl bg-[--md-sys-color-primary-container] mt-1">
              <BarChart3 className="w-6 h-6 text-[--md-sys-color-primary]" />
            </div>
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-3">
                <h1 className="text-3xl lg:text-display-medium font-medium text-[--md-sys-color-on-surface]">
                  Analytics Dashboard
                </h1>
                <div className="flex items-center gap-2 mt-1">
                  <div className={\`w-3 h-3 rounded-full \${isLiveMode ? "bg-green-500 animate-pulse" : "bg-gray-400"}\`} />
                  <span className="text-body-small text-[--md-sys-color-on-surface-variant]">
                    {isLiveMode ? "Live" : "Static"}
                  </span>
                </div>
              </div>
              <p className="text-base text-[--md-sys-color-on-surface-variant] flex items-center gap-2">
                <Globe className="w-4 h-4" />
                Welcome back!
                <span className="text-xs opacity-75">
                  Last Activity: {currentTime.toLocaleTimeString()}
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-body-small text-[--md-sys-color-on-surface-variant]">Live Mode</span>
            <Switch checked={isLiveMode} onChange={setIsLiveMode} size="medium" />
          </div>
          <Button variant="outlined" size="medium" startIcon={<Share2 className="w-4 h-4" />}>
            Share Report
          </Button>
          <Button variant="outlined" size="medium" startIcon={<RefreshCw className="w-4 h-4" />}>
            Refresh Data
          </Button>
        </div>
      </div>

      {/* Enhanced Alert Banners */}
      <div className="space-y-3">
        <Alert
          type="success"
          action={
            <Button
              variant="filled"
              size="medium"
              color="success"
              endIcon={<Eye className="w-4 h-4" />}
              className="bg-[--md-sys-color-success] text-white hover:bg-[--md-sys-color-success-hover] transition-colors duration-200"
            >
              View Details
            </Button>
          }
        >
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4" />
            <span>
              <strong>Great News!</strong> Your loyalty program achieved 98.5% member satisfaction this month!
            </span>
          </div>
        </Alert>

        <Alert
          type="info"
          action={
            <Button
              variant="text"
              size="medium"
              endIcon={<Settings className="w-4 h-4" />}
            >
              Configure
            </Button>
          }
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            <span>
              <strong>AI Insights:</strong> New personalization features are now available to boost engagement by up to 25%.
            </span>
          </div>
        </Alert>
      </div>
    </div>

    {/* Enhanced Key Metrics Grid */}
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard
        icon={<Coins className="w-6 h-6" />}
        title="Total Points Issued"
        value="2.4M"
        change="+12.5%"
        trend="up"
        color="primary"
        subtitle="This month"
      />
      <MetricCard
        icon={<Users className="w-6 h-6" />}
        title="Active Members"
        value="45.2K"
        change="+8.3%"
        trend="up"
        color="success"
        subtitle="+1.2K this week"
      />
      <MetricCard
        icon={<Gift className="w-6 h-6" />}
        title="Rewards Redeemed"
        value="18.7K"
        change="+15.2%"
        trend="up"
        color="secondary"
        subtitle="$125K value"
      />
      <MetricCard
        icon={<Heart className="w-6 h-6" />}
        title="Member Satisfaction"
        value="98.5%"
        change="+2.1%"
        trend="up"
        color="error"
        subtitle="Based on 2.1K reviews"
        gradient={true}
      />
    </div>

    {/* Main Content Grid */}
    <div className="grid grid-cols-1 gap-8 xl:grid-cols-4">
      {/* Left Content - 3/4 width */}
      <div className="space-y-8 xl:col-span-3">
        {/* Enhanced Analytics Chart */}
        <Card className="border border-[--md-sys-color-outline-variant] shadow-elevation-2 bg-[--md-sys-color-surface]">
          <div className="p-8">
            <div className="flex flex-col gap-4 mb-8 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-2">
                <h2 className="text-2xl lg:text-3xl font-bold text-[--md-sys-color-on-surface]">
                  Program Performance
                </h2>
                <p className="text-base text-[--md-sys-color-on-surface-variant]">
                  Real-time analytics and member engagement trends
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Tooltip title="Export as PDF">
                  <Button
                    variant="outlined"
                    size="medium"
                    startIcon={<Download className="w-4 h-4" />}
                  >
                    Export
                  </Button>
                </Tooltip>
                <Tooltip title="Chart Settings">
                  <Button
                    variant="outlined"
                    size="medium"
                    startIcon={<Settings className="w-4 h-4" />}
                  >
                    Configure
                  </Button>
                </Tooltip>
              </div>
            </div>

            <div className="h-96 rounded-2xl flex items-center justify-center relative overflow-hidden border border-[--md-sys-color-outline-variant]">
              <div className="z-10 space-y-4 text-center">
                <div className="flex justify-center">
                  <div className="p-6 rounded-2xl bg-white/20 backdrop-blur-sm">
                    <LineChart className="w-20 h-20 text-[--md-sys-color-primary]" />
                  </div>
                </div>
                <div className="space-y-3">
                  <p className="text-2xl font-bold text-[--md-sys-color-on-surface]">
                    Advanced Analytics Dashboard
                  </p>
                  <p className="text-base text-[--md-sys-color-on-surface-variant] max-w-md mx-auto">
                    Real-time insights into member behavior, campaign
                    performance, and program growth
                  </p>
                  <div className="flex flex-wrap justify-center gap-3 mt-4">
                    <Chip
                      label="Real-time Updates"
                      size="medium"
                      color="success"
                      className="px-4 py-2"
                    />
                    <Chip 
                      label="AI-Powered" 
                      size="medium" 
                      color="primary"
                      className="px-4 py-2"
                    />
                    <Chip
                      label="Interactive Charts"
                      size="medium"
                      color="secondary"
                      className="px-4 py-2"
                    />
                    <Chip 
                      label="Export Ready" 
                      size="medium" 
                      color="error"
                      className="px-4 py-2"
                    />
                  </div>
                </div>
              </div>

              {/* Decorative elements */}
              <div className="absolute w-12 h-12 rounded-full top-4 left-4 bg-white/10 animate-pulse" />
              <div className="absolute w-8 h-8 delay-1000 rounded-full bottom-4 right-4 bg-white/10 animate-pulse" />
              <div className="absolute w-6 h-6 delay-500 rounded-full top-1/2 left-8 bg-white/10 animate-pulse" />
            </div>
          </div>
        </Card>

        {/* Enhanced Recent Activity */}
        <Card className="border border-[--md-sys-color-outline-variant] shadow-elevation-2 bg-[--md-sys-color-surface]">
          <div className="p-8">
            <div className="flex flex-col gap-4 mb-8 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-2">
                <h2 className="text-2xl lg:text-3xl font-bold text-[--md-sys-color-on-surface]">
                  Member Activity Feed
                </h2>
                <p className="text-base text-[--md-sys-color-on-surface-variant]">
                  Real-time member interactions and program participation
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  variant="outlined"
                  size="medium"
                  startIcon={<Filter className="w-4 h-4" />}
                >
                  Filter Activity
                </Button>
                <Button
                  variant="outlined"
                  size="medium"
                  startIcon={<Download className="w-4 h-4" />}
                >
                  Export Data
                </Button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <Table
                data={recentActivity}
                columns={tableColumns}
                pagination={false}
                className="border-0"
                sortable={true}
                sortBy={sortBy}
                sortDirection={sortDirection}
                onSortChange={handleSortChange}
              />
            </div>
          </div>
        </Card>

        {/* Campaign Management Section */}
        <Card className="border border-[--md-sys-color-outline-variant] shadow-elevation-2 bg-[--md-sys-color-surface]">
          <div className="p-8">
            <div className="flex flex-col gap-4 mb-8 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-2">
                <h2 className="text-2xl lg:text-3xl font-bold text-[--md-sys-color-on-surface]">
                  Active Campaigns
                </h2>
                <p className="text-base text-[--md-sys-color-on-surface-variant]">
                  Monitor and manage your loyalty campaigns
                </p>
              </div>
              <Button
                variant="filled"
                startIcon={<Plus className="w-4 h-4" />}
                className="bg-[--md-sys-color-primary]"
              >
                Create Campaign
              </Button>
            </div>

            <div className="space-y-4">
              {campaignData.map((campaign) => (
                <Card
                  key={campaign.id}
                  className="p-6 border border-[--md-sys-color-outline-variant] hover:shadow-elevation-1 transition-all duration-300"
                >
                  <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
                    <div className="flex-1 space-y-4">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface] min-w-0 truncate">
                          {campaign.name}
                        </h3>
                        <div className="flex items-center gap-1.5 ml-7">
                          <Badge
                            color={
                              campaign.status === "Active"
                                ? "success"
                                : "secondary"
                            }
                            content={campaign.status}
                          >
                            <span />
                          </Badge>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-body-small md:grid-cols-4">
                        <div className="flex flex-col min-w-[100px]">
                          <span className="text-[--md-sys-color-on-surface-variant] mb-1">
                            Participants
                          </span>
                          <span className="font-semibold text-[--md-sys-color-on-surface] tabular-nums">
                            {campaign.participants}
                          </span>
                        </div>
                        <div className="flex flex-col min-w-[100px]">
                          <span className="text-[--md-sys-color-on-surface-variant] mb-1">
                            Conversion
                          </span>
                          <span className="font-semibold text-[--md-sys-color-success] tabular-nums">
                            {campaign.conversion}
                          </span>
                        </div>
                        <div className="flex flex-col min-w-[100px]">
                          <span className="text-[--md-sys-color-on-surface-variant] mb-1">
                            Budget
                          </span>
                          <span className="font-semibold text-[--md-sys-color-on-surface] tabular-nums">
                            {campaign.budget}
                          </span>
                        </div>
                        <div className="flex flex-col min-w-[100px]">
                          <span className="text-[--md-sys-color-on-surface-variant] mb-1">
                            Spent
                          </span>
                          <span className="font-semibold text-[--md-sys-color-on-surface] tabular-nums">
                            {campaign.spent}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center h-full gap-2 lg:self-start mt-7">
                      <Button
                        variant="outlined"
                        size="medium"
                        startIcon={<Edit3 className="w-4 h-4" />}
                        className="min-w-fit"
                        onClick={() => console.log('Editing campaign: ' + campaign.name)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="outlined"
                        size="medium"
                        startIcon={<Copy className="w-4 h-4" />}
                        className="min-w-fit"
                        onClick={() => console.log('Cloning campaign: ' + campaign.name)}
                      >
                        Clone
                      </Button>
                      <Button
                        variant="text"
                        size="icon"
                        className="min-w-fit p-2"
                        onClick={() => console.log('More options for campaign: ' + campaign.name)}
                      >
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Enhanced Sidebar - Right Panel */}
      <div className="space-y-6">
        {/* Quick Actions */}
        <div className="space-y-4">
          <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface] flex items-center gap-2">
            <Zap className="w-5 h-5" />
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 gap-3">
            <QuickActionCard
              icon={<UserPlus className="w-6 h-6" />}
              title="Add Members"
              description="Bulk import or individual enrollment"
              buttonText="Add Now"
              color="primary"
            />
            <QuickActionCard
              icon={<Gift className="w-6 h-6" />}
              title="Create Reward"
              description="Design new rewards and incentives"
              buttonText="Create"
              color="secondary"
            />
            <QuickActionCard
              icon={<Send className="w-6 h-6" />}
              title="Send Campaign"
              description="Launch targeted marketing campaigns"
              buttonText="Launch"
              color="success"
            />
          </div>
        </div>

        {/* Enhanced Insights */}
        <div className="space-y-4">
          <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface] flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Program Insights
          </h3>
          <div className="grid grid-cols-1 gap-4">
            <InsightCard
              id="retention"
              title="Member Retention"
              subtitle="30-day retention rate"
              progress={94}
              icon={<Shield className="w-5 h-5" />}
              color="success"
              actionLabel="Retention Analysis"
              trending="up"
              details={[
                "Increased by 5% this month",
                "Above industry average",
                "Tier 2+ members: 98%",
              ]}
            />
            <InsightCard
              id="engagement"
              title="Engagement Score"
              subtitle="Weekly engagement rate"
              progress={87}
              icon={<Flame className="w-5 h-5" />}
              color="primary"
              actionLabel="Engagement Report"
              trending="up"
              details={[
                "Mobile app: 92%",
                "Email campaigns: 78%",
                "Social media: 65%",
              ]}
            />
            <InsightCard
              id="tiers"
              title="Tier Distribution"
              subtitle="Member tier balance"
              progress={76}
              icon={<Crown className="w-5 h-5" />}
              color="secondary"
              actionLabel="Tier Analysis"
              trending="stable"
              details={[
                "Gold: 45%",
                "Silver: 35%",
                "Platinum: 15%",
                "Diamond: 5%",
              ]}
            />
          </div>
        </div>

        {/* Program Statistics */}
        <Card className="border border-[--md-sys-color-outline-variant] shadow-elevation-2 bg-[--md-sys-color-surface]">
          <div className="p-6">
            <div className="mb-6 space-y-1">
              <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface] flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Program Stats
              </h3>
              <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                Key performance indicators
              </p>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-body-small text-[--md-sys-color-on-surface-variant]">Conversion Rate</span>
                <Chip label="+12.5%" size="medium" color="success" className="px-4 py-2" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-body-small text-[--md-sys-color-on-surface-variant]">Avg. Order Value</span>
                <Chip label="$156" size="medium" color="primary" className="px-4 py-2" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-body-small text-[--md-sys-color-on-surface-variant]">Retention Rate</span>
                <Chip label="94.2%" size="medium" color="secondary" className="px-4 py-2" />
              </div>
            </div>
          </div>
        </Card>
      </div>
      </div>
    </div>
  </div>`}
                />
              </Accordion>
            </div>
          </Card>
        </section>

        {/* Best Practices Section */}
        <section className="mt-12 mb-8">
          <SectionHeader title="Best Practices" description="Guidelines for using the dashboard with proper accessibility and user experience." variant="h2" />

          <BestPractices
            variant="simple"
            doItems={[
              {
                text: "Prioritize key metrics",
                description:
                  "Display the most important KPIs prominently at the top",
              },
              {
                text: "Use consistent visual hierarchy",
                description:
                  "Maintain consistent spacing, typography, and color usage",
              },
              {
                text: "Enable responsive design",
                description: "Ensure dashboard works well on all device sizes",
              },
              {
                text: "Provide clear data context",
                description:
                  "Include time periods, comparisons, and trend indicators",
              },
              {
                text: "Use appropriate loading states",
                description:
                  "Show skeleton screens or progress indicators for data loading",
              },
              {
                text: "Implement proper tooltips",
                description:
                  "Add consistent tooltips to actions and provide context",
              },
            ]}
            dontItems={[
              {
                text: "Overcrowd with information",
                description:
                  "Avoid displaying too many metrics that overwhelm users",
              },
              {
                text: "Use inconsistent button colors",
                description:
                  "Maintain color harmony, especially on colored backgrounds",
              },
              {
                text: "Make buttons non-functional",
                description:
                  "All interactive elements should provide clear feedback",
              },
              {
                text: "Ignore accessibility standards",
                description:
                  "Ensure proper contrast, focus states, and ARIA labels",
              },
            ]}
          />
        </section>

        <PageNavigation
          previousPage={{
            title: "Tree View",
            path: "/docs/components/tree-view",
          }}
          nextPage={{
            title: "Navigation",
            path: "/docs/patterns/navigation",
          }}
        />
      </div>
    </div>
  );
};

export default Dashboard;
