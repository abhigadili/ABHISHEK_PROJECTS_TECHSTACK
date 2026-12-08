import {
  Activity,
  Award,
  Download,
  Edit,
  Eye,
  Gift,
  Mail,
  MessageSquare,
  MoreVertical,
  Phone,
  Share2,
  ShoppingCart,
  Star,
  Table,
  Target,
  Trash2,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";

import { BestPractices } from "../../components/BestPractices";
import { CodeBlock } from "../../components/CodeBlock";
import { Accordion } from "../../components/common/Accordion/Accordion";
import { Avatar } from "../../components/common/Avatar/Avatar";
import { Button } from "../../components/common/Button/Button";
import { Chip } from "../../components/common/Chip/Chip";
import { Drawer } from "../../components/common/Drawer/Drawer";
import { Menu } from "../../components/common/Menu/Menu";
import { ProgressIndicator } from "../../components/common/ProgressIndicator/ProgressIndicator";
import {
  AdvancedDataGrid,
  GridColDef,
  GridRenderCellParams,
} from "../../components/common/Table";
import { SectionHeader } from "../../components/common/SectionHeader";
import {
  StyledTab,
  StyledTabs,
  Tab,
  TabPanel,
  Tabs,
} from "../../components/common/Tabs/Tabs";
import { Tooltip } from "../../components/common/Tooltip/Tooltip";
import { Typography } from "../../components/common/Typography/Typography";
import { PageHeader } from "../../components/PageHeader";
import { ComponentPageSkeleton } from "../../components/ComponentPageSkeleton";

// Interfaces
interface LoyaltyMember {
  id: string;
  memberId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  tier: "Bronze" | "Silver" | "Gold" | "Platinum" | "Diamond";
  status: "Active" | "Inactive" | "Suspended" | "Pending";
  points: number;
  lifetimePoints: number;
  joinDate: string;
  lastActivity: string;
  totalSpent: number;
  avgOrderValue: number;
  orderCount: number;
  rewardsRedeemed: number;
  referralCount: number;
  location: string;
  preferences: string[];
  tags: string[];
  notes: string;
  assignedManager: {
    name: string;
    email: string;
    avatar: string;
  };
  nextReward: {
    name: string;
    pointsRequired: number;
    currentProgress: number;
  };
}

const DataDisplay = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [selectedMember, setSelectedMember] = useState<any>(null);
  const [showMemberDrawer, setShowMemberDrawer] = useState(false);
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedRowForMenu, setSelectedRowForMenu] = useState<any>(null);
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const handleMemberSelect = (member: any) => {
    setSelectedMember(member);
    setShowMemberDrawer(true);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, row: any) => {
    setMenuAnchorEl(event.currentTarget);
    setSelectedRowForMenu(row);
  };

  const handleMenuClose = () => {
    setMenuAnchorEl(null);
    setSelectedRowForMenu(null);
  };

  const handleMenuAction = (action: string) => {
    if (selectedRowForMenu) {
      console.log(`Action: ${action} for member:`, selectedRowForMenu.memberId);
      // Handle different actions here
      switch (action) {
        case "delete":
          // Handle delete action
          break;
        case "download":
          // Handle download action
          break;
        case "share":
          // Handle share action
          break;
        case "favorite":
          // Handle favorite action
          break;
        case "addToGroup":
          // Handle add to group action
          break;
        case "sendEmail":
          // Handle send email action
          break;
        case "call":
          // Handle call action
          break;
        case "message":
          // Handle message action
          break;
        default:
          break;
      }
    }
    handleMenuClose();
  };

  // Sample data for loyalty members
  const loyaltyMembers: LoyaltyMember[] = useMemo(
    () => [
      {
        id: "1",
        memberId: "LM001",
        firstName: "Sarah",
        lastName: "Johnson",
        email: "sarah.johnson@email.com",
        phone: "+1 (555) 123-4567",
        tier: "Diamond",
        status: "Active",
        points: 15420,
        lifetimePoints: 89250,
        joinDate: "2020-03-15",
        lastActivity: "2024-01-15",
        totalSpent: 12500,
        avgOrderValue: 250,
        orderCount: 50,
        rewardsRedeemed: 23,
        referralCount: 8,
        location: "New York, NY",
        preferences: ["Electronics", "Fashion", "Home & Garden"],
        tags: ["VIP", "Early Adopter", "High Value"],
        notes: "Premium customer, responds well to personalized offers",
        assignedManager: {
          name: "Alex Chen",
          email: "alex.chen@company.com",
          avatar: "AC",
        },
        nextReward: {
          name: "Free Premium Delivery",
          pointsRequired: 20000,
          currentProgress: 15420,
        },
      },
      {
        id: "2",
        memberId: "LM002",
        firstName: "Michael",
        lastName: "Rodriguez",
        email: "michael.rodriguez@email.com",
        phone: "+1 (555) 234-5678",
        tier: "Gold",
        status: "Active",
        points: 8750,
        lifetimePoints: 45600,
        joinDate: "2021-07-22",
        lastActivity: "2024-01-14",
        totalSpent: 6800,
        avgOrderValue: 180,
        orderCount: 38,
        rewardsRedeemed: 15,
        referralCount: 5,
        location: "Los Angeles, CA",
        preferences: ["Sports", "Outdoor", "Technology"],
        tags: ["Sports Enthusiast", "Tech Savvy"],
        notes: "Engages well with sports-related campaigns",
        assignedManager: {
          name: "Lisa Wang",
          email: "lisa.wang@company.com",
          avatar: "LW",
        },
        nextReward: {
          name: "25% Off Next Purchase",
          pointsRequired: 10000,
          currentProgress: 8750,
        },
      },
      {
        id: "3",
        memberId: "LM003",
        firstName: "Emma",
        lastName: "Thompson",
        email: "emma.thompson@email.com",
        phone: "+1 (555) 345-6789",
        tier: "Silver",
        status: "Active",
        points: 4200,
        lifetimePoints: 18900,
        joinDate: "2022-01-10",
        lastActivity: "2024-01-13",
        totalSpent: 3200,
        avgOrderValue: 120,
        orderCount: 27,
        rewardsRedeemed: 8,
        referralCount: 3,
        location: "Chicago, IL",
        preferences: ["Books", "Home & Garden", "Beauty"],
        tags: ["Book Lover", "Home Decor"],
        notes: "Prefers email communication, responds to book-related offers",
        assignedManager: {
          name: "David Kim",
          email: "david.kim@company.com",
          avatar: "DK",
        },
        nextReward: {
          name: "Free Shipping",
          pointsRequired: 5000,
          currentProgress: 4200,
        },
      },
      {
        id: "4",
        memberId: "LM004",
        firstName: "James",
        lastName: "Wilson",
        email: "james.wilson@email.com",
        phone: "+1 (555) 456-7890",
        tier: "Bronze",
        status: "Inactive",
        points: 850,
        lifetimePoints: 850,
        joinDate: "2023-06-05",
        lastActivity: "2023-12-20",
        totalSpent: 650,
        avgOrderValue: 130,
        orderCount: 5,
        rewardsRedeemed: 0,
        referralCount: 0,
        location: "Miami, FL",
        preferences: ["Electronics", "Gaming"],
        tags: ["New Member", "Gamer"],
        notes: "Inactive for 3+ months, needs re-engagement campaign",
        assignedManager: {
          name: "Maria Garcia",
          email: "maria.garcia@company.com",
          avatar: "MG",
        },
        nextReward: {
          name: "Welcome Bonus",
          pointsRequired: 1000,
          currentProgress: 850,
        },
      },
      {
        id: "5",
        memberId: "LM005",
        firstName: "Lisa",
        lastName: "Brown",
        email: "lisa.brown@email.com",
        phone: "+1 (555) 567-8901",
        tier: "Platinum",
        status: "Active",
        points: 11200,
        lifetimePoints: 67800,
        joinDate: "2020-11-08",
        lastActivity: "2024-01-12",
        totalSpent: 8900,
        avgOrderValue: 220,
        orderCount: 41,
        rewardsRedeemed: 19,
        referralCount: 12,
        location: "Seattle, WA",
        preferences: ["Technology", "Fashion", "Travel"],
        tags: ["Tech Enthusiast", "Frequent Traveler"],
        notes: "High-value customer, excellent referral source",
        assignedManager: {
          name: "Sarah Lee",
          email: "sarah.lee@company.com",
          avatar: "SL",
        },
        nextReward: {
          name: "Exclusive VIP Event",
          pointsRequired: 15000,
          currentProgress: 11200,
        },
      },
      {
        id: "6",
        memberId: "LM006",
        firstName: "Robert",
        lastName: "Davis",
        email: "robert.davis@email.com",
        phone: "+1 (555) 678-9012",
        tier: "Gold",
        status: "Active",
        points: 9200,
        lifetimePoints: 52300,
        joinDate: "2021-04-18",
        lastActivity: "2024-01-16",
        totalSpent: 7200,
        avgOrderValue: 200,
        orderCount: 36,
        rewardsRedeemed: 14,
        referralCount: 7,
        location: "Austin, TX",
        preferences: ["Technology", "Music", "Fitness"],
        tags: ["Tech Professional", "Music Lover"],
        notes: "Regular customer, interested in tech and music products",
        assignedManager: {
          name: "Alex Chen",
          email: "alex.chen@company.com",
          avatar: "AC",
        },
        nextReward: {
          name: "Premium Music Subscription",
          pointsRequired: 12000,
          currentProgress: 9200,
        },
      },
      {
        id: "7",
        memberId: "LM007",
        firstName: "Jennifer",
        lastName: "Martinez",
        email: "jennifer.martinez@email.com",
        phone: "+1 (555) 789-0123",
        tier: "Silver",
        status: "Active",
        points: 3800,
        lifetimePoints: 15600,
        joinDate: "2022-08-30",
        lastActivity: "2024-01-14",
        totalSpent: 2800,
        avgOrderValue: 140,
        orderCount: 20,
        rewardsRedeemed: 6,
        referralCount: 2,
        location: "Denver, CO",
        preferences: ["Outdoor", "Health", "Beauty"],
        tags: ["Outdoor Enthusiast", "Health Conscious"],
        notes: "Prefers outdoor and health-related products",
        assignedManager: {
          name: "Lisa Wang",
          email: "lisa.wang@company.com",
          avatar: "LW",
        },
        nextReward: {
          name: "Free Health Checkup",
          pointsRequired: 5000,
          currentProgress: 3800,
        },
      },
      {
        id: "8",
        memberId: "LM008",
        firstName: "Christopher",
        lastName: "Anderson",
        email: "christopher.anderson@email.com",
        phone: "+1 (555) 890-1234",
        tier: "Bronze",
        status: "Pending",
        points: 1200,
        lifetimePoints: 1200,
        joinDate: "2023-12-01",
        lastActivity: "2024-01-10",
        totalSpent: 900,
        avgOrderValue: 90,
        orderCount: 10,
        rewardsRedeemed: 1,
        referralCount: 0,
        location: "Phoenix, AZ",
        preferences: ["Electronics", "Gaming"],
        tags: ["New Member", "Gamer"],
        notes: "New member, verification pending",
        assignedManager: {
          name: "David Kim",
          email: "david.kim@company.com",
          avatar: "DK",
        },
        nextReward: {
          name: "Welcome Bonus",
          pointsRequired: 1500,
          currentProgress: 1200,
        },
      },
      {
        id: "9",
        memberId: "LM009",
        firstName: "Amanda",
        lastName: "Taylor",
        email: "amanda.taylor@email.com",
        phone: "+1 (555) 901-2345",
        tier: "Platinum",
        status: "Active",
        points: 13800,
        lifetimePoints: 74500,
        joinDate: "2020-09-12",
        lastActivity: "2024-01-17",
        totalSpent: 11200,
        avgOrderValue: 280,
        orderCount: 40,
        rewardsRedeemed: 22,
        referralCount: 15,
        location: "Boston, MA",
        preferences: ["Fashion", "Luxury", "Travel"],
        tags: ["Fashion Forward", "Luxury Buyer"],
        notes: "High-value fashion and luxury customer",
        assignedManager: {
          name: "Sarah Lee",
          email: "sarah.lee@company.com",
          avatar: "SL",
        },
        nextReward: {
          name: "Luxury Travel Package",
          pointsRequired: 18000,
          currentProgress: 13800,
        },
      },
      {
        id: "10",
        memberId: "LM010",
        firstName: "Daniel",
        lastName: "White",
        email: "daniel.white@email.com",
        phone: "+1 (555) 012-3456",
        tier: "Gold",
        status: "Suspended",
        points: 6500,
        lifetimePoints: 34200,
        joinDate: "2021-11-05",
        lastActivity: "2023-11-15",
        totalSpent: 5200,
        avgOrderValue: 160,
        orderCount: 32,
        rewardsRedeemed: 12,
        referralCount: 4,
        location: "Portland, OR",
        preferences: ["Books", "Coffee", "Art"],
        tags: ["Book Lover", "Coffee Enthusiast"],
        notes: "Account suspended due to policy violation",
        assignedManager: {
          name: "Maria Garcia",
          email: "maria.garcia@company.com",
          avatar: "MG",
        },
        nextReward: {
          name: "Art Workshop",
          pointsRequired: 8000,
          currentProgress: 6500,
        },
      },
      {
        id: "11",
        memberId: "LM011",
        firstName: "Michelle",
        lastName: "Garcia",
        email: "michelle.garcia@email.com",
        phone: "+1 (555) 123-4568",
        tier: "Silver",
        status: "Active",
        points: 2900,
        lifetimePoints: 12800,
        joinDate: "2022-05-20",
        lastActivity: "2024-01-13",
        totalSpent: 2100,
        avgOrderValue: 105,
        orderCount: 20,
        rewardsRedeemed: 5,
        referralCount: 1,
        location: "San Diego, CA",
        preferences: ["Beauty", "Fashion", "Home"],
        tags: ["Beauty Enthusiast", "Fashion Lover"],
        notes: "Regular beauty and fashion customer",
        assignedManager: {
          name: "Alex Chen",
          email: "alex.chen@company.com",
          avatar: "AC",
        },
        nextReward: {
          name: "Beauty Consultation",
          pointsRequired: 4000,
          currentProgress: 2900,
        },
      },
      {
        id: "12",
        memberId: "LM012",
        firstName: "Kevin",
        lastName: "Miller",
        email: "kevin.miller@email.com",
        phone: "+1 (555) 234-5679",
        tier: "Bronze",
        status: "Active",
        points: 1800,
        lifetimePoints: 1800,
        joinDate: "2023-09-15",
        lastActivity: "2024-01-16",
        totalSpent: 1350,
        avgOrderValue: 135,
        orderCount: 10,
        rewardsRedeemed: 2,
        referralCount: 0,
        location: "Nashville, TN",
        preferences: ["Music", "Electronics", "Sports"],
        tags: ["Music Lover", "New Member"],
        notes: "New member, interested in music products",
        assignedManager: {
          name: "Lisa Wang",
          email: "lisa.wang@company.com",
          avatar: "LW",
        },
        nextReward: {
          name: "Music Festival Tickets",
          pointsRequired: 2500,
          currentProgress: 1800,
        },
      },
      {
        id: "13",
        memberId: "LM013",
        firstName: "Nicole",
        lastName: "Clark",
        email: "nicole.clark@email.com",
        phone: "+1 (555) 345-6780",
        tier: "Diamond",
        status: "Active",
        points: 18200,
        lifetimePoints: 95600,
        joinDate: "2020-01-08",
        lastActivity: "2024-01-18",
        totalSpent: 15800,
        avgOrderValue: 320,
        orderCount: 49,
        rewardsRedeemed: 28,
        referralCount: 18,
        location: "Atlanta, GA",
        preferences: ["Luxury", "Travel", "Technology"],
        tags: ["VIP", "Luxury Buyer", "High Referrer"],
        notes: "Top-tier customer, excellent referral source",
        assignedManager: {
          name: "Sarah Lee",
          email: "sarah.lee@company.com",
          avatar: "SL",
        },
        nextReward: {
          name: "Private Jet Experience",
          pointsRequired: 25000,
          currentProgress: 18200,
        },
      },
      {
        id: "14",
        memberId: "LM014",
        firstName: "Steven",
        lastName: "Lewis",
        email: "steven.lewis@email.com",
        phone: "+1 (555) 456-7891",
        tier: "Gold",
        status: "Active",
        points: 7800,
        lifetimePoints: 41200,
        joinDate: "2021-03-25",
        lastActivity: "2024-01-15",
        totalSpent: 6200,
        avgOrderValue: 180,
        orderCount: 34,
        rewardsRedeemed: 13,
        referralCount: 6,
        location: "Dallas, TX",
        preferences: ["Technology", "Gaming", "Sports"],
        tags: ["Tech Enthusiast", "Gamer"],
        notes: "Regular tech and gaming customer",
        assignedManager: {
          name: "David Kim",
          email: "david.kim@company.com",
          avatar: "DK",
        },
        nextReward: {
          name: "Gaming Console Bundle",
          pointsRequired: 10000,
          currentProgress: 7800,
        },
      },
      {
        id: "15",
        memberId: "LM015",
        firstName: "Rachel",
        lastName: "Hall",
        email: "rachel.hall@email.com",
        phone: "+1 (555) 567-8902",
        tier: "Silver",
        status: "Inactive",
        points: 2100,
        lifetimePoints: 2100,
        joinDate: "2023-02-10",
        lastActivity: "2023-10-25",
        totalSpent: 1600,
        avgOrderValue: 160,
        orderCount: 10,
        rewardsRedeemed: 3,
        referralCount: 0,
        location: "Minneapolis, MN",
        preferences: ["Home", "Kitchen", "Beauty"],
        tags: ["Home Decor", "Inactive"],
        notes: "Inactive for 3+ months, needs re-engagement",
        assignedManager: {
          name: "Maria Garcia",
          email: "maria.garcia@company.com",
          avatar: "MG",
        },
        nextReward: {
          name: "Kitchen Appliance Set",
          pointsRequired: 3000,
          currentProgress: 2100,
        },
      },
      {
        id: "16",
        memberId: "LM016",
        firstName: "Thomas",
        lastName: "Young",
        email: "thomas.young@email.com",
        phone: "+1 (555) 678-9013",
        tier: "Bronze",
        status: "Active",
        points: 950,
        lifetimePoints: 950,
        joinDate: "2023-11-20",
        lastActivity: "2024-01-17",
        totalSpent: 750,
        avgOrderValue: 75,
        orderCount: 10,
        rewardsRedeemed: 0,
        referralCount: 0,
        location: "Kansas City, MO",
        preferences: ["Electronics", "Books"],
        tags: ["New Member", "Book Lover"],
        notes: "New member, still exploring products",
        assignedManager: {
          name: "Alex Chen",
          email: "alex.chen@company.com",
          avatar: "AC",
        },
        nextReward: {
          name: "Welcome Bonus",
          pointsRequired: 1000,
          currentProgress: 950,
        },
      },
      {
        id: "17",
        memberId: "LM017",
        firstName: "Jessica",
        lastName: "Allen",
        email: "jessica.allen@email.com",
        phone: "+1 (555) 789-0124",
        tier: "Platinum",
        status: "Active",
        points: 12500,
        lifetimePoints: 68900,
        joinDate: "2020-12-03",
        lastActivity: "2024-01-18",
        totalSpent: 9800,
        avgOrderValue: 245,
        orderCount: 40,
        rewardsRedeemed: 20,
        referralCount: 14,
        location: "Las Vegas, NV",
        preferences: ["Luxury", "Entertainment", "Fashion"],
        tags: ["Luxury Buyer", "Entertainment Lover"],
        notes: "High-value luxury and entertainment customer",
        assignedManager: {
          name: "Sarah Lee",
          email: "sarah.lee@company.com",
          avatar: "SL",
        },
        nextReward: {
          name: "VIP Casino Experience",
          pointsRequired: 15000,
          currentProgress: 12500,
        },
      },
      {
        id: "18",
        memberId: "LM018",
        firstName: "Andrew",
        lastName: "King",
        email: "andrew.king@email.com",
        phone: "+1 (555) 890-1235",
        tier: "Gold",
        status: "Active",
        points: 8200,
        lifetimePoints: 43800,
        joinDate: "2021-06-14",
        lastActivity: "2024-01-16",
        totalSpent: 6500,
        avgOrderValue: 190,
        orderCount: 34,
        rewardsRedeemed: 16,
        referralCount: 8,
        location: "Charlotte, NC",
        preferences: ["Technology", "Fitness", "Outdoor"],
        tags: ["Tech Professional", "Fitness Enthusiast"],
        notes: "Regular tech and fitness customer",
        assignedManager: {
          name: "David Kim",
          email: "david.kim@company.com",
          avatar: "DK",
        },
        nextReward: {
          name: "Fitness Equipment Bundle",
          pointsRequired: 10000,
          currentProgress: 8200,
        },
      },
    ],
    []
  );

  // Column definitions for loyalty members
  const memberColumns: GridColDef[] = useMemo(
    () => [
      {
        field: "memberId",
        headerName: "Member ID",
        width: 120,
        renderHeader: () => (
          <div className="pl-4 font-medium text-[--md-sys-color-on-surface]">
            Member ID
          </div>
        ),
        renderCell: (params: GridRenderCellParams) => (
          <div className="text-body-small font-medium text-[--md-sys-color-primary] pl-4">
            {params.value}
          </div>
        ),
      },
      {
        field: "email",
        headerName: "Member Name",
        width: 200,
        renderHeader: (params: any) => (
          <div className="pl-4 font-medium text-[--md-sys-color-on-surface]">
            Member Name
          </div>
        ),
        renderCell: (params: GridRenderCellParams) => (
          <Tooltip title={params.value || ""} placement="top">
            <div className="pl-4 truncate">{params.value}</div>
          </Tooltip>
        ),
      },
      {
        field: "tier",
        headerName: "Tier",
        width: 100,
        headerAlign: "center",
        align: "center",
        renderCell: (params: GridRenderCellParams) => {
          const tierColors = {
            Diamond:
              "bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] hover:bg-[--md-sys-color-primary-container] hover:shadow-none",
            Platinum:
              "bg-[--md-sys-color-secondary-container] text-[--md-sys-color-on-secondary-container] hover:bg-[--md-sys-color-secondary-container] hover:shadow-none",
            Gold: "bg-[--md-sys-color-warning-container] text-[--md-sys-color-on-warning-container] hover:bg-[--md-sys-color-warning-container] hover:shadow-none",
            Silver:
              "bg-[--md-sys-color-surface-container-high] text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] hover:shadow-none",
            Bronze:
              "bg-[--md-sys-color-surface-container] text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container] hover:shadow-none",
          };
          return (
            <Chip
              label={params.value}
              className={tierColors[params.value as keyof typeof tierColors]}
              size="small"
              variant="tonal"
            />
          );
        },
      },
      {
        field: "status",
        headerName: "Status",
        width: 100,
        headerAlign: "center",
        align: "center",
        renderCell: (params: GridRenderCellParams) => {
          const statusColors = {
            Active:
              "bg-[--md-sys-color-success-container] text-[--md-sys-color-on-success-container] hover:bg-[--md-sys-color-success-container] hover:shadow-none",
            Inactive:
              "bg-[--md-sys-color-surface-container] text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container] hover:shadow-none",
            Suspended:
              "bg-red-100 text-red-800 hover:bg-red-200 hover:shadow-none",
            Pending:
              "bg-[--md-sys-color-warning-container] text-[--md-sys-color-on-warning-container] hover:bg-[--md-sys-color-warning-container] hover:shadow-none",
          };
          return (
            <Chip
              label={params.value}
              className={
                statusColors[params.value as keyof typeof statusColors]
              }
              size="small"
              variant="tonal"
            />
          );
        },
      },
      {
        field: "points",
        headerName: "Points",
        width: 120,
        type: "number",
        headerAlign: "center",
        align: "center",
        renderCell: (params: GridRenderCellParams) => (
          <div className="text-body-large font-medium text-[--md-sys-color-on-surface] text-center w-full">
            {params.value?.toLocaleString() || "0"}
          </div>
        ),
      },
      {
        field: "totalSpent",
        headerName: "Total Spent",
        width: 130,
        type: "number",
        headerAlign: "center",
        align: "center",
        valueGetter: (params: any) => params?.row?.totalSpent || 0,
        renderCell: (params: GridRenderCellParams) => (
          <div className="text-body-large font-medium text-[--md-sys-color-on-surface] text-center w-full">
            ${params.value?.toLocaleString() || "0"}
          </div>
        ),
      },
      {
        field: "orderCount",
        headerName: "Orders",
        width: 100,
        type: "number",
        headerAlign: "center",
        align: "center",
        renderCell: (params: GridRenderCellParams) => (
          <div className="text-body-large font-medium text-[--md-sys-color-on-surface] text-center w-full">
            {params.value || "0"}
          </div>
        ),
      },
      {
        field: "rewardsRedeemed",
        headerName: "Rewards",
        width: 100,
        type: "number",
        headerAlign: "center",
        align: "center",
        renderCell: (params: GridRenderCellParams) => (
          <div className="text-body-large font-medium text-[--md-sys-color-on-surface] text-center w-full">
            {params.value || "0"}
          </div>
        ),
      },
      {
        field: "referralCount",
        headerName: "Referrals",
        width: 100,
        type: "number",
        headerAlign: "center",
        align: "center",
        renderCell: (params: GridRenderCellParams) => (
          <div className="text-body-large font-medium text-[--md-sys-color-on-surface] text-center w-full">
            {params.value || "0"}
          </div>
        ),
      },
      {
        field: "location",
        headerName: "Location",
        width: 150,
        renderCell: (params: GridRenderCellParams) => (
          <Tooltip title={params.value || ""} placement="top">
            <div className="text-body-small text-[--md-sys-color-on-surface-variant] truncate w-full">
              {params.value || ""}
            </div>
          </Tooltip>
        ),
      },
      {
        field: "lastActivity",
        headerName: "Last Activity",
        width: 130,
        renderCell: (params: GridRenderCellParams) => {
          const lastActivity = params.row?.lastActivity;
          if (!lastActivity) return null;

          try {
            const date = new Date(lastActivity);
            const formattedDate = date.toLocaleDateString();
            return (
              <Tooltip title={formattedDate} placement="top">
                <div className="text-body-small text-[--md-sys-color-on-surface-variant] truncate w-full">
                  {formattedDate}
                </div>
              </Tooltip>
            );
          } catch (error) {
            return (
              <Tooltip title={lastActivity} placement="top">
                <div className="text-body-small text-[--md-sys-color-on-surface-variant] truncate w-full">
                  {lastActivity}
                </div>
              </Tooltip>
            );
          }
        },
      },
      {
        field: "nextReward",
        headerName: "Next Reward",
        width: 280,
        sortable: false,
        filterable: false,
        valueGetter: (params: any) => params?.row?.nextReward?.name || "",
        renderCell: (params: GridRenderCellParams) => {
          const reward = params.row?.nextReward;
          if (!reward) return null;

          const progress =
            (reward.currentProgress / reward.pointsRequired) * 100;
          const rewardText = `${
            reward.name
          } (${reward.currentProgress.toLocaleString()} / ${reward.pointsRequired.toLocaleString()})`;
          return (
            <div className="w-full">
              <Tooltip title={rewardText} placement="top">
                <div className="text-xs font-medium text-[--md-sys-color-on-surface] mb-1 truncate">
                  {rewardText}
                </div>
              </Tooltip>
              <div className="w-full bg-[--md-sys-color-surface-container] rounded-full h-2">
                <div
                  className="bg-[--md-sys-color-primary] h-2 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(progress, 100)}%` }}
                />
              </div>
            </div>
          );
        },
      },
      {
        field: "actions",
        headerName: "Actions",
        width: 150,
        sortable: false,
        pinnable: false,
        headerAlign: "center",
        renderCell: (params: GridRenderCellParams) => (
          <div className="flex items-center gap-1">
            <Tooltip title="View Details">
              <Button
                size="icon"
                variant="text"
                onClick={() => handleMemberSelect(params.row)}
              >
                <Eye className="w-4 h-4" />
              </Button>
            </Tooltip>
            <Tooltip title="Edit Member">
              <Button size="icon" variant="text">
                <Edit className="w-4 h-4" />
              </Button>
            </Tooltip>
            <Tooltip title="More Options">
              <Button
                size="icon"
                variant="text"
                onClick={(e) => handleMenuOpen(e, params.row)}
              >
                <MoreVertical className="w-4 h-4" />
              </Button>
            </Tooltip>
          </div>
        ),
      },
    ],
    [handleMemberSelect]
  );

  if (isLoading) {
    return <ComponentPageSkeleton />;
  }

  return (
    <div className="w-full p-6">
      {/* Page Header */}
      <PageHeader
        title="Data Display"
        description="Powerful data visualization and management for loyalty solutions using DataGridPro with advanced features like real-time updates, filtering, sorting, and interactive analytics."
        icon={<Table className="w-8 h-8" />}
      />

      {/* Members Section */}
      <section id="members" className="mb-6 mt-8">
        <AdvancedDataGrid
          data={loyaltyMembers}
          columns={memberColumns}
          onRowSelect={handleMemberSelect}
          title="Loyalty Members"
          description="Advanced data table with comprehensive filtering, sorting, and member management features"
          pinnedColumns={{ left: ["actions"] }}
        />
      </section>

      {/* More Options Menu */}
      <Menu
        options={[
          {
            label: "Download Data",
            value: "download",
            onClick: () => handleMenuAction("download"),
            leftIcon: <Download className="w-4 h-4" />,
          },
          {
            label: "Share Member",
            value: "share",
            onClick: () => handleMenuAction("share"),
            leftIcon: <Share2 className="w-4 h-4" />,
          },
          {
            label: "Add to Favorites",
            value: "favorite",
            onClick: () => handleMenuAction("favorite"),
            leftIcon: <Star className="w-4 h-4" />,
          },
          {
            label: "Send Email",
            value: "sendEmail",
            onClick: () => handleMenuAction("sendEmail"),
            leftIcon: <Mail className="w-4 h-4" />,
          },
          {
            label: "Call Member",
            value: "call",
            onClick: () => handleMenuAction("call"),
            leftIcon: <Phone className="w-4 h-4" />,
          },
          {
            label: "Send Message",
            value: "message",
            onClick: () => handleMenuAction("message"),
            leftIcon: <MessageSquare className="w-4 h-4" />,
          },
          {
            label: "Add to Group",
            value: "addToGroup",
            onClick: () => handleMenuAction("addToGroup"),
            leftIcon: <UserPlus className="w-4 h-4" />,
          },
          {
            label: "Delete Member",
            value: "delete",
            onClick: () => handleMenuAction("delete"),
            leftIcon: <Trash2 className="w-4 h-4" />,
          },
        ]}
        anchorEl={menuAnchorEl}
        open={Boolean(menuAnchorEl)}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
        PaperProps={{
          sx: {
            borderRadius: 1,
            boxShadow: "0 4px 20px rgba(0, 0, 0, 0.15)",
            minWidth: 200,
          },
        }}
      />

      {/* Member Details Drawer */}
      <Drawer
        open={showMemberDrawer}
        onClose={() => setShowMemberDrawer(false)}
        title="Member Details"
        className="w-[600px]"
      >
        {selectedMember && (
          <div className="space-y-6">
            {/* Header Section */}
            <div className="flex items-start gap-4 p-4 bg-[--md-sys-color-surface-container] rounded">
              <Avatar
                size="lg"
                className="bg-[--md-sys-color-primary] text-white font-semibold"
              >
                {selectedMember.firstName?.[0]}
                {selectedMember.lastName?.[0]}
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Typography variant="title-large" className="font-semibold">
                    {selectedMember.firstName} {selectedMember.lastName}
                  </Typography>
                  <Chip
                    label={selectedMember.tier}
                    className={
                      selectedMember.tier === "Diamond"
                        ? "bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] hover:bg-[--md-sys-color-primary-container] hover:shadow-none"
                        : selectedMember.tier === "Platinum"
                        ? "bg-[--md-sys-color-secondary-container] text-[--md-sys-color-on-secondary-container] hover:bg-[--md-sys-color-secondary-container] hover:shadow-none"
                        : selectedMember.tier === "Gold"
                        ? "bg-[--md-sys-color-warning-container] text-[--md-sys-color-on-warning-container] hover:bg-[--md-sys-color-warning-container] hover:shadow-none"
                        : selectedMember.tier === "Silver"
                        ? "bg-[--md-sys-color-surface-container-high] text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] hover:shadow-none"
                        : "bg-[--md-sys-color-surface-container] text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container] hover:shadow-none"
                    }
                    size="small"
                  />
                </div>
                <Typography
                  variant="body-medium"
                  color="on-surface-variant"
                  className="mb-1"
                >
                  {selectedMember.email}
                </Typography>
                <Typography variant="body-medium" color="on-surface-variant">
                  {selectedMember.phone}
                </Typography>
              </div>
              <div className="text-right">
                <Chip
                  label={selectedMember.status}
                  className={
                    selectedMember.status === "Active"
                      ? "bg-[--md-sys-color-success-container] text-[--md-sys-color-on-success-container] hover:bg-[--md-sys-color-success-container] hover:shadow-none"
                      : selectedMember.status === "Inactive"
                      ? "bg-[--md-sys-color-surface-container] text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container] hover:shadow-none"
                      : selectedMember.status === "Suspended"
                      ? "bg-red-100 text-red-800 hover:bg-red-200 hover:shadow-none"
                      : "bg-[--md-sys-color-warning-container] text-[--md-sys-color-on-warning-container] hover:bg-[--md-sys-color-warning-container] hover:shadow-none"
                  }
                  size="small"
                />
              </div>
            </div>

            {/* Tabs */}
            <div>
              <Tabs
                value={activeTab}
                onChange={(_, newValue) => setActiveTab(newValue)}
                sx={StyledTabs.primary}
              >
                <Tab label="Overview" sx={StyledTab.primary} />
                <Tab label="Activity" sx={StyledTab.primary} />
                <Tab label="Rewards" sx={StyledTab.primary} />
                <Tab label="Preferences" sx={StyledTab.primary} />
              </Tabs>

              {/* Overview Tab */}
              <TabPanel value={activeTab} index={0}>
                <div className="space-y-6">
                  {/* Key Metrics with Enhanced Visualization */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-4 bg-[--md-sys-color-primary-container] rounded-xl border border-[--md-sys-color-outline-variant]">
                      <div className="flex items-center justify-between mb-2">
                        <Typography
                          variant="label-small"
                          className="!text-[--md-sys-color-on-secondary-container]"
                        >
                          Current Points
                        </Typography>
                        <div className="w-8 h-8 bg-[--md-sys-color-primary] rounded-full flex items-center justify-center">
                          <Award className="w-4 h-4 text-[--md-sys-color-on-primary]" />
                        </div>
                      </div>
                      <Typography
                        variant="headline-small"
                        className="font-bold !text-[--md-sys-color-on-primary-container]"
                      >
                        {selectedMember.points?.toLocaleString()}
                      </Typography>
                      <div className="mt-2 text-label-small text-[--md-sys-color-on-primary-container]">
                        {(
                          (selectedMember.points /
                            selectedMember.lifetimePoints) *
                          100
                        ).toFixed(1)}
                        % of lifetime
                      </div>
                    </div>
                    <div className="p-4 bg-[--md-sys-color-secondary-container] rounded-xl border border-[--md-sys-color-outline-variant]">
                      <div className="flex items-center justify-between mb-2">
                        <Typography
                          variant="label-small"
                          className="!text-[--md-sys-color-on-secondary-container]"
                        >
                          Lifetime Points
                        </Typography>
                        <div className="w-8 h-8 bg-[--md-sys-color-secondary] rounded-full flex items-center justify-center">
                          <TrendingUp className="w-4 h-4 text-[--md-sys-color-on-secondary]" />
                        </div>
                      </div>
                      <Typography
                        variant="headline-small"
                        className="font-bold !text-[--md-sys-color-on-secondary-container]"
                      >
                        {selectedMember.lifetimePoints?.toLocaleString()}
                      </Typography>
                      <div className="mt-2 text-label-small text-[--md-sys-color-on-secondary-container]">
                        {Math.floor(selectedMember.lifetimePoints / 1000)}k
                        total
                      </div>
                    </div>
                    <div className="p-4 bg-[--md-sys-color-tertiary-container] rounded-xl border border-[--md-sys-color-outline-variant]">
                      <div className="flex items-center justify-between mb-2">
                        <Typography
                          variant="label-small"
                          color="on-surface-variant"
                        >
                          Total Spent
                        </Typography>
                        <div className="w-8 h-8 bg-[--md-sys-color-tertiary] rounded-full flex items-center justify-center">
                          <ShoppingCart className="w-4 h-4 text-[--md-sys-color-on-tertiary]" />
                        </div>
                      </div>
                      <Typography
                        variant="headline-small"
                        className="font-bold text-[--md-sys-color-on-tertiary-container]"
                      >
                        ${selectedMember.totalSpent?.toLocaleString()}
                      </Typography>
                      <div className="mt-2 text-label-small text-[--md-sys-color-on-tertiary-container]">
                        ${selectedMember.avgOrderValue} avg/order
                      </div>
                    </div>
                    <div className="p-4 bg-[--md-sys-color-surface-container-high] rounded-xl border border-[--md-sys-color-outline-variant]">
                      <div className="flex items-center justify-between mb-2">
                        <Typography
                          variant="label-small"
                          color="on-surface-variant"
                        >
                          Orders
                        </Typography>
                        <div className="w-8 h-8 bg-[--md-sys-color-primary] rounded-full flex items-center justify-center">
                          <Activity className="w-4 h-4 text-[--md-sys-color-on-primary]" />
                        </div>
                      </div>
                      <Typography
                        variant="headline-small"
                        className="font-bold text-[--md-sys-color-on-surface]"
                      >
                        {selectedMember.orderCount}
                      </Typography>
                      <div className="mt-2 text-label-small text-[--md-sys-color-on-surface-variant]">
                        {Math.ceil(selectedMember.orderCount / 12)} orders/month
                        avg
                      </div>
                    </div>
                  </div>

                  {/* Member Info with Enhanced Layout */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <div className="w-1 h-4 bg-[--md-sys-color-primary] rounded-full" />
                      <Typography
                        variant="title-medium"
                        className="font-semibold"
                      >
                        Member Information
                      </Typography>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 bg-[--md-sys-color-surface-container] rounded">
                        <Typography
                          variant="label-small"
                          color="on-surface-variant"
                          className="mb-1"
                        >
                          Member ID
                        </Typography>
                        <Typography
                          variant="body-medium"
                          className="font-medium"
                        >
                          {selectedMember.memberId}
                        </Typography>
                      </div>
                      <div className="p-3 bg-[--md-sys-color-surface-container] rounded">
                        <Typography
                          variant="label-small"
                          color="on-surface-variant"
                          className="mb-1"
                        >
                          Join Date
                        </Typography>
                        <Typography
                          variant="body-medium"
                          className="font-medium"
                        >
                          {new Date(selectedMember.joinDate).toLocaleDateString(
                            "en-US",
                            {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            }
                          )}
                        </Typography>
                      </div>
                      <div className="p-3 bg-[--md-sys-color-surface-container] rounded">
                        <Typography
                          variant="label-small"
                          color="on-surface-variant"
                          className="mb-1"
                        >
                          Location
                        </Typography>
                        <Typography
                          variant="body-medium"
                          className="font-medium"
                        >
                          {selectedMember.location}
                        </Typography>
                      </div>
                      <div className="p-3 bg-[--md-sys-color-surface-container] rounded">
                        <Typography
                          variant="label-small"
                          color="on-surface-variant"
                          className="mb-1"
                        >
                          Assigned Manager
                        </Typography>
                        <Typography
                          variant="body-medium"
                          className="font-medium"
                        >
                          {selectedMember.assignedManager?.name}
                        </Typography>
                      </div>
                    </div>
                  </div>
                </div>
              </TabPanel>

              {/* Activity Tab */}
              <TabPanel value={activeTab} index={1}>
                <div className="space-y-6">
                  {/* Activity Timeline */}
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded-xl border border-[--md-sys-color-outline-variant]">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-2 h-2 bg-[--md-sys-color-primary] rounded-full" />
                      <Typography
                        variant="title-medium"
                        className="font-semibold"
                      >
                        Recent Activity
                      </Typography>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3 p-3 bg-[--md-sys-color-surface] rounded shadow-sm">
                        <div className="w-10 h-10 bg-[--md-sys-color-primary-container] rounded-full flex items-center justify-center">
                          <Activity className="w-5 h-5 text-[--md-sys-color-on-primary-container]" />
                        </div>
                        <div className="flex-1">
                          <Typography
                            variant="body-medium"
                            className="font-medium"
                          >
                            Last Activity
                          </Typography>
                          <Typography
                            variant="label-small"
                            color="on-surface-variant"
                          >
                            {new Date(
                              selectedMember.lastActivity
                            ).toLocaleDateString("en-US", {
                              weekday: "long",
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })}
                          </Typography>
                        </div>
                        <div className="text-right">
                          <div className="w-3 h-3 bg-[--md-sys-color-primary] rounded-full" />
                        </div>
                      </div>

                      <div className="flex items-center gap-3 p-3 bg-[--md-sys-color-surface] rounded shadow-sm">
                        <div className="w-10 h-10 bg-[--md-sys-color-secondary-container] rounded-full flex items-center justify-center">
                          <ShoppingCart className="w-5 h-5 text-[--md-sys-color-on-secondary-container]" />
                        </div>
                        <div className="flex-1">
                          <Typography
                            variant="body-medium"
                            className="font-medium"
                          >
                            Average Order Value
                          </Typography>
                          <Typography
                            variant="label-small"
                            color="on-surface-variant"
                          >
                            ${selectedMember.avgOrderValue} per order
                          </Typography>
                        </div>
                        <div className="text-right">
                          <Typography
                            variant="title-small"
                            className="font-bold text-[--md-sys-color-primary]"
                          >
                            ${selectedMember.avgOrderValue}
                          </Typography>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 p-3 bg-[--md-sys-color-surface] rounded shadow-sm">
                        <div className="w-10 h-10 bg-[--md-sys-color-tertiary-container] rounded-full flex items-center justify-center">
                          <Gift className="w-5 h-5 text-[--md-sys-color-on-tertiary-container]" />
                        </div>
                        <div className="flex-1">
                          <Typography
                            variant="body-medium"
                            className="font-medium"
                          >
                            Rewards Redeemed
                          </Typography>
                          <Typography
                            variant="label-small"
                            color="on-surface-variant"
                          >
                            {selectedMember.rewardsRedeemed} rewards claimed
                          </Typography>
                        </div>
                        <div className="text-right">
                          <Typography
                            variant="title-small"
                            className="font-bold text-[--md-sys-color-tertiary]"
                          >
                            {selectedMember.rewardsRedeemed}
                          </Typography>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 p-3 bg-[--md-sys-color-surface] rounded shadow-sm">
                        <div className="w-10 h-10 bg-[--md-sys-color-surface-container-high] rounded-full flex items-center justify-center">
                          <Users className="w-5 h-5 text-[--md-sys-color-on-surface-variant]" />
                        </div>
                        <div className="flex-1">
                          <Typography
                            variant="body-medium"
                            className="font-medium"
                          >
                            Referrals Generated
                          </Typography>
                          <Typography
                            variant="label-small"
                            color="on-surface-variant"
                          >
                            {selectedMember.referralCount} successful referrals
                          </Typography>
                        </div>
                        <div className="text-right">
                          <Typography
                            variant="title-small"
                            className="font-bold text-[--md-sys-color-on-surface]"
                          >
                            {selectedMember.referralCount}
                          </Typography>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </TabPanel>

              {/* Rewards Tab */}
              <TabPanel value={activeTab} index={2}>
                <div className="space-y-6">
                  {/* Next Reward Progress */}
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded-xl border border-[--md-sys-color-outline-variant]">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-2 h-2 bg-[--md-sys-color-primary] rounded-full" />
                      <Typography
                        variant="title-medium"
                        className="font-semibold"
                      >
                        Next Reward
                      </Typography>
                    </div>
                    <div className="space-y-4">
                      <div className="p-3 bg-[--md-sys-color-surface] rounded shadow-sm">
                        <Typography
                          variant="body-medium"
                          className="text-body-large font-medium text-[--md-sys-color-on-surface]"
                        >
                          {selectedMember.nextReward?.name}
                        </Typography>
                        <Typography
                          variant="label-small"
                          color="on-surface-variant"
                          className="mt-1"
                        >
                          {selectedMember.nextReward?.currentProgress?.toLocaleString()}{" "}
                          /{" "}
                          {selectedMember.nextReward?.pointsRequired?.toLocaleString()}{" "}
                          points
                        </Typography>
                      </div>
                      <ProgressIndicator
                        type="linear"
                        value={selectedMember.nextReward?.currentProgress}
                        maxValue={selectedMember.nextReward?.pointsRequired}
                        showLabel={true}
                        label="Progress"
                        showRemaining={true}
                        remainingText={`${
                          (selectedMember.nextReward?.pointsRequired || 0) -
                          (selectedMember.nextReward?.currentProgress || 0)
                        } points needed`}
                      />
                      <div className="text-center">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-[--md-sys-color-primary-container] rounded-full">
                          <Target className="w-4 h-4 text-[--md-sys-color-on-primary-container]" />
                          <Typography
                            variant="label-small"
                            className="!text-[--md-sys-color-on-primary-container] font-medium"
                          >
                            {Math.round(
                              ((selectedMember.nextReward?.currentProgress ||
                                0) /
                                (selectedMember.nextReward?.pointsRequired ||
                                  1)) *
                                100
                            )}
                            % Complete
                          </Typography>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Reward Statistics */}
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded-xl border border-[--md-sys-color-outline-variant]">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-2 h-2 bg-[--md-sys-color-secondary] rounded-full" />
                      <Typography
                        variant="title-medium"
                        className="font-semibold"
                      >
                        Reward Statistics
                      </Typography>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 bg-[--md-sys-color-surface] rounded text-center shadow-sm">
                        <div className="w-12 h-12 bg-[--md-sys-color-secondary] rounded-full flex items-center justify-center mx-auto mb-2">
                          <Gift className="w-6 h-6 text-[--md-sys-color-on-secondary]" />
                        </div>
                        <Typography
                          variant="headline-small"
                          className="font-bold text-[--md-sys-color-on-surface]"
                        >
                          {selectedMember.rewardsRedeemed}
                        </Typography>
                        <Typography
                          variant="label-small"
                          color="on-surface-variant"
                        >
                          Total Redeemed
                        </Typography>
                      </div>
                      <div className="p-3 bg-[--md-sys-color-surface] rounded text-center shadow-sm">
                        <div className="w-12 h-12 bg-[--md-sys-color-tertiary] rounded-full flex items-center justify-center mx-auto mb-2">
                          <Users className="w-6 h-6 text-[--md-sys-color-on-tertiary]" />
                        </div>
                        <Typography
                          variant="headline-small"
                          className="font-bold text-[--md-sys-color-on-surface]"
                        >
                          {selectedMember.referralCount}
                        </Typography>
                        <Typography
                          variant="label-small"
                          color="on-surface-variant"
                        >
                          Referral Bonus
                        </Typography>
                      </div>
                    </div>
                  </div>
                </div>
              </TabPanel>

              {/* Preferences Tab */}
              <TabPanel value={activeTab} index={3}>
                <div className="space-y-6">
                  {/* Preferences */}
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded-xl border border-[--md-sys-color-outline-variant]">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-2 h-2 bg-[--md-sys-color-primary] rounded-full" />
                      <Typography
                        variant="title-medium"
                        className="font-semibold"
                      >
                        Categories of Interest
                      </Typography>
                    </div>
                    <div className="space-y-4">
                      <div className="p-3 bg-[--md-sys-color-surface] rounded shadow-sm">
                        <Typography
                          variant="label-small"
                          color="on-surface-variant"
                          className="mb-3"
                        >
                          Shopping Preferences
                        </Typography>
                        <div className="flex flex-wrap gap-2">
                          {selectedMember.preferences?.map(
                            (pref: string, index: number) => (
                              <Chip
                                key={index}
                                label={pref}
                                size="small"
                                variant="outlined"
                                className="bg-[--md-sys-color-primary-container] border-[--md-sys-color-primary] text-[--md-sys-color-on-primary-container] hover:bg-[--md-sys-color-primary-container]"
                              />
                            )
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Tags */}
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded-xl border border-[--md-sys-color-outline-variant]">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-2 h-2 bg-[--md-sys-color-secondary] rounded-full" />
                      <Typography
                        variant="title-medium"
                        className="font-semibold"
                      >
                        Member Tags
                      </Typography>
                    </div>
                    <div className="p-3 bg-[--md-sys-color-surface] rounded shadow-sm">
                      <Typography
                        variant="label-small"
                        color="on-surface-variant"
                        className="mb-3"
                      >
                        Behavioral & Demographic Tags
                      </Typography>
                      <div className="flex flex-wrap gap-2">
                        {selectedMember.tags?.map(
                          (tag: string, index: number) => (
                            <Chip
                              key={index}
                              label={tag}
                              size="small"
                              className="bg-[--md-sys-color-secondary-container] text-[--md-sys-color-on-secondary-container] hover:bg-[--md-sys-color-secondary-container]"
                            />
                          )
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Notes */}
                  <div className="p-4 bg-[--md-sys-color-surface-container] rounded-xl border border-[--md-sys-color-outline-variant]">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-2 h-2 bg-[--md-sys-color-tertiary] rounded-full" />
                      <Typography
                        variant="title-medium"
                        className="font-semibold"
                      >
                        Member Notes
                      </Typography>
                    </div>
                    <div className="p-3 bg-[--md-sys-color-surface] rounded shadow-sm">
                      <Typography
                        variant="label-small"
                        color="on-surface-variant"
                        className="mb-2"
                      >
                        Customer Service Notes
                      </Typography>
                      <Typography
                        variant="body-medium"
                        className="text-[--md-sys-color-on-surface] leading-relaxed"
                      >
                        {selectedMember.notes ||
                          "No notes available for this member."}
                      </Typography>
                    </div>
                  </div>
                </div>
              </TabPanel>
            </div>
          </div>
        )}
      </Drawer>

      {/* Code Implementation Section */}

      <Accordion title="Show Code" variant="code" defaultExpanded={false}>
        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
          Add these imports at the top of your <code>App.tsx</code> page:
        </div>
        <CodeBlock
          language="tsx"
          code={`{/* Imports */}
import React, { useState, useMemo } from 'react';
import { Eye, Edit, MoreVertical, Trash2, Download, Share2, Star, UserPlus, Mail, Phone, MessageSquare, Gift, Users, Target, TrendingUp, Award, Activity, ShoppingCart } from 'lucide-react';
import type { GridColDef, GridRenderCellParams } from '@lm-org/rds';
import { AdvancedDataGrid } from '@lm-org/rds';
import { Button } from '@lm-org/rds';
import { Chip } from '@lm-org/rds';
import { Tooltip } from '@lm-org/rds';
import { Drawer } from '@lm-org/rds';
import { Avatar } from '@lm-org/rds';
import { ProgressIndicator } from '@lm-org/rds';
import { Tabs, Tab, TabPanel, StyledTabs, StyledTab } from '@lm-org/rds';
import { Typography } from '@lm-org/rds';
import { Menu } from '@lm-org/rds';
`}
        />

        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
          Add this code above the &apos;return&apos; statement in{" "}
          <code>App.tsx</code> page:
        </div>
        <CodeBlock
          language="tsx"
          code={`{/* Interfaces */}
interface LoyaltyMember {
id: string;
memberId: string;
firstName: string;
lastName: string;
email: string;
phone: string;
tier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond';
status: 'Active' | 'Inactive' | 'Suspended' | 'Pending';
points: number;
lifetimePoints: number;
joinDate: string;
lastActivity: string;
totalSpent: number;
avgOrderValue: number;
orderCount: number;
rewardsRedeemed: number;
referralCount: number;
location: string;
preferences: string[];
tags: string[];
notes: string;
assignedManager: {
name: string;
email: string;
avatar: string;
};
nextReward: {
name: string;
pointsRequired: number;
currentProgress: number;
};
}

{/* State Management */}
const [selectedMember, setSelectedMember] = useState<any>(null);
const [showMemberDrawer, setShowMemberDrawer] = useState(false);
const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
const [selectedRowForMenu, setSelectedRowForMenu] = useState<any>(null);
const [activeTab, setActiveTab] = useState(0);

{/* Handler Functions */}
const handleMemberSelect = (member: any) => {
setSelectedMember(member);
setShowMemberDrawer(true);
};

const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, row: any) => {
setMenuAnchorEl(event.currentTarget);
setSelectedRowForMenu(row);
};

const handleMenuClose = () => {
setMenuAnchorEl(null);
setSelectedRowForMenu(null);
};

const handleMenuAction = (action: string) => {
if (selectedRowForMenu) {
console.log(\`Action: \${action} for member:\`, selectedRowForMenu.memberId);
{/* Handle different actions here */}
switch (action) {
  case 'delete':
    {/* Handle delete action */}
    break;
  case 'download':
    {/* Handle download action */}
    break;
  case 'share':
    {/* Handle share action */}
    break;
  case 'favorite':
    {/* Handle favorite action */}
    break;
  case 'addToGroup':
    {/* Handle add to group action */}
    break;
  case 'sendEmail':
    {/* Handle send email action */}
    break;
  case 'call':
    {/* Handle call action */}
    break;
  case 'message':
    {/* Handle message action */}
    break;
  default:
    break;
}
}
handleMenuClose();
};

{/* Sample Data - Complete loyalty members dataset */}
const loyaltyMembers: LoyaltyMember[] = useMemo(() => [
{
id: '1',
memberId: 'LM001',
firstName: 'Sarah',
lastName: 'Johnson',
email: 'sarah.johnson@email.com',
phone: '+1 (555) 123-4567',
tier: 'Diamond',
status: 'Active',
points: 15420,
lifetimePoints: 89250,
joinDate: '2020-03-15',
lastActivity: '2024-01-15',
totalSpent: 12500,
avgOrderValue: 250,
orderCount: 50,
rewardsRedeemed: 23,
referralCount: 8,
location: 'New York, NY',
preferences: ['Electronics', 'Fashion', 'Home & Garden'],
tags: ['VIP', 'Early Adopter', 'High Value'],
notes: 'Premium customer, responds well to personalized offers',
assignedManager: {
  name: 'Alex Chen',
  email: 'alex.chen@company.com',
  avatar: 'AC'
},
nextReward: {
  name: 'Free Premium Delivery',
  pointsRequired: 20000,
  currentProgress: 15420
}
},
{
id: '2',
memberId: 'LM002',
firstName: 'Michael',
lastName: 'Rodriguez',
email: 'michael.rodriguez@email.com',
phone: '+1 (555) 234-5678',
tier: 'Gold',
status: 'Active',
points: 8750,
lifetimePoints: 45600,
joinDate: '2021-07-22',
lastActivity: '2024-01-14',
totalSpent: 6800,
avgOrderValue: 180,
orderCount: 38,
rewardsRedeemed: 15,
referralCount: 5,
location: 'Los Angeles, CA',
preferences: ['Sports', 'Outdoor', 'Technology'],
tags: ['Sports Enthusiast', 'Tech Savvy'],
notes: 'Engages well with sports-related campaigns',
assignedManager: {
  name: 'Lisa Wang',
  email: 'lisa.wang@company.com',
  avatar: 'LW'
},
nextReward: {
  name: '25% Off Next Purchase',
  pointsRequired: 10000,
  currentProgress: 8750
}
},
{
id: '3',
memberId: 'LM003',
firstName: 'Emma',
lastName: 'Thompson',
email: 'emma.thompson@email.com',
phone: '+1 (555) 345-6789',
tier: 'Silver',
status: 'Active',
points: 4200,
lifetimePoints: 18900,
joinDate: '2022-01-10',
lastActivity: '2024-01-13',
totalSpent: 3200,
avgOrderValue: 120,
orderCount: 27,
rewardsRedeemed: 8,
referralCount: 3,
location: 'Chicago, IL',
preferences: ['Books', 'Home & Garden', 'Beauty'],
tags: ['Book Lover', 'Home Decor'],
notes: 'Prefers email communication, responds to book-related offers',
assignedManager: {
  name: 'David Kim',
  email: 'david.kim@company.com',
  avatar: 'DK'
},
nextReward: {
  name: 'Free Shipping',
  pointsRequired: 5000,
  currentProgress: 4200
}
},
{
id: '4',
memberId: 'LM004',
firstName: 'James',
lastName: 'Wilson',
email: 'james.wilson@email.com',
phone: '+1 (555) 456-7890',
tier: 'Bronze',
status: 'Inactive',
points: 850,
lifetimePoints: 850,
joinDate: '2023-06-05',
lastActivity: '2023-12-20',
totalSpent: 650,
avgOrderValue: 130,
orderCount: 5,
rewardsRedeemed: 0,
referralCount: 0,
location: 'Miami, FL',
preferences: ['Electronics', 'Gaming'],
tags: ['New Member', 'Gamer'],
notes: 'Inactive for 3+ months, needs re-engagement campaign',
assignedManager: {
  name: 'Maria Garcia',
  email: 'maria.garcia@company.com',
  avatar: 'MG'
},
nextReward: {
  name: 'Welcome Bonus',
  pointsRequired: 1000,
  currentProgress: 850
}
},
{
id: '5',
memberId: 'LM005',
firstName: 'Lisa',
lastName: 'Brown',
email: 'lisa.brown@email.com',
phone: '+1 (555) 567-8901',
tier: 'Platinum',
status: 'Active',
points: 11200,
lifetimePoints: 67800,
joinDate: '2020-11-08',
lastActivity: '2024-01-12',
totalSpent: 8900,
avgOrderValue: 220,
orderCount: 41,
rewardsRedeemed: 19,
referralCount: 12,
location: 'Seattle, WA',
preferences: ['Technology', 'Fashion', 'Travel'],
tags: ['Tech Enthusiast', 'Frequent Traveler'],
notes: 'High-value customer, excellent referral source',
assignedManager: {
  name: 'Sarah Lee',
  email: 'sarah.lee@company.com',
  avatar: 'SL'
},
nextReward: {
  name: 'Exclusive VIP Event',
  pointsRequired: 15000,
  currentProgress: 11200
}
},
{
id: '6',
memberId: 'LM006',
firstName: 'Robert',
lastName: 'Davis',
email: 'robert.davis@email.com',
phone: '+1 (555) 678-9012',
tier: 'Gold',
status: 'Active',
points: 9200,
lifetimePoints: 52300,
joinDate: '2021-04-18',
lastActivity: '2024-01-16',
totalSpent: 7200,
avgOrderValue: 200,
orderCount: 36,
rewardsRedeemed: 14,
referralCount: 7,
location: 'Austin, TX',
preferences: ['Technology', 'Music', 'Fitness'],
tags: ['Tech Professional', 'Music Lover'],
notes: 'Regular customer, interested in tech and music products',
assignedManager: {
  name: 'Alex Chen',
  email: 'alex.chen@company.com',
  avatar: 'AC'
},
nextReward: {
  name: 'Premium Music Subscription',
  pointsRequired: 12000,
  currentProgress: 9200
}
},
{
id: '7',
memberId: 'LM007',
firstName: 'Jennifer',
lastName: 'Martinez',
email: 'jennifer.martinez@email.com',
phone: '+1 (555) 789-0123',
tier: 'Silver',
status: 'Active',
points: 3800,
lifetimePoints: 15600,
joinDate: '2022-08-30',
lastActivity: '2024-01-14',
totalSpent: 2800,
avgOrderValue: 140,
orderCount: 20,
rewardsRedeemed: 6,
referralCount: 2,
location: 'Denver, CO',
preferences: ['Outdoor', 'Health', 'Beauty'],
tags: ['Outdoor Enthusiast', 'Health Conscious'],
notes: 'Prefers outdoor and health-related products',
assignedManager: {
  name: 'Lisa Wang',
  email: 'lisa.wang@company.com',
  avatar: 'LW'
},
nextReward: {
  name: 'Free Health Checkup',
  pointsRequired: 5000,
  currentProgress: 3800
}
},
{
id: '8',
memberId: 'LM008',
firstName: 'Christopher',
lastName: 'Anderson',
email: 'christopher.anderson@email.com',
phone: '+1 (555) 890-1234',
tier: 'Bronze',
status: 'Pending',
points: 1200,
lifetimePoints: 1200,
joinDate: '2023-12-01',
lastActivity: '2024-01-10',
totalSpent: 900,
avgOrderValue: 90,
orderCount: 10,
rewardsRedeemed: 1,
referralCount: 0,
location: 'Phoenix, AZ',
preferences: ['Electronics', 'Gaming'],
tags: ['New Member', 'Gamer'],
notes: 'New member, verification pending',
assignedManager: {
  name: 'David Kim',
  email: 'david.kim@company.com',
  avatar: 'DK'
},
nextReward: {
  name: 'Welcome Bonus',
  pointsRequired: 1500,
  currentProgress: 1200
}
},
{
  id: "9",
  memberId: "LM009",
  firstName: "Amanda",
  lastName: "Taylor",
  email: "amanda.taylor@email.com",
  phone: "+1 (555) 901-2345",
  tier: "Platinum",
  status: "Active",
  points: 13800,
  lifetimePoints: 74500,
  joinDate: "2020-09-12",
  lastActivity: "2024-01-17",
  totalSpent: 11200,
  avgOrderValue: 280,
  orderCount: 40,
  rewardsRedeemed: 22,
  referralCount: 15,
  location: "Boston, MA",
  preferences: ["Fashion", "Luxury", "Travel"],
  tags: ["Fashion Forward", "Luxury Buyer"],
  notes: "High-value fashion and luxury customer",
  assignedManager: {
    name: "Sarah Lee",
    email: "sarah.lee@company.com",
    avatar: "SL",
  },
  nextReward: {
    name: "Luxury Travel Package",
    pointsRequired: 18000,
    currentProgress: 13800,
  },
},
{
  id: "10",
  memberId: "LM010",
  firstName: "Daniel",
  lastName: "White",
  email: "daniel.white@email.com",
  phone: "+1 (555) 012-3456",
  tier: "Gold",
  status: "Suspended",
  points: 6500,
  lifetimePoints: 34200,
  joinDate: "2021-11-05",
  lastActivity: "2023-11-15",
  totalSpent: 5200,
  avgOrderValue: 160,
  orderCount: 32,
  rewardsRedeemed: 12,
  referralCount: 4,
  location: "Portland, OR",
  preferences: ["Books", "Coffee", "Art"],
  tags: ["Book Lover", "Coffee Enthusiast"],
  notes: "Account suspended due to policy violation",
  assignedManager: {
    name: "Maria Garcia",
    email: "maria.garcia@company.com",
    avatar: "MG",
  },
  nextReward: {
    name: "Art Workshop",
    pointsRequired: 8000,
    currentProgress: 6500,
  },
},
{
  id: "11",
  memberId: "LM011",
  firstName: "Michelle",
  lastName: "Garcia",
  email: "michelle.garcia@email.com",
  phone: "+1 (555) 123-4568",
  tier: "Silver",
  status: "Active",
  points: 2900,
  lifetimePoints: 12800,
  joinDate: "2022-05-20",
  lastActivity: "2024-01-13",
  totalSpent: 2100,
  avgOrderValue: 105,
  orderCount: 20,
  rewardsRedeemed: 5,
  referralCount: 1,
  location: "San Diego, CA",
  preferences: ["Beauty", "Fashion", "Home"],
  tags: ["Beauty Enthusiast", "Fashion Lover"],
  notes: "Regular beauty and fashion customer",
  assignedManager: {
    name: "Alex Chen",
    email: "alex.chen@company.com",
    avatar: "AC",
  },
  nextReward: {
    name: "Beauty Consultation",
    pointsRequired: 4000,
    currentProgress: 2900,
  },
},
{
  id: "12",
  memberId: "LM012",
  firstName: "Kevin",
  lastName: "Miller",
  email: "kevin.miller@email.com",
  phone: "+1 (555) 234-5679",
  tier: "Bronze",
  status: "Active",
  points: 1800,
  lifetimePoints: 1800,
  joinDate: "2023-09-15",
  lastActivity: "2024-01-16",
  totalSpent: 1350,
  avgOrderValue: 135,
  orderCount: 10,
  rewardsRedeemed: 2,
  referralCount: 0,
  location: "Nashville, TN",
  preferences: ["Music", "Electronics", "Sports"],
  tags: ["Music Lover", "New Member"],
  notes: "New member, interested in music products",
  assignedManager: {
    name: "Lisa Wang",
    email: "lisa.wang@company.com",
    avatar: "LW",
  },
  nextReward: {
    name: "Music Festival Tickets",
    pointsRequired: 2500,
    currentProgress: 1800,
  },
},
{
  id: "13",
  memberId: "LM013",
  firstName: "Nicole",
  lastName: "Clark",
  email: "nicole.clark@email.com",
  phone: "+1 (555) 345-6780",
  tier: "Diamond",
  status: "Active",
  points: 18200,
  lifetimePoints: 95600,
  joinDate: "2020-01-08",
  lastActivity: "2024-01-18",
  totalSpent: 15800,
  avgOrderValue: 320,
  orderCount: 49,
  rewardsRedeemed: 28,
  referralCount: 18,
  location: "Atlanta, GA",
  preferences: ["Luxury", "Travel", "Technology"],
  tags: ["VIP", "Luxury Buyer", "High Referrer"],
  notes: "Top-tier customer, excellent referral source",
  assignedManager: {
    name: "Sarah Lee",
    email: "sarah.lee@company.com",
    avatar: "SL",
  },
  nextReward: {
    name: "Private Jet Experience",
    pointsRequired: 25000,
    currentProgress: 18200,
  },
},
{
  id: "14",
  memberId: "LM014",
  firstName: "Steven",
  lastName: "Lewis",
  email: "steven.lewis@email.com",
  phone: "+1 (555) 456-7891",
  tier: "Gold",
  status: "Active",
  points: 7800,
  lifetimePoints: 41200,
  joinDate: "2021-03-25",
  lastActivity: "2024-01-15",
  totalSpent: 6200,
  avgOrderValue: 180,
  orderCount: 34,
  rewardsRedeemed: 13,
  referralCount: 6,
  location: "Dallas, TX",
  preferences: ["Technology", "Gaming", "Sports"],
  tags: ["Tech Enthusiast", "Gamer"],
  notes: "Regular tech and gaming customer",
  assignedManager: {
    name: "David Kim",
    email: "david.kim@company.com",
    avatar: "DK",
  },
  nextReward: {
    name: "Gaming Console Bundle",
    pointsRequired: 10000,
    currentProgress: 7800,
  },
},
{
  id: "15",
  memberId: "LM015",
  firstName: "Rachel",
  lastName: "Hall",
  email: "rachel.hall@email.com",
  phone: "+1 (555) 567-8902",
  tier: "Silver",
  status: "Inactive",
  points: 2100,
  lifetimePoints: 2100,
  joinDate: "2023-02-10",
  lastActivity: "2023-10-25",
  totalSpent: 1600,
  avgOrderValue: 160,
  orderCount: 10,
  rewardsRedeemed: 3,
  referralCount: 0,
  location: "Minneapolis, MN",
  preferences: ["Home", "Kitchen", "Beauty"],
  tags: ["Home Decor", "Inactive"],
  notes: "Inactive for 3+ months, needs re-engagement",
  assignedManager: {
    name: "Maria Garcia",
    email: "maria.garcia@company.com",
    avatar: "MG",
  },
  nextReward: {
    name: "Kitchen Appliance Set",
    pointsRequired: 3000,
    currentProgress: 2100,
  },
},
{
  id: "16",
  memberId: "LM016",
  firstName: "Thomas",
  lastName: "Young",
  email: "thomas.young@email.com",
  phone: "+1 (555) 678-9013",
  tier: "Bronze",
  status: "Active",
  points: 950,
  lifetimePoints: 950,
  joinDate: "2023-11-20",
  lastActivity: "2024-01-17",
  totalSpent: 750,
  avgOrderValue: 75,
  orderCount: 10,
  rewardsRedeemed: 0,
  referralCount: 0,
  location: "Kansas City, MO",
  preferences: ["Electronics", "Books"],
  tags: ["New Member", "Book Lover"],
  notes: "New member, still exploring products",
  assignedManager: {
    name: "Alex Chen",
    email: "alex.chen@company.com",
    avatar: "AC",
  },
  nextReward: {
    name: "Welcome Bonus",
    pointsRequired: 1000,
    currentProgress: 950,
  },
},
{
  id: "17",
  memberId: "LM017",
  firstName: "Jessica",
  lastName: "Allen",
  email: "jessica.allen@email.com",
  phone: "+1 (555) 789-0124",
  tier: "Platinum",
  status: "Active",
  points: 12500,
  lifetimePoints: 68900,
  joinDate: "2020-12-03",
  lastActivity: "2024-01-18",
  totalSpent: 9800,
  avgOrderValue: 245,
  orderCount: 40,
  rewardsRedeemed: 20,
  referralCount: 14,
  location: "Las Vegas, NV",
  preferences: ["Luxury", "Entertainment", "Fashion"],
  tags: ["Luxury Buyer", "Entertainment Lover"],
  notes: "High-value luxury and entertainment customer",
  assignedManager: {
    name: "Sarah Lee",
    email: "sarah.lee@company.com",
    avatar: "SL",
  },
  nextReward: {
    name: "VIP Casino Experience",
    pointsRequired: 15000,
    currentProgress: 12500,
  },
},
{
  id: "18",
  memberId: "LM018",
  firstName: "Andrew",
  lastName: "King",
  email: "andrew.king@email.com",
  phone: "+1 (555) 890-1235",
  tier: "Gold",
  status: "Active",
  points: 8200,
  lifetimePoints: 43800,
  joinDate: "2021-06-14",
  lastActivity: "2024-01-16",
  totalSpent: 6500,
  avgOrderValue: 190,
  orderCount: 34,
  rewardsRedeemed: 16,
  referralCount: 8,
  location: "Charlotte, NC",
  preferences: ["Technology", "Fitness", "Outdoor"],
  tags: ["Tech Professional", "Fitness Enthusiast"],
  notes: "Regular tech and fitness customer",
  assignedManager: {
    name: "David Kim",
    email: "david.kim@company.com",
    avatar: "DK",
  },
  nextReward: {
    name: "Fitness Equipment Bundle",
    pointsRequired: 10000,
    currentProgress: 8200,
  },
},
], []);

{/* Column Definitions - DataGrid configuration */}
const memberColumns: GridColDef[] = useMemo(() => [
{
field: 'memberId',
headerName: 'Member ID',
width: 120,
renderHeader: () => (
  <div className="pl-4 font-medium text-[--md-sys-color-on-surface]">
    Member ID
  </div>
),
renderCell: (params: GridRenderCellParams) => (
  <div className="text-body-small font-medium text-[--md-sys-color-primary] pl-4">
    {params.value}
  </div>
)
},
{
  field: "email",
  headerName: "Member Name",
  width: 200,
  renderHeader: () => (
    <div className="pl-4 font-medium text-[--md-sys-color-on-surface]">
      Member Name
    </div>
  ),
  renderCell: (params: GridRenderCellParams) => (
    <Tooltip title={params.value || ""} placement="top">
      <div className="pl-4 truncate">
        {params.value}
      </div>
    </Tooltip>
  ),
},
{
field: 'tier',
headerName: 'Tier',
width: 100,
headerAlign: 'center',
align: 'center',
renderCell: (params: GridRenderCellParams) => {
  const tierColors = {
    Diamond: 'bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] hover:bg-[--md-sys-color-primary-container] hover:shadow-none',
    Platinum: 'bg-[--md-sys-color-secondary-container] text-[--md-sys-color-on-secondary-container] hover:bg-[--md-sys-color-secondary-container] hover:shadow-none',
    Gold: 'bg-[--md-sys-color-warning-container] text-[--md-sys-color-on-warning-container] hover:bg-[--md-sys-color-warning-container] hover:shadow-none',
    Silver: 'bg-[--md-sys-color-surface-container-high] text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] hover:shadow-none',
    Bronze: 'bg-[--md-sys-color-surface-container] text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container] hover:shadow-none'
  };
  return (
    <Chip
      label={params.value}
      className={tierColors[params.value as keyof typeof tierColors] + ' [&:hover]:!bg-opacity-100 [&:hover]:!shadow-none'}
      size="small"
      variant="tonal"
    />
  );
}
},
{
field: 'status',
headerName: 'Status',
width: 100,
headerAlign: 'center',
align: 'center',
renderCell: (params: GridRenderCellParams) => {
  const statusColors = {
    Active: 'bg-[--md-sys-color-success-container] text-[--md-sys-color-on-success-container] hover:bg-[--md-sys-color-success-container] hover:shadow-none',
    Inactive: 'bg-[--md-sys-color-surface-container] text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container] hover:shadow-none',
    Suspended: 'bg-red-100 text-red-800 hover:bg-red-200 hover:shadow-none',
    Pending: 'bg-[--md-sys-color-warning-container] text-[--md-sys-color-on-warning-container] hover:bg-[--md-sys-color-warning-container] hover:shadow-none'
  };
  return (
    <Chip
      label={params.value}
      className={statusColors[params.value as keyof typeof statusColors] + ' [&:hover]:!bg-opacity-100 [&:hover]:!shadow-none'}
      size="small"
      variant="tonal"
    />
  );
}
},
{
field: 'points',
headerName: 'Points',
width: 120,
type: 'number',
headerAlign: 'center',
align: 'center',
renderCell: (params: GridRenderCellParams) => (
  <div className="text-body-large font-medium text-[--md-sys-color-on-surface] text-center w-full">
    {params.value?.toLocaleString() || '0'}
  </div>
)
},
{
field: 'totalSpent',
headerName: 'Total Spent',
width: 130,
type: 'number',
headerAlign: 'center',
align: 'center',
valueGetter: (params: any) => params?.row?.totalSpent || 0,
renderCell: (params: GridRenderCellParams) => (
  <div className="text-body-large font-medium text-[--md-sys-color-on-surface] text-center w-full">
    $\{params.value?.toLocaleString() || '0'}
  </div>
)
},
{
field: 'orderCount',
headerName: 'Orders',
width: 100,
type: 'number',
headerAlign: 'center',
align: 'center',
renderCell: (params: GridRenderCellParams) => (
  <div className="text-body-large font-medium text-[--md-sys-color-on-surface] text-center w-full">
    {params.value || '0'}
  </div>
)
},
{
field: 'rewardsRedeemed',
headerName: 'Rewards',
width: 100,
type: 'number',
headerAlign: 'center',
align: 'center',
renderCell: (params: GridRenderCellParams) => (
  <div className="text-body-large font-medium text-[--md-sys-color-on-surface] text-center w-full">
    {params.value || '0'}
  </div>
)
},
{
field: 'referralCount',
headerName: 'Referrals',
width: 100,
type: 'number',
headerAlign: 'center',
align: 'center',
renderCell: (params: GridRenderCellParams) => (
  <div className="text-body-large font-medium text-[--md-sys-color-on-surface] text-center w-full">
    {params.value || '0'}
  </div>
)
},
{
field: 'location',
headerName: 'Location',
width: 150,
renderCell: (params: GridRenderCellParams) => (
  <Tooltip title={params.value || ''} placement="top">
    <div className="text-body-small text-[--md-sys-color-on-surface-variant] truncate w-full">
      {params.value || ''}
    </div>
  </Tooltip>
)
},
{
field: 'lastActivity',
headerName: 'Last Activity',
width: 130,
renderCell: (params: GridRenderCellParams) => {
  const lastActivity = params.row?.lastActivity;
  if (!lastActivity) return null;
  
  try {
    const date = new Date(lastActivity);
    const formattedDate = date.toLocaleDateString();
    return (
      <Tooltip title={formattedDate} placement="top">
        <div className="text-body-small text-[--md-sys-color-on-surface-variant] truncate w-full">
          {formattedDate}
        </div>
      </Tooltip>
    );
  } catch (error) {
    return (
      <Tooltip title={lastActivity} placement="top">
        <div className="text-body-small text-[--md-sys-color-on-surface-variant] truncate w-full">
          {lastActivity}
        </div>
      </Tooltip>
    );
  }
}
},
{
field: 'nextReward',
headerName: 'Next Reward',
width: 280,
sortable: false,
filterable: true,
valueGetter: (params: any) => params?.row?.nextReward?.name || '',
renderCell: (params: GridRenderCellParams) => {
  const reward = params.row?.nextReward;
  if (!reward) return null;
  
  const progress = (reward.currentProgress / reward.pointsRequired) * 100;
  const rewardText = reward.name + ' (' + reward.currentProgress.toLocaleString() + ' / ' + reward.pointsRequired.toLocaleString() + ')';
  return (
    <div className="w-full">
      <Tooltip title={rewardText} placement="top">
        <div className="text-xs font-medium text-[--md-sys-color-on-surface] mb-1 truncate">
          {rewardText}
        </div>
      </Tooltip>
      <div className="w-full bg-[--md-sys-color-surface-container] rounded-full h-2">
        <div 
          className="bg-[--md-sys-color-primary] h-2 rounded-full transition-all duration-300"
          style={{ width: \`\${Math.min(progress, 100)}%\` }}
        />
      </div>
    </div>
  );
}
},
{
field: 'actions',
headerName: 'Actions',
width: 150,
sortable: false,
pinnable: true,
headerAlign: 'center',
renderCell: (params: GridRenderCellParams) => (
  <div className="flex items-center gap-1">
    <Tooltip title="View Details">
      <Button
        size="icon"
        variant="text"
        onClick={() => handleMemberSelect(params.row)}
      >
        <Eye className="w-4 h-4" />
      </Button>
    </Tooltip>
    <Tooltip title="Edit Member">
      <Button size="icon" variant="text">
        <Edit className="w-4 h-4" />
      </Button>
    </Tooltip>
    <Tooltip title="More Options">
      <Button 
        size="icon" 
        variant="text"
        onClick={(e:any) => handleMenuOpen(e, params.row)}
      >
        <MoreVertical className="w-4 h-4" />
      </Button>
    </Tooltip>
  </div>
)
}
], [handleMemberSelect]);`}
        />

        <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
          Add this code inside your page, between the{" "}
          <code>&lt;ThemeProvider&gt;</code> tags:
        </div>
        <CodeBlock
          language="tsx"
          code={`
{/* Members Section */}
<section id="members" className="mb-12">
<AdvancedDataGrid
  data={loyaltyMembers}
  columns={memberColumns}
  onRowSelect={handleMemberSelect}
  title="Loyalty Members"
  description="Advanced data table with comprehensive filtering, sorting, and member management features"
  pinnedColumns={{ left: ['actions'] }}
/>
</section>

{/* More Options Menu */}
<Menu
  options={[
    { label: "Download Data", value: "download", onClick: () => handleMenuAction("download"), leftIcon: <Download className="w-4 h-4" /> },
    { label: "Share Member", value: "share", onClick: () => handleMenuAction("share"), leftIcon: <Share2 className="w-4 h-4" /> },
    { label: "Add to Favorites", value: "favorite", onClick: () => handleMenuAction("favorite"), leftIcon: <Star className="w-4 h-4" /> },
    { label: "Send Email", value: "sendEmail", onClick: () => handleMenuAction("sendEmail"), leftIcon: <Mail className="w-4 h-4" /> },
    { label: "Call Member", value: "call", onClick: () => handleMenuAction("call"), leftIcon: <Phone className="w-4 h-4" /> },
    { label: "Send Message", value: "message", onClick: () => handleMenuAction("message"), leftIcon: <MessageSquare className="w-4 h-4" /> },
    { label: "Add to Group", value: "addToGroup", onClick: () => handleMenuAction("addToGroup"), leftIcon: <UserPlus className="w-4 h-4" /> },
    { label: "Delete Member", value: "delete", onClick: () => handleMenuAction("delete"), leftIcon: <Trash2 className="w-4 h-4" /> },
  ]}
  anchorEl={menuAnchorEl}
  open={Boolean(menuAnchorEl)}
  onClose={handleMenuClose}
  anchorOrigin={{
    vertical: 'bottom',
    horizontal: 'right',
  }}
  transformOrigin={{
    vertical: 'top',
    horizontal: 'right',
  }}
  PaperProps={{
    sx: {
      borderRadius: 1,
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
      minWidth: 200,
    }
  }}
/>



{/* Member Details Drawer */}
<Drawer
open={showMemberDrawer}
onClose={() => setShowMemberDrawer(false)}
title="Member Details"
className="w-[600px]"
>
{selectedMember && (
  <div className="space-y-6">
    {/* Header Section */}
    <div className="flex items-start gap-4 p-4 bg-[--md-sys-color-surface-container] rounded">
      <Avatar 
        size="lg" 
        className="bg-[--md-sys-color-primary] text-white font-semibold"
      >
        {selectedMember.firstName?.[0]}{selectedMember.lastName?.[0]}
      </Avatar>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-2">
          <Typography variant="title-large" className="font-semibold">
            {selectedMember.firstName} {selectedMember.lastName}
          </Typography>
          <Chip 
            label={selectedMember.tier} 
            className={
              selectedMember.tier === 'Diamond' ? 'bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] hover:bg-[--md-sys-color-primary-container] hover:shadow-none' :
              selectedMember.tier === 'Platinum' ? 'bg-[--md-sys-color-secondary-container] text-[--md-sys-color-on-secondary-container] hover:bg-[--md-sys-color-secondary-container] hover:shadow-none' :
              selectedMember.tier === 'Gold' ? 'bg-[--md-sys-color-warning-container] text-[--md-sys-color-on-warning-container] hover:bg-[--md-sys-color-warning-container] hover:shadow-none' :
              selectedMember.tier === 'Silver' ? 'bg-[--md-sys-color-surface-container-high] text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] hover:shadow-none' :
              'bg-[--md-sys-color-surface-container] text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container] hover:shadow-none'
            }
            size="small"
          />
        </div>
        <Typography variant="body-medium" color="on-surface-variant" className="mb-1">
          {selectedMember.email}
        </Typography>
        <Typography variant="body-medium" color="on-surface-variant">
          {selectedMember.phone}
        </Typography>
      </div>
      <div className="text-right">
        <Chip 
          label={selectedMember.status} 
                      className={
              selectedMember.status === 'Active' ? 'bg-[--md-sys-color-success-container] text-[--md-sys-color-on-success-container] hover:bg-[--md-sys-color-success-container] hover:shadow-none' :
              selectedMember.status === 'Inactive' ? 'bg-[--md-sys-color-surface-container] text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container] hover:shadow-none' :
              selectedMember.status === 'Suspended' ? 'bg-red-100 text-red-800 hover:bg-red-200 hover:shadow-none' :
              'bg-[--md-sys-color-warning-container] text-[--md-sys-color-on-warning-container] hover:bg-[--md-sys-color-warning-container] hover:shadow-none'
            }
          size="small"
        />
      </div>
    </div>

    {/* Tabs */}
    <div>
      <Tabs 
        value={activeTab} 
        onChange={(_, newValue:any) => setActiveTab(newValue)}
        sx={StyledTabs.primary}
      >
        <Tab label="Overview" sx={StyledTab.primary} />
        <Tab label="Activity" sx={StyledTab.primary} />
        <Tab label="Rewards" sx={StyledTab.primary} />
        <Tab label="Preferences" sx={StyledTab.primary} />
      </Tabs>

      {/* Overview Tab */}
      <TabPanel value={activeTab} index={0}>
        <div className="space-y-6">
          {/* Key Metrics with Enhanced Visualization */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 bg-[--md-sys-color-primary-container] rounded-xl border border-[--md-sys-color-outline-variant]">
              <div className="flex items-center justify-between mb-2">
                <Typography variant="label-small" className="!text-[--md-sys-color-on-secondary-container]">
                  Current Points
                </Typography>
                <div className="w-8 h-8 bg-[--md-sys-color-primary] rounded-full flex items-center justify-center">
                  <Award className="w-4 h-4 text-[--md-sys-color-on-primary]" />
                </div>
              </div>
              <Typography variant="headline-small" className="font-bold text-[--md-sys-color-on-primary-container]">
                {selectedMember.points?.toLocaleString()}
              </Typography>
              <div className="mt-2 text-label-small text-[--md-sys-color-on-primary-container]">
                {((selectedMember.points / selectedMember.lifetimePoints) * 100).toFixed(1)}% of lifetime
              </div>
            </div>
            <div className="p-4 bg-[--md-sys-color-secondary-container] rounded-xl border border-[--md-sys-color-outline-variant]">
              <div className="flex items-center justify-between mb-2">
                <Typography variant="label-small" className="!text-[--md-sys-color-on-secondary-container]">
                  Lifetime Points
                </Typography>
                <div className="w-8 h-8 bg-[--md-sys-color-secondary] rounded-full flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-[--md-sys-color-on-secondary]" />
                </div>
              </div>
              <Typography variant="headline-small" className="font-bold text-[--md-sys-color-on-secondary-container]">
                {selectedMember.lifetimePoints?.toLocaleString()}
              </Typography>
              <div className="mt-2 text-label-small text-[--md-sys-color-on-secondary-container]">
                {Math.floor(selectedMember.lifetimePoints / 1000)}k total
              </div>
            </div>
            <div className="p-4 bg-[--md-sys-color-tertiary-container] rounded-xl border border-[--md-sys-color-outline-variant]">
              <div className="flex items-center justify-between mb-2">
                <Typography variant="label-small" color="on-surface-variant">
                  Total Spent
                </Typography>
                <div className="w-8 h-8 bg-[--md-sys-color-tertiary] rounded-full flex items-center justify-center">
                  <ShoppingCart className="w-4 h-4 text-[--md-sys-color-on-tertiary]" />
                </div>
              </div>
              <Typography variant="headline-small" className="font-bold text-[--md-sys-color-on-tertiary-container]">
                ${selectedMember?.totalSpent?.toLocaleString() || "0"}
              </Typography>
              <div className="mt-2 text-label-small text-[--md-sys-color-on-tertiary-container]">
                ${selectedMember?.avgOrderValue || "0"} avg/order
              </div>
            </div>
            <div className="p-4 bg-[--md-sys-color-surface-container-high] rounded-xl border border-[--md-sys-color-outline-variant]">
              <div className="flex items-center justify-between mb-2">
                <Typography variant="label-small" color="on-surface-variant">
                  Orders
                </Typography>
                <div className="w-8 h-8 bg-[--md-sys-color-primary] rounded-full flex items-center justify-center">
                  <Activity className="w-4 h-4 text-[--md-sys-color-on-primary]" />
                </div>
              </div>
              <Typography variant="headline-small" className="font-bold text-[--md-sys-color-on-surface]">
                {selectedMember?.orderCount || '0'}
              </Typography>
              <div className="mt-2 text-label-small text-[--md-sys-color-on-surface-variant]">
                {Math.ceil((selectedMember?.orderCount || 0) / 12)} orders/month avg
              </div>
            </div>
          </div>

          {/* Member Info with Enhanced Layout */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-1 h-4 bg-[--md-sys-color-primary] rounded-full"></div>
              <Typography variant="title-medium" className="font-semibold">
                Member Information
              </Typography>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-[--md-sys-color-surface-container] rounded">
                <Typography variant="label-small" color="on-surface-variant" className="mb-1">
                  Member ID
                </Typography>
                <Typography variant="body-medium" className="font-medium">
                  {selectedMember?.memberId || 'N/A'}
                </Typography>
              </div>
              <div className="p-3 bg-[--md-sys-color-surface-container] rounded">
                <Typography variant="label-small" color="on-surface-variant" className="mb-1">
                  Join Date
                </Typography>
                <Typography variant="body-medium" className="font-medium">
                  {selectedMember?.joinDate ? new Date(selectedMember.joinDate).toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'short', 
                    day: 'numeric' 
                  }) : 'N/A'}
                </Typography>
              </div>
              <div className="p-3 bg-[--md-sys-color-surface-container] rounded">
                <Typography variant="label-small" color="on-surface-variant" className="mb-1">
                  Location
                </Typography>
                <Typography variant="body-medium" className="font-medium">
                  {selectedMember?.location || 'N/A'}
                </Typography>
              </div>
              <div className="p-3 bg-[--md-sys-color-surface-container] rounded">
                <Typography variant="label-small" color="on-surface-variant" className="mb-1">
                  Assigned Manager
                </Typography>
                <Typography variant="body-medium" className="font-medium">
                  {selectedMember.assignedManager?.name}
                </Typography>
              </div>
            </div>
          </div>
        </div>
      </TabPanel>

      {/* Activity Tab */}
      <TabPanel value={activeTab} index={1}>
        <div className="space-y-6">
          {/* Activity Timeline */}
          <div className="p-4 bg-[--md-sys-color-surface-container] rounded-xl border border-[--md-sys-color-outline-variant]">
                          <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-2 bg-[--md-sys-color-primary] rounded-full"></div>
              <Typography variant="title-medium" className="font-semibold">
                Recent Activity
              </Typography>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-white rounded shadow-sm">
                <div className="w-10 h-10 bg-[--md-sys-color-success-container] rounded-full flex items-center justify-center">
                  <Activity className="w-5 h-5 text-[--md-sys-color-on-success-container]" />
                </div>
                <div className="flex-1">
                  <Typography variant="body-medium" className="font-medium">
                    Last Activity
                  </Typography>
                  <Typography variant="label-small" color="on-surface-variant">
                    {selectedMember?.lastActivity ? new Date(selectedMember.lastActivity).toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    }) : 'N/A'}
                  </Typography>
                </div>
                <div className="text-right">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 bg-white rounded shadow-sm">
                <div className="w-10 h-10 bg-[--md-sys-color-primary-container] rounded-full flex items-center justify-center">
                  <ShoppingCart className="w-5 h-5 text-[--md-sys-color-on-primary-container]" />
                </div>
                <div className="flex-1">
                  <Typography variant="body-medium" className="font-medium">
                    Average Order Value
                  </Typography>
                  <Typography variant="label-small" color="on-surface-variant">
                    ${selectedMember?.avgOrderValue || "0"} per order
                  </Typography>
                </div>
                <div className="text-right">
                  <Typography variant="title-small" className="font-bold text-[--md-sys-color-primary]">
                    ${selectedMember?.avgOrderValue || "0"}
                  </Typography>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 bg-white rounded shadow-sm">
                <div className="w-10 h-10 bg-[--md-sys-color-tertiary-container] rounded-full flex items-center justify-center">
                  <Gift className="w-5 h-5 text-[--md-sys-color-on-tertiary-container]" />
                </div>
                <div className="flex-1">
                  <Typography variant="body-medium" className="font-medium">
                    Rewards Redeemed
                  </Typography>
                  <Typography variant="label-small" color="on-surface-variant">
                    {selectedMember?.rewardsRedeemed || '0'} rewards claimed
                  </Typography>
                </div>
                <div className="text-right">
                  <Typography variant="title-small" className="font-bold text-[--md-sys-color-tertiary]">
                    {selectedMember?.rewardsRedeemed || '0'}
                  </Typography>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 bg-white rounded shadow-sm">
                <div className="w-10 h-10 bg-[--md-sys-color-surface-container-high] rounded-full flex items-center justify-center">
                  <Users className="w-5 h-5 text-[--md-sys-color-on-surface-variant]" />
                </div>
                <div className="flex-1">
                  <Typography variant="body-medium" className="font-medium">
                    Referrals Generated
                  </Typography>
                  <Typography variant="label-small" color="on-surface-variant">
                    {selectedMember?.referralCount || '0'} successful referrals
                  </Typography>
                </div>
                <div className="text-right">
                  <Typography variant="title-small" className="font-bold text-[--md-sys-color-on-surface]">
                    {selectedMember?.referralCount || '0'}
                  </Typography>
                </div>
              </div>
            </div>
          </div>
        </div>
      </TabPanel>

      {/* Rewards Tab */}
      <TabPanel value={activeTab} index={2}>
        <div className="space-y-6">
          {/* Next Reward Progress */}
          <div className="p-4 bg-[--md-sys-color-surface-container] rounded-xl border border-[--md-sys-color-outline-variant]">
                          <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-2 bg-[--md-sys-color-primary] rounded-full"></div>
              <Typography variant="title-medium" className="font-semibold">
                Next Reward
              </Typography>
            </div>
            <div className="space-y-4">
              <div className="p-3 bg-white rounded shadow-sm">
                <Typography variant="body-medium" className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                  {selectedMember.nextReward?.name}
                </Typography>
                <Typography variant="label-small" color="on-surface-variant" className="mt-1">
                  {selectedMember.nextReward?.currentProgress?.toLocaleString()} / {selectedMember.nextReward?.pointsRequired?.toLocaleString()} points
                </Typography>
              </div>
              <ProgressIndicator
                type="linear"
                value={selectedMember.nextReward?.currentProgress}
                maxValue={selectedMember.nextReward?.pointsRequired}
                showLabel={true}
                label="Progress"
                showRemaining={true}
                remainingText={\`\${(selectedMember.nextReward?.pointsRequired || 0) - (selectedMember.nextReward?.currentProgress || 0)} points needed\`}
              />
              <div className="text-center">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-[--md-sys-color-primary-container] rounded-full">
                  <Target className="w-4 h-4 text-[--md-sys-color-on-primary-container]" />
                  <Typography variant="label-small" className="!text-[--md-sys-color-on-primary-container] font-medium">
                    {Math.round(((selectedMember.nextReward?.currentProgress || 0) / (selectedMember.nextReward?.pointsRequired || 1)) * 100)}% Complete
                  </Typography>
                </div>
              </div>
            </div>
          </div>

          {/* Reward Statistics */}
          <div className="p-4 bg-[--md-sys-color-surface-container] rounded-xl border border-[--md-sys-color-outline-variant]">
                          <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-2 bg-[--md-sys-color-secondary] rounded-full"></div>
              <Typography variant="title-medium" className="font-semibold">
                Reward Statistics
              </Typography>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-white rounded text-center shadow-sm">
                <div className="w-12 h-12 bg-[--md-sys-color-secondary] rounded-full flex items-center justify-center mx-auto mb-2">
                  <Gift className="w-6 h-6 text-[--md-sys-color-on-secondary]" />
                </div>
                                  <Typography variant="headline-small" className="font-bold text-[--md-sys-color-on-surface]">
                    {selectedMember?.rewardsRedeemed || '0'}
                  </Typography>
                <Typography variant="label-small" color="on-surface-variant">
                  Total Redeemed
                </Typography>
              </div>
              <div className="p-3 bg-white rounded text-center shadow-sm">
                <div className="w-12 h-12 bg-[--md-sys-color-tertiary] rounded-full flex items-center justify-center mx-auto mb-2">
                  <Users className="w-6 h-6 text-[--md-sys-color-on-tertiary]" />
                </div>
                                  <Typography variant="headline-small" className="font-bold text-[--md-sys-color-on-surface]">
                    {selectedMember?.referralCount || '0'}
                  </Typography>
                <Typography variant="label-small" color="on-surface-variant">
                  Referral Bonus
                </Typography>
              </div>
            </div>
          </div>
        </div>
      </TabPanel>

      {/* Preferences Tab */}
      <TabPanel value={activeTab} index={3}>
        <div className="space-y-6">
          {/* Preferences */}
          <div className="p-4 bg-[--md-sys-color-surface-container] rounded-xl border border-[--md-sys-color-outline-variant]">
                          <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-2 bg-[--md-sys-color-primary] rounded-full"></div>
              <Typography variant="title-medium" className="font-semibold">
                Categories of Interest
              </Typography>
            </div>
            <div className="space-y-4">
              <div className="p-3 bg-white rounded shadow-sm">
                <Typography variant="label-small" color="on-surface-variant" className="mb-3">
                  Shopping Preferences
                </Typography>
                <div className="flex flex-wrap gap-2">
                  {selectedMember?.preferences?.map((pref: string, index: number) => (
                    <Chip 
                      key={index} 
                      label={pref} 
                      size="small" 
                      variant="outlined"
                      className="bg-[--md-sys-color-primary-container] border-[--md-sys-color-primary] text-[--md-sys-color-on-primary-container] hover:bg-[--md-sys-color-primary-container]"
                    />
                  )) || <Typography variant="body-small" color="on-surface-variant">No preferences available</Typography>}
                </div>
              </div>
            </div>
          </div>

          {/* Tags */}
          <div className="p-4 bg-[--md-sys-color-surface-container] rounded-xl border border-[--md-sys-color-outline-variant]">
                          <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-2 bg-[--md-sys-color-secondary] rounded-full"></div>
              <Typography variant="title-medium" className="font-semibold">
                Member Tags
              </Typography>
            </div>
            <div className="p-3 bg-white rounded shadow-sm">
              <Typography variant="label-small" color="on-surface-variant" className="mb-3">
                Behavioral & Demographic Tags
              </Typography>
              <div className="flex flex-wrap gap-2">
                {selectedMember?.tags?.map((tag: string, index: number) => (
                  <Chip 
                    key={index} 
                    label={tag} 
                    size="small"
                                          className="bg-[--md-sys-color-secondary-container] text-[--md-sys-color-on-secondary-container] hover:bg-[--md-sys-color-secondary-container]"
                  />
                )) || <Typography variant="body-small" color="on-surface-variant">No tags available</Typography>}
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="p-4 bg-[--md-sys-color-surface-container] rounded-xl border border-[--md-sys-color-outline-variant]">
                          <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-2 bg-[--md-sys-color-tertiary] rounded-full"></div>
              <Typography variant="title-medium" className="font-semibold">
                Member Notes
              </Typography>
            </div>
            <div className="p-3 bg-white rounded shadow-sm">
              <Typography variant="label-small" color="on-surface-variant" className="mb-2">
                Customer Service Notes
              </Typography>
              <Typography variant="body-medium" className="text-[--md-sys-color-on-surface] leading-relaxed">
                {selectedMember?.notes || 'No notes available for this member.'}
              </Typography>
            </div>
          </div>
        </div>
      </TabPanel>
    </div>
  </div>
)}
</Drawer>`}
        />
      </Accordion>

      {/* Best Practices Section */}
      <section className="mt-12 mb-8">
        <SectionHeader
          title="Best Practices"
          description="Guidelines for using the data display with proper accessibility and user experience."
        />

        <BestPractices
          variant="simple"
          doItems={[
            {
              text: "Use proper data pagination",
              description:
                "Implement pagination for large datasets to improve performance",
            },
            {
              text: "Provide clear column headers",
              description: "Use descriptive and consistent column names",
            },
            {
              text: "Enable sorting and filtering",
              description:
                "Allow users to sort and filter data for better analysis",
            },
            {
              text: "Use appropriate data types",
              description: "Format numbers, dates, and text appropriately",
            },
            {
              text: "Implement row selection",
              description: "Allow users to select rows for bulk actions",
            },
            {
              text: "Add loading states",
              description: "Show loading indicators during data fetching",
            },
          ]}
          dontItems={[
            {
              text: "Overload with too many columns",
              description: "Keep columns focused and relevant to the use case",
            },
            {
              text: "Ignore mobile responsiveness",
              description: "Ensure tables work well on all device sizes",
            },
            {
              text: "Forget accessibility features",
              description: "Include proper ARIA labels and keyboard navigation",
            },
            {
              text: "Use inconsistent formatting",
              description:
                "Maintain consistent date, number, and text formatting",
            },
            {
              text: "Display raw data without context",
              description:
                "Provide meaningful context and explanations for data",
            },
          ]}
        />
      </section>
    </div>
  );
};

export default DataDisplay;
