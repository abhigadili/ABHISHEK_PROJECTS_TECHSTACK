import React, { useState, useEffect } from 'react';
import { Card, Button } from '@lm-org/rds';
import {
  BarChart3,
  CheckCircle,
  DollarSign,
  Users,
  TrendingUp,
  Clock,
  Trophy,
  Sparkles,
  Settings,
} from 'lucide-react';
import DashboardSkeleton from './DashboardSkeleton';

const Dashboard: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  
  // Simulate loading for demonstration
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000); // 2 seconds loading time

    return () => clearTimeout(timer);
  }, []);

  // Show skeleton loading while data is being fetched
  if (isLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="p-6 space-y-6 !bg-white">
      {/* Dashboard Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[--md-sys-color-on-surface]">
            Promotion Dashboard
          </h1>
          <p className="text-sm text-[--md-sys-color-on-surface-variant]">
            AI-powered insights and comprehensive analytics for your Earn & Burn promotions
          </p>
        </div>
      </div>

      {/* Key Metrics Widgets - First Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant]">Total Promotions</p>
              <p className="text-3xl font-bold text-[--md-sys-color-on-surface]">6</p>
              <p className="text-xs text-[--md-sys-color-success] flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                +2 this month
              </p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-[--md-sys-color-primary-container] flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-[--md-sys-color-primary]" />
            </div>
          </div>
        </Card>

        <Card className="p-6 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant]">Active Promotions</p>
              <p className="text-3xl font-bold text-[--md-sys-color-on-surface]">4</p>
              <p className="text-xs text-[--md-sys-color-success] flex items-center gap-1">
                <CheckCircle className="w-3 h-3" />
                67% active rate
              </p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-[--md-sys-color-success-container] flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-[--md-sys-color-success]" />
            </div>
          </div>
        </Card>

        <Card className="p-6 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant]">Total Value</p>
              <p className="text-3xl font-bold text-[--md-sys-color-on-surface]">$5.7M</p>
              <p className="text-xs text-[--md-sys-color-success] flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                +12% vs last month
              </p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-[--md-sys-color-secondary-container] flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-[--md-sys-color-secondary]" />
            </div>
          </div>
        </Card>

        <Card className="p-6 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[--md-sys-color-on-surface-variant]">Customer Engagement</p>
              <p className="text-3xl font-bold text-[--md-sys-color-on-surface]">8.2K</p>
              <p className="text-xs text-[--md-sys-color-success] flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                +18% this week
              </p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-[--md-sys-color-tertiary-container] flex items-center justify-center">
              <Users className="w-6 h-6 text-[--md-sys-color-tertiary]" />
            </div>
          </div>
        </Card>
      </div>

      {/* Second Row - 3 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Customer Engagement Metrics */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[--md-sys-color-primary] flex items-center justify-center">
                <Users className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-[--md-sys-color-on-primary-container]">Customer Engagement</h3>
                <p className="text-sm text-[--md-sys-color-on-primary-container] opacity-80">Real-time metrics</p>
              </div>
            </div>
            <Button variant="outlined">
              View All
            </Button>
          </div>
          
          <div className="space-y-3">
            {/* Active Users */}
            <div className="flex items-center justify-between p-3 bg-white/20 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-[--md-sys-color-success] flex items-center justify-center">
                  <Users className="w-3 h-3 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-[--md-sys-color-on-primary-container]">Active Users</p>
                  <p className="text-xs text-[--md-sys-color-on-primary-container] opacity-80">24h</p>
              </div>
            </div>
              <div className="text-right">
                <p className="text-lg font-bold text-[--md-sys-color-on-primary-container]">2,847</p>
                <p className="text-xs text-[--md-sys-color-success] flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  +12.5%
                </p>
                </div>
              </div>

            {/* Engagement Rate */}
            <div className="flex items-center justify-between p-3 bg-white/20 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-[--md-sys-color-primary] flex items-center justify-center shadow-sm">
                  <TrendingUp className="w-3 h-3 text-white" />
            </div>
                <div>
                  <p className="text-sm font-medium text-[--md-sys-color-on-primary-container]">Engagement Rate</p>
                  <p className="text-xs text-[--md-sys-color-on-primary-container] opacity-80">Average</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-[--md-sys-color-on-primary-container]">68.2%</p>
                <p className="text-xs text-[--md-sys-color-success] flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  +3.2%
                </p>
            </div>
          </div>

            {/* Session Duration */}
            <div className="flex items-center justify-between p-3 bg-white/20 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-[--md-sys-color-warning] flex items-center justify-center">
                  <Clock className="w-3 h-3 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-[--md-sys-color-on-primary-container]">Avg. Session</p>
                  <p className="text-xs text-[--md-sys-color-on-primary-container] opacity-80">Duration</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-[--md-sys-color-on-primary-container]">4m 32s</p>
                <p className="text-xs text-[--md-sys-color-success] flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  +18s
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Top Performing Promotions */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[--md-sys-color-primary] flex items-center justify-center">
                <Trophy className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-[--md-sys-color-on-primary-container]">Top Performers</h3>
                <p className="text-sm text-[--md-sys-color-on-primary-container] opacity-80">Best performing promotions</p>
              </div>
            </div>
            <Button variant="outlined">
              View All
            </Button>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-white/20 rounded-lg">
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[--md-sys-color-primary] flex items-center justify-center">
                  <span className="text-xs font-bold text-white">1</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-[--md-sys-color-on-primary-container]">Welcome Bonus</p>
                  <p className="text-xs text-[--md-sys-color-on-primary-container] opacity-80">85% conversion</p>
                </div>
              </div>
              <TrendingUp className="w-4 h-4 text-[--md-sys-color-success]" />
            </div>
            <div className="flex items-center justify-between p-3 bg-white/20 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[--md-sys-color-secondary] flex items-center justify-center">
                  <span className="text-xs font-bold text-white">2</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-[--md-sys-color-on-primary-container]">Spend $100 Get 500 Points</p>
                  <p className="text-xs text-[--md-sys-color-on-primary-container] opacity-80">67% conversion</p>
                </div>
              </div>
              <TrendingUp className="w-4 h-4 text-[--md-sys-color-success]" />
            </div>
            <div className="flex items-center justify-between p-3 bg-white/20 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[--md-sys-color-error] flex items-center justify-center">
                  <span className="text-xs font-bold text-white">3</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-[--md-sys-color-on-primary-container]">Redeem 1000 Points for $10</p>
                  <p className="text-xs text-[--md-sys-color-on-primary-container] opacity-80">50% conversion</p>
                </div>
              </div>
              <TrendingUp className="w-4 h-4 text-[--md-sys-color-success]" />
            </div>
          </div>
        </Card>

        {/* Recent Activity */}
        <Card className="p-6 bg-[--md-sys-color-tertiary-container]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[--md-sys-color-primary] flex items-center justify-center">
                <Clock className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-[--md-sys-color-on-tertiary-container]">Recent Activity</h3>
                <p className="text-sm text-[--md-sys-color-on-tertiary-container] opacity-80">Latest transactions</p>
              </div>
            </div>
            <Button variant="outlined">
              View All
            </Button>
          </div>
          <div>
            <div className="flex items-center gap-3 p-3 bg-white/20 rounded-lg">
              <div className="w-2 h-2 bg-[--md-sys-color-success] rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm text-[--md-sys-color-on-tertiary-container] font-medium">Welcome Bonus activated</p>
                <p className="text-xs text-[--md-sys-color-on-tertiary-container] opacity-80">2 hours ago</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-white/20 rounded-lg">
              <div className="w-2 h-2 bg-[--md-sys-color-primary] rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm text-[--md-sys-color-on-tertiary-container] font-medium">New promotion created: Flash Sale Points</p>
                <p className="text-xs text-[--md-sys-color-on-tertiary-container] opacity-80">1 day ago</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-white/20 rounded-lg">
              <div className="w-2 h-2 bg-[--md-sys-color-warning] rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm text-[--md-sys-color-on-tertiary-container] font-medium">Birthday Bonus expired</p>
                <p className="text-xs text-[--md-sys-color-on-tertiary-container] opacity-80">3 days ago</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-white/20 rounded-lg">
              <div className="w-2 h-2 bg-[--md-sys-color-success] rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm text-[--md-sys-color-on-tertiary-container] font-medium">Spend $100 promotion updated</p>
                <p className="text-xs text-[--md-sys-color-on-tertiary-container] opacity-80">1 week ago</p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Third Row - 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue & Redemption Trends Chart */}
        <Card className="p-6">

          <div className="flex items-center mb-4">
            <div className="w-10 h-10 rounded-lg bg-[--md-sys-color-primary] flex items-center justify-center mr-2">
              <BarChart3 className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">Revenue & Redemption Trends</h3>
              <p className="text-sm text-[--md-sys-color-on-surface-variant]">Last 7 days performance</p>
            </div>
          </div>
          
          {/* Enhanced Key Metrics */}
          <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-[--md-sys-color-outline-variant]/20 mb-5">
            <div className="text-center p-4 bg-[--md-sys-color-primary-container] rounded-xl">
              <div className="w-10 h-10 mx-auto mb-3 rounded-full bg-[--md-sys-color-primary] flex items-center justify-center shadow-lg">
                <DollarSign className="w-5 h-5 text-white" />
              </div>
              <p className="text-2xl font-bold text-[--md-sys-color-on-primary-container] mb-1">$2.4M</p>
              <p className="text-sm text-[--md-sys-color-on-primary-container]/80 font-medium">Total Revenue</p>
            </div>
            <div className="text-center p-4 bg-white rounded-xl !bg-[#FFE7D1]">
              <div className="w-10 h-10 mx-auto mb-3 rounded-full bg-[--md-sys-color-secondary] flex items-center justify-center shadow-lg">
                <Trophy className="w-5 h-5 text-white" />
              </div>
              <p className="text-2xl font-bold text-[--md-sys-color-on-surface] mb-1">1.2M</p>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] font-medium">Points Redeemed</p>
            </div>
          </div>
          {/* Enhanced Chart Visualization */}
          <div className="space-y-6">
            {/* Revenue Chart */}
            <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-[--md-sys-color-outline-variant]/10">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-gradient-to-r from-[--md-sys-color-primary] to-[--md-sys-color-primary-container]"></div>
                  <span className="text-sm font-semibold text-[--md-sys-color-on-surface]">Revenue Generated</span>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[--md-sys-color-success]" />
                  <span className="text-sm font-bold text-[--md-sys-color-success] bg-[--md-sys-color-success-container] px-2 py-1 rounded-full">+24.5%</span>
                </div>
              </div>
              
              {/* Enhanced Line Chart */}
              <div className="relative h-16">
                <svg className="w-full h-full" viewBox="0 0 300 60">
                  <defs>
                    <linearGradient id="revenueGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="var(--md-sys-color-primary)" stopOpacity="0.3"/>
                      <stop offset="100%" stopColor="var(--md-sys-color-primary)" stopOpacity="0.05"/>
                    </linearGradient>
                  </defs>
                  
                  {/* Area under curve */}
                  <path
                    d="M 0,50 L 50,45 L 100,55 L 150,35 L 200,40 L 250,20 L 300,15 L 300,60 L 0,60 Z"
                    fill="url(#revenueGradient)"
                  />
                  
                  {/* Line */}
                  <path
                    d="M 0,50 L 50,45 L 100,55 L 150,35 L 200,40 L 250,20 L 300,15"
                    stroke="var(--md-sys-color-primary)"
                    strokeWidth="2.5"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  
                  {/* Data points */}
                  {[
                    {x: 0, y: 50}, {x: 50, y: 45}, {x: 100, y: 55}, 
                    {x: 150, y: 35}, {x: 200, y: 40}, {x: 250, y: 20}, {x: 300, y: 15}
                  ].map((point, i) => (
                    <circle
                      key={i}
                      cx={point.x}
                      cy={point.y}
                      r="3"
                      fill="var(--md-sys-color-primary)"
                      stroke="white"
                      strokeWidth="2"
                    />
                  ))}
                </svg>
              </div>
              
              <div className="flex justify-between text-xs text-[--md-sys-color-on-surface-variant] mt-2 font-medium">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => (
                  <span key={i}>{day}</span>
                ))}
              </div>
            </div>
          </div>

        </Card>

        {/* AI Insights & Recommendations */}
        <Card className="p-6">
          <div className="flex items-center mb-4">
            <div className="w-10 h-10 rounded-lg bg-[--md-sys-color-primary] flex items-center justify-center mr-2">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">AI Insights</h3>
              <p className="text-sm text-[--md-sys-color-on-surface-variant]">Smart recommendations</p>
            </div>
          </div>

          <div className="space-y-3">
            {/* Peak Performance Insight */}
            <div className="p-3 bg-[--md-sys-color-primary-container] rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[--md-sys-color-primary]" />
                  <span className="text-sm font-medium text-[--md-sys-color-on-primary-container]">Peak Performance</span>
                </div>
                <span className="text-xs font-bold text-[--md-sys-color-success] bg-[--md-sys-color-success-container] px-2 py-1 rounded-full">
                  +34%
                </span>
              </div>
              <p className="text-xs text-[--md-sys-color-on-primary-container]/90">
                Weekends perform 34% better. Increase weekend offers.
              </p>
            </div>

            {/* Customer Opportunity */}
            <div className="p-3 bg-[--md-sys-color-tertiary-container] rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[--md-sys-color-tertiary]" />
                  <span className="text-sm font-medium text-[--md-sys-color-on-tertiary-container]">Customer Opportunity</span>
                </div>
                <span className="text-xs font-bold text-[--md-sys-color-tertiary] bg-white/20 px-2 py-1 rounded-full">
                  2,340
                </span>
              </div>
              <p className="text-xs text-[--md-sys-color-on-tertiary-container]/90">
                2,340 customers near redemption threshold. Send targeted offers.
              </p>
            </div>

            {/* Optimization Alert */}
            <div className="p-3 bg-[--md-sys-color-warning-container] rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Settings className="w-4 h-4 text-[--md-sys-color-warning]" />
                  <span className="text-sm font-medium text-[--md-sys-color-on-warning-container]">Optimization Alert</span>
                </div>
                <span className="text-xs font-bold text-[--md-sys-color-error] bg-white/20 px-2 py-1 rounded-full">
                  Low
                </span>
              </div>
              <p className="text-xs text-[--md-sys-color-on-warning-container]/90">
                "Flash Sale Points" has low engagement (23%). Adjust reward value.
              </p>
            </div>

                        {/* Customer Opportunity */}
                        <div className="p-3 bg-[--md-sys-color-tertiary-container] rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[--md-sys-color-tertiary]" />
                  <span className="text-sm font-medium text-[--md-sys-color-on-tertiary-container]">Customer Opportunity</span>
                </div>
                <span className="text-xs font-bold text-[--md-sys-color-tertiary] bg-white/20 px-2 py-1 rounded-full">
                  2,340
                </span>
              </div>
              <p className="text-xs text-[--md-sys-color-on-tertiary-container]/90">
                2,340 customers near redemption threshold. Send targeted offers.
              </p>
            </div>
          </div>

          {/* Compact Action Buttons */}
          <div className="flex gap-2 mt-4">
            <Button variant="outlined" className="flex-1 bg-[--md-sys-color-surface]">
              View All
          </Button>
        </div>
      </Card>
      </div>
    </div>
  );
};

export default Dashboard;
