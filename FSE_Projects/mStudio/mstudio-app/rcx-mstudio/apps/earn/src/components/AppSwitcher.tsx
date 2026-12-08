import React, { useState } from 'react';
import { AppSwitcher, Button, GlobalSearch, type IApp } from '@lm-org/rds';
import { 
  BarChart3, 
  Settings, 
  Users, 
  ShoppingBag, 
  FileText,
  Bell,
  User,
  Home,
  TrendingUp,
  Shield,
  MoreHorizontal,
  Search
} from 'lucide-react';

const AppSwitcherComponent: React.FC = () => {
  const [currentApp, setCurrentApp] = useState<IApp | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const apps: IApp[] = [
    {
      id: "earn-burn",
      name: "Earn & Burn",
      description: "Points earning and redemption system",
      icon: <BarChart3 className="w-6 h-6" />,
      status: "active",
      defaultPath: "/earn-burn",
      navigationItems: [
        {
          id: "dashboard",
          label: "Dashboard",
          description: "Main dashboard overview",
          icon: Home,
          path: "/dashboard",
        },
        {
          id: "earn-burn-overview",
          label: "Earn & Burn Overview",
          description: "Points earning and redemption overview",
          icon: TrendingUp,
          path: "/earn-burn-overview",
        },
        {
          id: "advanced-rules",
          label: "Advanced Rules",
          description: "Configure advanced earning and burning rules",
          icon: Shield,
          path: "/advanced-rules",
        },
        {
          id: "others",
          label: "Others",
          description: "Additional settings and configurations",
          icon: MoreHorizontal,
          path: "/others",
        }
      ]
    },
    {
      id: "streaks",
      name: "Streaks",
      description: "User engagement and streak tracking",
      icon: <Users className="w-6 h-6" />,
      status: "disabled",
      defaultPath: "/streaks",
      navigationItems: [
        {
          id: "dashboard",
          label: "Dashboard",
          description: "Streak analytics and insights",
          icon: BarChart3,
          path: "/dashboard",
        }
      ]
    },
    {
      id: "tier-management",
      name: "Tier Management",
      description: "Customer tier and level management",
      icon: <Settings className="w-6 h-6" />,
      status: "disabled",
      defaultPath: "/tier-management",
      navigationItems: [
        {
          id: "tiers",
          label: "Tier Configuration",
          description: "Configure customer tiers",
          icon: Settings,
          path: "/tiers",
        },
        {
          id: "benefits",
          label: "Tier Benefits",
          description: "Manage tier-specific benefits",
          icon: BarChart3,
          path: "/benefits",
        }
      ]
    },
    {
      id: "member-care-portal",
      name: "Member Care Portal",
      description: "Customer support and care management",
      icon: <Users className="w-6 h-6" />,
      status: "disabled",
      defaultPath: "/member-care",
      navigationItems: [
        {
          id: "tickets",
          label: "Support Tickets",
          description: "Manage customer support tickets",
          icon: FileText,
          path: "/tickets",
        },
        {
          id: "knowledge-base",
          label: "Knowledge Base",
          description: "Customer help articles",
          icon: FileText,
          path: "/knowledge-base",
        }
      ]
    },
    {
      id: "feedxchange",
      name: "FeedXchange",
      description: "Data feed and integration management",
      icon: <ShoppingBag className="w-6 h-6" />,
      status: "disabled",
      defaultPath: "/feedxchange",
      navigationItems: [
        {
          id: "feeds",
          label: "Data Feeds",
          description: "Manage data feed integrations",
          icon: ShoppingBag,
          path: "/feeds",
        },
        {
          id: "integrations",
          label: "Integrations",
          description: "Third-party integrations",
          icon: Settings,
          path: "/integrations",
        }
      ]
    }
  ];

  // Set the current app to Earn & Burn by default
  React.useEffect(() => {
    if (!currentApp) {
      setCurrentApp(apps[0]);
    }
  }, [currentApp]);

  const handleAppChange = (app: IApp) => {
    setCurrentApp(app);
    // Here you would typically navigate to the selected app
    console.log('Switching to app:', app.name);
  };

  const handleNavigationChange = (navigation: any) => {
    // Handle navigation changes from search
    console.log('Navigation change:', navigation);
  };

  if (!currentApp) {
    return null;
  }

  return (
    <>
      <div className="flex items-center justify-between w-full gap-4">
        {/* App Switcher on the left */}
        <div className="flex items-center">
          <AppSwitcher
            apps={apps}
            currentApp={currentApp}
            onAppChange={handleAppChange}
            className="flex-shrink-0"
          />
        </div>
        
        {/* Header actions on the right */}
        <div className="flex items-center gap-1">
          <Button 
            size="icon" 
            iconVariant="standard"
            className="hover:bg-[--md-sys-color-surface-container-hover] transition-colors"
            title="Search"
            onClick={() => setIsSearchOpen(true)}
          >
            <Search className="w-5 h-5" />
          </Button>
          <Button 
            size="icon" 
            iconVariant="standard"
            className="hover:bg-[--md-sys-color-surface-container-hover] transition-colors"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
          </Button>
          <div className="w-8 h-8 bg-[--md-sys-color-primary] rounded-full flex items-center justify-center cursor-pointer hover:bg-[--md-sys-color-primary-container] transition-colors ml-2" title="User Profile">
            <User className="w-4 h-4 text-[--md-sys-color-on-primary]" />
          </div>
        </div>
      </div>

      {/* Global Search Modal */}
      <GlobalSearch
        apps={apps}
        currentApp={currentApp}
        onAppChange={handleAppChange}
        onNavigationChange={handleNavigationChange}
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </>
  );
};

export default AppSwitcherComponent;
