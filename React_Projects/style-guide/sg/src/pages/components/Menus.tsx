import {
  Archive,
  BarChart3,
  Bell,
  Bookmark,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Clock,
  Coins,
  Copy,
  Crown,
  Edit,
  Eye,
  Flag,
  Gift,
  Heart,
  LogOut,
  Menu as MenuIcon,
  MessageSquare,
  MoreVertical,
  Settings,
  Share,
  Shield,
  Star,
  Target,
  User,
} from "lucide-react";
import React, { useEffect, useRef, useState } from "react";

import { AccessibilitySection } from "../../components/AccessibilitySection";
import { BestPractices } from "../../components/BestPractices";
import { CodeBlock } from "../../components/CodeBlock";
import { Accordion } from "../../components/common/Accordion";
import { Avatar } from "../../components/common/Avatar/Avatar";
import { Button } from "../../components/common/Button/Button";
import { Card } from "../../components/common/Card/Card";
import { Menu } from "../../index";
import { SectionHeader } from "../../components/common/SectionHeader";
import { PageHeader } from "../../components/PageHeader";
import { ComponentPageSkeleton } from "../../components/ComponentPageSkeleton";
import { PageNavigation } from "../../components/PageNavigation";
import { Tooltip } from "../../components/common/Tooltip/Tooltip";

const Menus: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);

  // Loading effect
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  // Add keyboard highlight styles
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .keyboard-highlight {
        background-color: var(--md-sys-color-primary-container) !important;
        color: var(--md-sys-color-on-primary-container) !important;
        outline: 2px solid var(--md-sys-color-primary) !important;
        outline-offset: -2px !important;
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const [showBasicMenu, setShowBasicMenu] = useState(false);
  const [showNestedMenu, setShowNestedMenu] = useState(false);
  const [showNestedSubmenu, setShowNestedSubmenu] = useState(false);
  const [showContextMenu, setShowContextMenu] = useState(false);
  const [contextMenuPosition, setContextMenuPosition] = useState({
    x: 0,
    y: 0,
  });
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [nestedMenuOption, setNestedMenuOption] = useState<string | null>(null);
  const [contextMenuOption, setContextMenuOption] = useState<string | null>(
    null
  );
  const [userMenuOption, setUserMenuOption] = useState<string | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const basicMenuButtonRef = useRef<HTMLButtonElement>(null);
  const nestedMenuButtonRef = useRef<HTMLButtonElement>(null);
  const userMenuButtonRef = useRef<HTMLButtonElement>(null);

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenuPosition({ x: e.clientX, y: e.clientY });
    setShowContextMenu(true);
  };

  // Close context menu when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      if (showContextMenu) {
        setShowContextMenu(false);
      }
    };

    if (showContextMenu) {
      // Add a small delay to prevent immediate closure
      const timeoutId = setTimeout(() => {
        document.addEventListener("click", handleClickOutside);
        document.addEventListener("contextmenu", handleClickOutside);
      }, 100);

      return () => {
        clearTimeout(timeoutId);
        document.removeEventListener("click", handleClickOutside);
        document.removeEventListener("contextmenu", handleClickOutside);
      };
    }
  }, [showContextMenu]);

  const handleOptionClick = (
    option: string,
    menuType: "basic" | "nested" | "context" | "user" = "basic"
  ) => {
    switch (menuType) {
      case "basic":
        setSelectedOption(option);
        break;
      case "nested":
        setNestedMenuOption(option);
        setShowNestedMenu(false);
        setShowNestedSubmenu(false);
        break;
      case "context":
        setContextMenuOption(option);
        setShowContextMenu(false);
        break;
      case "user":
        setUserMenuOption(option);
        setShowUserMenu(false);
        break;
    }
  };

  const getActionDescription = (action: string, menuType: string) => {
    const actionMap: Record<string, Record<string, string>> = {
      basic: {
        view: "View Profile",
        edit: "Edit Member",
        message: "Send Message",
        award: "Award Points",
        share: "Share Profile",
        archive: "Archive Member",
      },
      nested: {
        profile: "Profile Settings",
        points: "Points & Rewards",
        benefits: "Tier Benefits",
        history: "Redemption History",
        rules: "Program Rules",
        notifications: "Notifications",
        privacy: "Privacy & Security",
      },
      context: {
        favorite: "Add to Favorites",
        bookmark: "Bookmark",
        share: "Share",
        "copy-link": "Copy Link",
      },
      user: {
        profile: "My Profile",
        settings: "Account Settings",
        dashboard: "Loyalty Dashboard",
        help: "Help & Support",
        logout: "Sign Out",
      },
    };

    return actionMap[menuType]?.[action] || action;
  };

  {
    /* Disable scrolling when any menu is open */
  }
  useEffect(() => {
    const isAnyMenuOpen =
      showBasicMenu || showNestedMenu || showContextMenu || showUserMenu;

    if (isAnyMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    {
      /* Cleanup function to restore scrolling when component unmounts */
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [showBasicMenu, showNestedMenu, showContextMenu, showUserMenu]);

  // Handle click outside for nested menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showNestedMenu && nestedMenuButtonRef.current) {
        const target = event.target as Node;
        const menuElement = document.querySelector('[data-nested-menu]');

        if (menuElement && !menuElement.contains(target) && !nestedMenuButtonRef.current.contains(target)) {
          setShowNestedMenu(false);
          setShowNestedSubmenu(false);
        }
      }
    };

    if (showNestedMenu) {
      document.addEventListener('click', handleClickOutside);
    }

    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [showNestedMenu]);

  // Handle keyboard navigation for submenu
  useEffect(() => {
    if (!showNestedSubmenu) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowUp' || event.key === 'ArrowDown' || event.key === 'ArrowLeft' || event.key === 'Escape') {
        event.preventDefault();

        const submenuContainer = document.querySelector('[data-submenu]');
        if (!submenuContainer) return;

        // Get all button elements in the submenu
        // Get submenu buttons
        const submenuButtonsContainer = submenuContainer.querySelector('.py-1');
        if (!submenuButtonsContainer) return;
        
        const submenuItems = Array.from(submenuButtonsContainer.children).filter(child => 
          child.tagName === 'BUTTON'
        ) as HTMLButtonElement[];
        
        if (submenuItems.length === 0) return;



        // Find current focused item
        let currentIndex = -1;
        for (let i = 0; i < submenuItems.length; i++) {
          if (submenuItems[i] === document.activeElement || 
              submenuItems[i].classList.contains('keyboard-highlight')) {
            currentIndex = i;
            break;
          }
        }

        if (currentIndex === -1) {
          currentIndex = 0;
        }



        if (event.key === 'Escape') {
          setShowNestedSubmenu(false);
          return;
        }

        if (event.key === 'ArrowLeft') {
          // Go back to main menu
          setShowNestedSubmenu(false);
          // Focus the parent menu item after submenu closes
          setTimeout(() => {
            const mainMenuContainer = document.querySelector('[data-nested-menu]');
            if (mainMenuContainer) {
              const mainMenuButtonsContainer = mainMenuContainer.querySelector('.py-1');
              if (mainMenuButtonsContainer) {
                const loyaltyProgramButton = Array.from(
                  mainMenuButtonsContainer.querySelectorAll('button')
                ).find(btn => btn.textContent?.includes('Loyalty Program')) as HTMLButtonElement;

                if (loyaltyProgramButton) {
                  loyaltyProgramButton.focus();
                  loyaltyProgramButton.classList.add('keyboard-highlight');
                }
              }
            }
          }, 50);
          return;
        }

        // Calculate next index
        let nextIndex: number;
        if (event.key === 'ArrowUp') {
          nextIndex = currentIndex === 0 ? submenuItems.length - 1 : currentIndex - 1;
        } else if (event.key === 'ArrowDown') {
          nextIndex = currentIndex === submenuItems.length - 1 ? 0 : currentIndex + 1;
        } else {
          return;
        }

        // Update focus and highlight
        submenuItems[currentIndex].classList.remove('keyboard-highlight');
        const targetItem = submenuItems[nextIndex];
        targetItem.classList.add('keyboard-highlight');
        targetItem.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showNestedSubmenu]);
  // Handle keyboard navigation for nested menus
  useEffect(() => {
    if (!showNestedMenu) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowUp' || event.key === 'ArrowDown' || event.key === 'ArrowRight' || event.key === 'Escape') {
        event.preventDefault();

        const menuContainer = document.querySelector('[data-nested-menu]');
        if (!menuContainer) {
          return;
        }

        // Get main menu buttons, excluding submenu buttons
        const allButtons = menuContainer.querySelectorAll('button');
        const menuItems = Array.from(allButtons).filter(button => {
          const isInSubmenu = button.closest('[data-submenu]');
          return !isInSubmenu;
        }) as HTMLButtonElement[];
        
        if (menuItems.length === 0) return;

        // Find current focused item
        let currentIndex = -1;
        for (let i = 0; i < menuItems.length; i++) {
          if (menuItems[i] === document.activeElement || menuItems[i].classList.contains('keyboard-highlight')) {
            currentIndex = i;
            break;
          }
        }

        if (currentIndex === -1) {
          currentIndex = 0;
        }



        if (event.key === 'Escape') {
          setShowNestedMenu(false);
          setShowNestedSubmenu(false);
          return;
        }

        if (event.key === 'ArrowRight') {
          // Check if current item has a submenu
          const currentItem = menuItems[currentIndex];
          if (currentItem && currentItem.textContent?.includes('Loyalty Program')) {
            setShowNestedSubmenu(true);
            // Focus first submenu item
            setTimeout(() => {
              const submenuContainer = document.querySelector('[data-submenu]');
              if (submenuContainer) {
                const submenuButtonsContainer = submenuContainer.querySelector('.py-1');
                if (submenuButtonsContainer) {
                  const submenuItems = Array.from(submenuButtonsContainer.querySelectorAll('button')) as HTMLButtonElement[];
                  if (submenuItems.length > 0) {
                    menuItems[currentIndex].classList.remove('keyboard-highlight');
                    submenuItems[0].focus();
                    submenuItems[0].classList.add('keyboard-highlight');
                  }
                }
              }
            }, 100);
          }
          return;
        }

        // Disable main menu navigation when submenu is open
        if (showNestedSubmenu) {
          return;
        }

        // Calculate next index
        let nextIndex: number;
        if (event.key === 'ArrowUp') {
          nextIndex = currentIndex === 0 ? menuItems.length - 1 : currentIndex - 1;
        } else if (event.key === 'ArrowDown') {
          nextIndex = currentIndex === menuItems.length - 1 ? 0 : currentIndex + 1;
        } else {
          return;
        }



                // Update focus and highlight
        menuItems[currentIndex].classList.remove('keyboard-highlight');
        const targetItem = menuItems[nextIndex];
        targetItem.classList.add('keyboard-highlight');
        targetItem.focus();
        targetItem.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showNestedMenu, showNestedSubmenu]);

  if (isLoading) {
    return <ComponentPageSkeleton />;
  }

  return (
    <div className="p-6 mx-auto space-y-8 max-w-7xl">
      {/* Header */}
      <PageHeader
        title="Menus"
        description="Menus display contextual options and actions on temporary surfaces that appear when users interact with controls."
        icon={<MenuIcon />}
      />

      {/* Basic Menu */}
      <section className="space-y-6">
        <SectionHeader title="Variants" variant="h2" />

        <Card className="p-8 border border-[--md-sys-color-outline-variant]">
          <SectionHeader
            title="Basic Menu"
            description="A simple menu with standard actions and options for member management."
            variant="h2"
          />
          <div className="space-y-6">
            <div className="flex items-center gap-4 p-6 bg-[--md-sys-color-surface-container] rounded-xl">
              <div className="flex items-center gap-3">
                <Avatar size="md">
                  <User className="w-5 h-5" />
                </Avatar>
                <div>
                  <p className="text-body-large font-medium text-[--md-sys-color-on-surface]">
                    Sarah Johnson
                  </p>
                  <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                    Platinum Member
                  </p>
                </div>
              </div>

              <div className="relative ml-auto">
                <Tooltip title="More actions">
                  <Button
                    ref={basicMenuButtonRef}
                    variant="text"
                    size="icon"
                    onClick={() => setShowBasicMenu(!showBasicMenu)}
                    className="hover:shadow-elevation-1"
                    aria-label="Open actions menu"
                    aria-expanded={showBasicMenu}
                    aria-controls="basic-menu"
                  >
                    <MoreVertical className="w-5 h-5" />
                  </Button>
                </Tooltip>

                <Menu
                  open={showBasicMenu}
                  onClose={() => setShowBasicMenu(false)}
                  anchorEl={basicMenuButtonRef.current}
                  options={[
                    {
                      label: "View Profile",
                      value: "view",
                      leftIcon: <Eye className="w-4 h-4" />,
                      onClick: () => handleOptionClick("view", "basic"),
                    },
                    {
                      label: "Edit Member",
                      value: "edit",
                      leftIcon: <Edit className="w-4 h-4" />,
                      onClick: () => handleOptionClick("edit", "basic"),
                    },
                    {
                      label: "Send Message",
                      value: "message",
                      leftIcon: <MessageSquare className="w-4 h-4" />,
                      onClick: () => handleOptionClick("message", "basic"),
                    },
                    {
                      label: "Award Points",
                      value: "award",
                      leftIcon: <Coins className="w-4 h-4" />,
                      onClick: () => handleOptionClick("award", "basic"),
                    },
                    {
                      label: "Share Profile",
                      value: "share",
                      leftIcon: <Share className="w-4 h-4" />,
                      onClick: () => handleOptionClick("share", "basic"),
                    },
                    {
                      label: "Archive",
                      value: "archive",
                      leftIcon: <Archive className="w-4 h-4" />,
                      onClick: () => handleOptionClick("archive", "basic"),
                    },
                  ]}
                />
              </div>
            </div>

            {selectedOption && (
              <div className="bg-[--md-sys-color-success-container] text-[--md-sys-color-on-success-container] p-4 rounded flex items-center gap-3">
                <CheckCircle className="w-4 h-4" />
                <span>
                  {getActionDescription(selectedOption, "basic")} completed
                  successfully!
                </span>
              </div>
            )}
          </div>

          <Accordion
            title="Show Code"
            variant="code"
            defaultExpanded={false}
            className="mt-4"
          >
            <div className="space-y-4">
              <div>
                <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add these imports at the top of your <code>App.tsx</code>{" "}
                  page:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`import { Avatar, Button, Tooltip, Menu } from '@lm-org/rds';
import { Archive, CheckCircle, Coins, Edit, Eye, MessageSquare, MoreVertical, Share, User } from 'lucide-react';
import React, { useRef, useState } from 'react';`}
                />
              </div>
              <div>
                <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add this code above the &apos;return&apos; statement in{" "}
                  <code>App.tsx</code> page:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`const [showBasicMenu, setShowBasicMenu] = useState(false);
const [selectedOption, setSelectedOption] = useState<string | null>(null);
const basicMenuButtonRef = useRef<HTMLButtonElement>(null);

const handleOptionClick = (option: string, menuType: 'basic' | 'nested' | 'context' | 'user' = 'basic') => {
  switch (menuType) {
    case 'basic':
      setSelectedOption(option);
      setShowBasicMenu(false);
      break;
    default:
      console.log('Option clicked:', option);
  }
};

const getActionDescription = (action: string, menuType: string) => {
  const actionMap: Record<string, Record<string, string>> = {
    basic: {
      view: "View Profile",
      edit: "Edit Member",
      message: "Send Message",
      award: "Award Points",
      share: "Share Profile",
      archive: "Archive Member"
    },
    nested: {
      profile: "Profile Settings",
      points: "Points & Rewards",
      benefits: "Tier Benefits",
      history: "Redemption History",
      rules: "Program Rules",
      notifications: "Notifications",
      privacy: "Privacy & Security"
    },
    context: {
      favorite: "Add to Favorites",
      bookmark: "Bookmark",
      share: "Share",
      "copy-link": "Copy Link"
    },
    user: {
      profile: "My Profile",
      settings: "Account Settings",
      dashboard: "Loyalty Dashboard",
      help: "Help & Support",
      logout: "Sign Out"
    }
  };

  return actionMap[menuType]?.[action] || action;
};`}
                />
              </div>
              <div>
                <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add this code inside your page, between the{" "}
                  <code>&lt;ThemeProvider&gt;</code> tags:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`<div className="flex flex-col justify-center p-6 gap-4 max-w-md mx-auto">
  <div className="flex justify-between gap-4 p-6 bg-[--md-sys-color-surface-container] rounded-xl">
    <div className="flex items-center gap-3">
      <Avatar size="md">
        <User className="w-5 h-5" />
      </Avatar>
      <div>
        <p className="text-body-large font-medium text-[--md-sys-color-on-surface]">
          Sarah Johnson
        </p>
        <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
          Platinum Member
        </p>
      </div>
    </div>

    <div className="relative">
      <Tooltip title="More actions">
        <Button
          ref={basicMenuButtonRef}
          variant="text"
          size="icon"
          onClick={() => setShowBasicMenu(!showBasicMenu)}
          className="hover:shadow-elevation-1"
          aria-label="Open actions menu"
          aria-expanded={showBasicMenu}
          aria-controls="basic-menu"
        >
          <MoreVertical className="w-5 h-5" />
        </Button>
      </Tooltip>

      <Menu
        open={showBasicMenu}
        onClose={() => setShowBasicMenu(false)}
        anchorEl={basicMenuButtonRef.current}
        options={[
          {
            label: 'View Profile',
            value: 'view',
            leftIcon: <Eye className="w-4 h-4" />,
            onClick: () => handleOptionClick("view", "basic")
          },
          {
            label: 'Edit Member',
            value: 'edit',
            leftIcon: <Edit className="w-4 h-4" />,
            onClick: () => handleOptionClick("edit", "basic")
          },
          {
            label: 'Send Message',
            value: 'message',
            leftIcon: <MessageSquare className="w-4 h-4" />,
            onClick: () => handleOptionClick("message", "basic")
          },
          {
            label: 'Award Points',
            value: 'award',
            leftIcon: <Coins className="w-4 h-4" />,
            onClick: () => handleOptionClick("award", "basic")
          },
          {
            label: 'Share Profile',
            value: 'share',
            leftIcon: <Share className="w-4 h-4" />,
            onClick: () => handleOptionClick("share", "basic")
          },
          {
            label: 'Archive',
            value: 'archive',
            leftIcon: <Archive className="w-4 h-4" />,
            onClick: () => handleOptionClick("archive", "basic")
          }
        ]}
      />
    </div>
  </div>

  {selectedOption && (
    <div className="bg-[--md-sys-color-success-container] text-[--md-sys-color-on-success-container] p-4 rounded flex items-center gap-3">
      <CheckCircle className="w-4 h-4" />
      <span>{getActionDescription(selectedOption, 'basic')} completed successfully!</span>
    </div>
  )}
  </div>`}
                />
              </div>
            </div>
          </Accordion>
        </Card>
      </section>

      {/* Nested Menu */}
      <section className="space-y-6">
        <Card className="p-8 border border-[--md-sys-color-outline-variant]">
          <SectionHeader
            title="Nested Menu"
            description="Hierarchical settings with nested options for complex menu structures."
            variant="h2"
          />
          <div className="space-y-6">
            <div className="flex items-center gap-4 p-6 bg-[--md-sys-color-surface-container] rounded-xl">
              <div className="relative">
                <Button
                  ref={nestedMenuButtonRef}
                  variant="outlined"
                  onClick={() => setShowNestedMenu(!showNestedMenu)}
                  startIcon={<Settings className="w-4 h-4" />}
                  className="flex items-center justify-between gap-2"
                  aria-label="Open settings menu"
                  aria-expanded={showNestedMenu}
                  aria-controls="nested-menu"
                >
                  <span>Account Settings</span>
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>

                {showNestedMenu && (
                  <div
                    data-nested-menu
                    className="fixed bg-[--md-sys-color-surface-container-lowest] border border-[--md-sys-color-outline-variant] rounded-xl shadow-elevation-2 min-w-[200px] z-[9999] py-2"
                    style={{
                      top: nestedMenuButtonRef.current
                        ? nestedMenuButtonRef.current.getBoundingClientRect()
                          .bottom + 4
                        : 0,
                      left: nestedMenuButtonRef.current
                        ? nestedMenuButtonRef.current.getBoundingClientRect()
                          .left
                        : 0,
                    }}

                  >
                    <div className="py-1">
                      <button
                        className="w-full px-4 py-2 text-left text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] transition-colors duration-200 flex items-center justify-between"
                        onClick={() => handleOptionClick("profile", "nested")}
                      >
                        <div className="flex items-center gap-3">
                          <User className="w-4 h-4" />
                          <span>Profile Settings</span>
                        </div>
                      </button>

                      <div
                        className="relative"
                        onMouseEnter={() => setShowNestedSubmenu(true)}
                        onMouseLeave={() => setShowNestedSubmenu(false)}
                      >
                        <button className="w-full px-4 py-2 text-left text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] transition-colors duration-200 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Crown className="w-4 h-4" />
                            <span>Loyalty Program</span>
                          </div>
                          <ChevronRight className="w-4 h-4" />
                        </button>

                        {/* Submenu for Loyalty Program */}
                        {showNestedSubmenu && (
                          <div
                            data-submenu
                            className="absolute left-full top-0 bg-[--md-sys-color-surface-container-lowest] border border-[--md-sys-color-outline-variant] rounded-xl min-w-[200px] z-50 py-2"
                            onMouseEnter={() => setShowNestedSubmenu(true)}
                            onMouseLeave={() => setShowNestedSubmenu(false)}
                          >
                            <div className="py-1">
                              <button
                                className="w-full px-4 py-2 text-left text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] transition-colors duration-200 flex items-center gap-3"
                                onClick={() => handleOptionClick("points", "nested")}
                                tabIndex={0}
                              >
                                <Star className="w-4 h-4" />
                                <span>Points & Rewards</span>
                              </button>
                              <button
                                className="w-full px-4 py-2 text-left text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] transition-colors duration-200 flex items-center gap-3"
                                onClick={() => handleOptionClick("benefits", "nested")}
                                tabIndex={0}
                              >
                                <Gift className="w-4 h-4" />
                                <span>Tier Benefits</span>
                              </button>
                              <button
                                className="w-full px-4 py-2 text-left text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] transition-colors duration-200 flex items-center gap-3"
                                onClick={() => handleOptionClick("history", "nested")}
                                tabIndex={0}
                              >
                                <Clock className="w-4 h-4" />
                                <span>Redemption History</span>
                              </button>
                              <button
                                className="w-full px-4 py-2 text-left text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] transition-colors duration-200 flex items-center gap-3"
                                onClick={() => handleOptionClick("rules", "nested")}
                                tabIndex={0}
                              >
                                <Flag className="w-4 h-4" />
                                <span>Program Rules</span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      <button
                        className="w-full px-4 py-2 text-left text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] transition-colors duration-200 flex items-center gap-3"
                        onClick={() =>
                          handleOptionClick("notifications", "nested")
                        }
                      >
                        <Bell className="w-4 h-4" />
                        <span>Notifications</span>
                      </button>

                      <button
                        className="w-full px-4 py-2 text-left text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] transition-colors duration-200 flex items-center gap-3"
                        onClick={() => handleOptionClick("privacy", "nested")}
                      >
                        <Shield className="w-4 h-4" />
                        <span>Privacy & Security</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {nestedMenuOption && (
              <div className="bg-[--md-sys-color-success-container] text-[--md-sys-color-on-success-container] p-4 rounded flex items-center gap-3">
                <CheckCircle className="w-4 h-4" />
                <span>
                  {getActionDescription(nestedMenuOption, "nested")} selected
                  successfully!
                </span>
              </div>
            )}
          </div>

          <Accordion
            title="Show Code"
            variant="code"
            defaultExpanded={false}
            className="mt-4"
          >
            <div className="space-y-4">
              <div>
                <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add these imports at the top of your <code>App.tsx</code>{" "}
                  page:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`import { Button } from '@lm-org/rds';
import { Settings, ChevronRight, User, Crown, Bell, Shield, Star, Clock, Flag, Gift, CheckCircle } from 'lucide-react';
import React, { useRef, useState, useEffect } from 'react';`}
                />
              </div>
              <div>
                <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add this code above the &apos;return&apos; statement in{" "}
                  <code>App.tsx</code> page:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`// Add keyboard highlight styles
useEffect(() => {
  const style = document.createElement('style');
  style.textContent = \`
    .keyboard-highlight {
      background-color: var(--md-sys-color-primary-container) !important;
      color: var(--md-sys-color-on-primary-container) !important;
      outline: 2px solid var(--md-sys-color-primary) !important;
      outline-offset: -2px !important;
    }
  \`;
  document.head.appendChild(style);

  return () => {
    document.head.removeChild(style);
  };
}, []);

const [showNestedMenu, setShowNestedMenu] = useState(false);
const [showNestedSubmenu, setShowNestedSubmenu] = useState(false);
const [nestedMenuOption, setNestedMenuOption] = useState<string | null>(null);
const nestedMenuButtonRef = useRef<HTMLButtonElement>(null);

const handleOptionClick = (option: string, menuType: 'basic' | 'nested' | 'context' | 'user' = 'basic') => {
  switch (menuType) {
    case 'nested':
      setNestedMenuOption(option);
      setShowNestedMenu(false);
      setShowNestedSubmenu(false);
      break;
    default:
      console.log('Option clicked:', option);
  }
};

const getActionDescription = (action: string, menuType: string) => {
  const actionMap: Record<string, Record<string, string>> = {
    basic: {
      view: "View Profile",
      edit: "Edit Member",
      message: "Send Message",
      award: "Award Points",
      share: "Share Profile",
      archive: "Archive Member",
    },
    nested: {
      profile: "Profile Settings",
      points: "Points & Rewards",
      benefits: "Tier Benefits",
      history: "Redemption History",
      rules: "Program Rules",
      notifications: "Notifications",
      privacy: "Privacy & Security",
    },
    context: {
      favorite: "Add to Favorites",
      bookmark: "Bookmark",
      share: "Share",
      "copy-link": "Copy Link",
    },
    user: {
      profile: "My Profile",
      settings: "Account Settings",
      dashboard: "Loyalty Dashboard",
      help: "Help & Support",
      logout: "Sign Out",
    },
  };

  return actionMap[menuType]?.[action] || action;
};

// Handle keyboard navigation for submenu
useEffect(() => {
  if (!showNestedSubmenu) return;

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown' || event.key === 'ArrowLeft' || event.key === 'Escape') {
      event.preventDefault();

      const submenuContainer = document.querySelector('[data-submenu]');
      if (!submenuContainer) return;

      // Get submenu buttons
      const submenuButtonsContainer = submenuContainer.querySelector('.py-1');
      if (!submenuButtonsContainer) return;
      
      const submenuItems = Array.from(submenuButtonsContainer.children).filter(child => 
        child.tagName === 'BUTTON'
      ) as HTMLButtonElement[];
      
      if (submenuItems.length === 0) return;

      // Find current focused item
      let currentIndex = -1;
      for (let i = 0; i < submenuItems.length; i++) {
        if (submenuItems[i] === document.activeElement || 
            submenuItems[i].classList.contains('keyboard-highlight')) {
          currentIndex = i;
          break;
        }
      }

      if (currentIndex === -1) {
        currentIndex = 0;
      }

      if (event.key === 'Escape') {
        setShowNestedSubmenu(false);
        return;
      }

      if (event.key === 'ArrowLeft') {
        // Go back to main menu
        setShowNestedSubmenu(false);
        // Focus the parent menu item after submenu closes
        setTimeout(() => {
          const mainMenuContainer = document.querySelector('[data-nested-menu]');
          if (mainMenuContainer) {
            const mainMenuButtonsContainer = mainMenuContainer.querySelector('.py-1');
            if (mainMenuButtonsContainer) {
              const loyaltyProgramButton = Array.from(
                mainMenuButtonsContainer.querySelectorAll('button')
              ).find(btn => btn.textContent?.includes('Loyalty Program')) as HTMLButtonElement;

              if (loyaltyProgramButton) {
                loyaltyProgramButton.focus();
                loyaltyProgramButton.classList.add('keyboard-highlight');
              }
            }
          }
        }, 50);
        return;
      }

      // Calculate next index
      let nextIndex: number;
      if (event.key === 'ArrowUp') {
        nextIndex = currentIndex === 0 ? submenuItems.length - 1 : currentIndex - 1;
      } else if (event.key === 'ArrowDown') {
        nextIndex = currentIndex === submenuItems.length - 1 ? 0 : currentIndex + 1;
      } else {
        return;
      }

      // Update focus and highlight
      submenuItems[currentIndex].classList.remove('keyboard-highlight');
      const targetItem = submenuItems[nextIndex];
      targetItem.classList.add('keyboard-highlight');
      targetItem.focus();
    }
  };

  document.addEventListener('keydown', handleKeyDown);
  return () => {
    document.removeEventListener('keydown', handleKeyDown);
  };
}, [showNestedSubmenu]);

// Handle keyboard navigation for nested menus
useEffect(() => {
  if (!showNestedMenu) return;

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown' || event.key === 'ArrowRight' || event.key === 'Escape') {
      event.preventDefault();

      const menuContainer = document.querySelector('[data-nested-menu]');
      if (!menuContainer) {
        return;
      }

      // Get main menu buttons, excluding submenu buttons
      const allButtons = menuContainer.querySelectorAll('button');
      const menuItems = Array.from(allButtons).filter(button => {
        const isInSubmenu = button.closest('[data-submenu]');
        return !isInSubmenu;
      }) as HTMLButtonElement[];
      
      if (menuItems.length === 0) return;

      // Find current focused item
      let currentIndex = -1;
      for (let i = 0; i < menuItems.length; i++) {
        if (menuItems[i] === document.activeElement || menuItems[i].classList.contains('keyboard-highlight')) {
          currentIndex = i;
          break;
        }
      }

      if (currentIndex === -1) {
        currentIndex = 0;
      }

      if (event.key === 'Escape') {
        setShowNestedMenu(false);
        setShowNestedSubmenu(false);
        return;
      }

      if (event.key === 'ArrowRight') {
        // Check if current item has a submenu
        const currentItem = menuItems[currentIndex];
        if (currentItem && currentItem.textContent?.includes('Loyalty Program')) {
          setShowNestedSubmenu(true);
          // Focus first submenu item
          setTimeout(() => {
            const submenuContainer = document.querySelector('[data-submenu]');
            if (submenuContainer) {
              const submenuButtonsContainer = submenuContainer.querySelector('.py-1');
              if (submenuButtonsContainer) {
                const submenuItems = Array.from(submenuButtonsContainer.querySelectorAll('button')) as HTMLButtonElement[];
                if (submenuItems.length > 0) {
                  menuItems[currentIndex].classList.remove('keyboard-highlight');
                  submenuItems[0].focus();
                  submenuItems[0].classList.add('keyboard-highlight');
                }
              }
            }
          }, 100);
        }
        return;
      }

      // Disable main menu navigation when submenu is open
      if (showNestedSubmenu) {
        return;
      }

      // Calculate next index
      let nextIndex: number;
      if (event.key === 'ArrowUp') {
        nextIndex = currentIndex === 0 ? menuItems.length - 1 : currentIndex - 1;
      } else if (event.key === 'ArrowDown') {
        nextIndex = currentIndex === menuItems.length - 1 ? 0 : currentIndex + 1;
      } else {
        return;
      }

      // Update focus and highlight
      menuItems[currentIndex].classList.remove('keyboard-highlight');
      const targetItem = menuItems[nextIndex];
      targetItem.classList.add('keyboard-highlight');
      targetItem.focus();
      targetItem.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  };

  document.addEventListener('keydown', handleKeyDown);
  return () => {
    document.removeEventListener('keydown', handleKeyDown);
  };
}, [showNestedMenu, showNestedSubmenu]);

// Handle click outside for nested menu
useEffect(() => {
  const handleClickOutside = (event: MouseEvent) => {
    if (showNestedMenu && nestedMenuButtonRef.current) {
      const target = event.target as Node;
      const menuElement = document.querySelector('[data-nested-menu]');
      
      if (menuElement && !menuElement.contains(target) && !nestedMenuButtonRef.current.contains(target)) {
        setShowNestedMenu(false);
        setShowNestedSubmenu(false);
      }
    }
  };

  if (showNestedMenu) {
    document.addEventListener('click', handleClickOutside);
  }

  return () => {
    document.removeEventListener('click', handleClickOutside);
  };
}, [showNestedMenu]);`}
                />
              </div>
              <div>
                <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add this code inside your page, between the{" "}
                  <code>&lt;ThemeProvider&gt;</code> tags:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`<div className="w-full flex justify-center pt-6">
  <div className="relative">
    <Button
      ref={nestedMenuButtonRef}
      variant="outlined"
      onClick={() => setShowNestedMenu(!showNestedMenu)}
      startIcon={<Settings className="w-4 h-4" />}
      className="flex items-center justify-between gap-2"
      aria-label="Open settings menu"
      aria-expanded={showNestedMenu}
      aria-controls="nested-menu"
    >
      <span>Account Settings</span>
      <ChevronRight className="w-4 h-4 ml-2" />
    </Button>

    {/* Main Menu */}
    {showNestedMenu && (
      <div 
        data-nested-menu
        className="fixed bg-[--md-sys-color-surface-container-lowest] border border-[--md-sys-color-outline-variant] rounded-xl shadow-elevation-2 min-w-[200px] z-[9999] py-2"
        style={{
          top: nestedMenuButtonRef.current ? nestedMenuButtonRef.current.getBoundingClientRect().bottom + 4 : 0,
          left: nestedMenuButtonRef.current ? nestedMenuButtonRef.current.getBoundingClientRect().left : 0,
        }}
      >
        <div className="py-1">
          <button
            className="w-full px-4 py-2 text-left text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] transition-colors duration-200 flex items-center justify-between"
            onClick={() => handleOptionClick('profile', 'nested')}
          >
            <div className="flex items-center gap-3">
              <User className="w-4 h-4" />
              <span>Profile Settings</span>
            </div>
          </button>
          
          <div 
            className="relative"
            onMouseEnter={() => setShowNestedSubmenu(true)}
            onMouseLeave={() => setShowNestedSubmenu(false)}
          >
            <button className="w-full px-4 py-2 text-left text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] transition-colors duration-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Crown className="w-4 h-4" />
                <span>Loyalty Program</span>
              </div>
              <ChevronRight className="w-4 h-4" />
            </button>
            
            {/* Submenu for Loyalty Program */}
            {showNestedSubmenu && (
              <div 
                data-submenu
                className="absolute left-full top-0 bg-[--md-sys-color-surface-container-lowest] border border-[--md-sys-color-outline-variant] rounded-xl min-w-[200px] z-50 py-2"
                onMouseEnter={() => setShowNestedSubmenu(true)}
                onMouseLeave={() => setShowNestedSubmenu(false)}
              >
                <div className="py-1">
                  <button
                    className="w-full px-4 py-2 text-left text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] transition-colors duration-200 flex items-center gap-3"
                    onClick={() => handleOptionClick('points', 'nested')}
                    tabIndex={0}
                  >
                    <Star className="w-4 h-4" />
                    <span>Points & Rewards</span>
                  </button>
                  <button
                    className="w-full px-4 py-2 text-left text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] transition-colors duration-200 flex items-center gap-3"
                    onClick={() => handleOptionClick('benefits', 'nested')}
                    tabIndex={0}
                  >
                    <Gift className="w-4 h-4" />
                    <span>Tier Benefits</span>
                  </button>
                  <button
                    className="w-full px-4 py-2 text-left text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] transition-colors duration-200 flex items-center gap-3"
                    onClick={() => handleOptionClick('history', 'nested')}
                    tabIndex={0}
                  >
                    <Clock className="w-4 h-4" />
                    <span>Redemption History</span>
                  </button>
                  <button
                    className="w-full px-4 py-2 text-left text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] transition-colors duration-200 flex items-center gap-3"
                    onClick={() => handleOptionClick('rules', 'nested')}
                    tabIndex={0}
                  >
                    <Star className="w-4 h-4" />
                    <span>Program Rules</span>
                  </button>
                </div>
              </div>
            )}
          </div>
          
          <button
            className="w-full px-4 py-2 text-left text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] transition-colors duration-200 flex items-center gap-3"
            onClick={() => handleOptionClick('notifications', 'nested')}
          >
            <Bell className="w-4 h-4" />
            <span>Notifications</span>
          </button>
          
          <button
            className="w-full px-4 py-2 text-left text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] transition-colors duration-200 flex items-center gap-3"
            onClick={() => handleOptionClick('privacy', 'nested')}
          >
            <Shield className="w-4 h-4" />
            <span>Privacy & Security</span>
          </button>
        </div>
      </div>
    )}
  </div>
</div>

{/* Success message */}
<div className="w-full flex justify-center mt-5">
  {nestedMenuOption && (
    <div className="bg-[--md-sys-color-success-container] text-[--md-sys-color-on-success-container] p-4 rounded flex items-center gap-3">
      <CheckCircle className="w-4 h-4" />
      <span>
        {getActionDescription(nestedMenuOption, "nested")} selected successfully!
      </span>
    </div>
  )}
</div>`}
                />
              </div>
            </div>
          </Accordion>
        </Card>
      </section>

      {/* Context Menu */}
      <section className="space-y-6">
        <Card className="p-8 border border-[--md-sys-color-outline-variant]">
          <div className="space-y-6">
            <SectionHeader
              title="Right-Click Menu"
              description=" Context-sensitive actions"
            />
            <div
              className="p-8 bg-[--md-sys-color-surface-container] rounded-xl cursor-context-menu border-2 border-dashed border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] transition-colors"
              onContextMenu={handleContextMenu}
            >
              <div className="space-y-2 text-center">
                <Target className="w-8 h-8 mx-auto text-[--md-sys-color-on-surface-variant]" />
                <p className="text-[--md-sys-color-on-surface] font-medium">
                  Right-click anywhere in this area
                </p>
                <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
                  Try it to see contextual actions
                </p>
              </div>
            </div>

            {showContextMenu && (
              <div
                className="fixed bg-[--md-sys-color-surface-container-lowest] border border-[--md-sys-color-outline-variant] rounded-xl shadow-elevation-2 min-w-[200px] z-[9999] py-2"
                style={{
                  top: contextMenuPosition.y,
                  left: contextMenuPosition.x,
                }}
                onMouseLeave={() => setShowContextMenu(false)}
              >
                <div className="py-1">
                  <button
                    className="w-full px-4 py-2 text-left text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] transition-colors duration-200 flex items-center gap-3"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOptionClick("favorite", "context");
                    }}
                  >
                    <Heart className="w-4 h-4" />
                    <span>Add to Favorites</span>
                  </button>
                  <button
                    className="w-full px-4 py-2 text-left text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] transition-colors duration-200 flex items-center gap-3"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOptionClick("bookmark", "context");
                    }}
                  >
                    <Bookmark className="w-4 h-4" />
                    <span>Bookmark</span>
                  </button>
                  <button
                    className="w-full px-4 py-2 text-left text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] transition-colors duration-200 flex items-center gap-3"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOptionClick("share", "context");
                    }}
                  >
                    <Share className="w-4 h-4" />
                    <span>Share</span>
                  </button>
                  <button
                    className="w-full px-4 py-2 text-left text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] transition-colors duration-200 flex items-center gap-3"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOptionClick("copy-link", "context");
                    }}
                  >
                    <Copy className="w-4 h-4" />
                    <span>Copy Link</span>
                  </button>
                </div>
              </div>
            )}

            {contextMenuOption && (
              <div className="bg-[--md-sys-color-success-container] text-[--md-sys-color-on-success-container] p-4 rounded flex items-center gap-3">
                <CheckCircle className="w-4 h-4" />
                <span>
                  {getActionDescription(contextMenuOption, "context")} completed
                  successfully!
                </span>
              </div>
            )}
          </div>
          <Accordion
            title="Show Code"
            variant="code"
            defaultExpanded={false}
            className="mt-4"
          >
            <div className="space-y-4">
              <div>
                <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add these imports at the top of your <code>App.tsx</code>{" "}
                  page:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`import { Heart, Bookmark, Share, Copy, Target, CheckCircle } from 'lucide-react';
import React, { useState, useEffect } from 'react';`}
                />
              </div>
              <div>
                <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add this code above the &apos;return&apos; statement in{" "}
                  <code>App.tsx</code> page:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`const [showContextMenu, setShowContextMenu] = useState(false);
const [contextMenuPosition, setContextMenuPosition] = useState({ x: 0, y: 0 });
const [contextMenuOption, setContextMenuOption] = useState<string | null>(null);

const getActionDescription = (action: string, menuType: string) => {
    const actionMap: Record<string, Record<string, string>> = {
      basic: {
        view: "View Profile",
        edit: "Edit Member",
        message: "Send Message",
        award: "Award Points",
        share: "Share Profile",
        archive: "Archive Member",
      },
      nested: {
        profile: "Profile Settings",
        points: "Points & Rewards",
        benefits: "Tier Benefits",
        history: "Redemption History",
        rules: "Program Rules",
        notifications: "Notifications",
        privacy: "Privacy & Security",
      },
      context: {
        favorite: "Add to Favorites",
        bookmark: "Bookmark",
        share: "Share",
        "copy-link": "Copy Link",
      },
      user: {
        profile: "My Profile",
        settings: "Account Settings",
        dashboard: "Loyalty Dashboard",
        help: "Help & Support",
        logout: "Sign Out",
      },
    };

    return actionMap[menuType]?.[action] || action;
  };

const handleContextMenu = (e: React.MouseEvent) => {
  e.preventDefault();
  e.stopPropagation();
  setContextMenuPosition({ x: e.clientX, y: e.clientY });
  setShowContextMenu(true);
};

// Close context menu when clicking outside
useEffect(() => {
  const handleClickOutside = (event: MouseEvent) => {
    if (showContextMenu) {
      setShowContextMenu(false);
    }
  };

  if (showContextMenu) {
    // Add a small delay to prevent immediate closure
    const timeoutId = setTimeout(() => {
      document.addEventListener('click', handleClickOutside);
      document.addEventListener('contextmenu', handleClickOutside);
    }, 100);

    return () => {
      clearTimeout(timeoutId);
      document.removeEventListener('click', handleClickOutside);
      document.removeEventListener('contextmenu', handleClickOutside);
    };
  }
}, [showContextMenu]);

const handleOptionClick = (option: string, menuType: 'basic' | 'nested' | 'context' | 'user' = 'basic') => {
  switch (menuType) {
    case 'context':
      setContextMenuOption(option);
      setShowContextMenu(false);
      break;
    default:
      console.log('Option clicked:', option);
  }
};

{/* Disable scrolling when menu is open */}
useEffect(() => {
  if (showContextMenu) {
    document.body.style.overflow = 'hidden';
  } else {
    document.body.style.overflow = 'unset';
  }

  {/* Cleanup function to restore scrolling when component unmounts */}
  return () => {
    document.body.style.overflow = 'unset';
  };
}, [showContextMenu]);`}
                />
              </div>
              <div>
                <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add this code inside your page, between the{" "}
                  <code>&lt;ThemeProvider&gt;</code> tags:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`<div className="w-full flex justify-center">
  <div>
    <div 
      className="p-8 bg-[--md-sys-color-surface-container] rounded-xl cursor-context-menu border-2 border-dashed border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] transition-colors"
      onContextMenu={handleContextMenu}
    >
      <div className="space-y-2 text-center">
        <Target className="w-8 h-8 mx-auto text-[--md-sys-color-on-surface-variant]" />
        <p className="text-[--md-sys-color-on-surface] font-medium">
          Right-click anywhere in this area
        </p>
        <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
          Try it to see contextual actions
        </p>
      </div>
    </div>

    {showContextMenu && (
      <div 
        className="fixed bg-[--md-sys-color-surface-container-lowest] border border-[--md-sys-color-outline-variant] rounded-xl shadow-elevation-2 min-w-[200px] z-[9999] py-2"
        style={{
          top: contextMenuPosition.y,
          left: contextMenuPosition.x,
        }}
        onMouseLeave={() => setShowContextMenu(false)}
      >
        <div className="py-1">
          <button
            className="w-full px-4 py-2 text-left text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] transition-colors duration-200 flex items-center gap-3"
            onClick={(e) => {
              e.stopPropagation();
              handleOptionClick("favorite", "context");
            }}
          >
            <Heart className="w-4 h-4" />
            <span>Add to Favorites</span>
          </button>
          <button
            className="w-full px-4 py-2 text-left text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] transition-colors duration-200 flex items-center gap-3"
            onClick={(e) => {
              e.stopPropagation();
              handleOptionClick("bookmark", "context");
            }}
          >
            <Bookmark className="w-4 h-4" />
            <span>Bookmark</span>
          </button>
          <button
            className="w-full px-4 py-2 text-left text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] transition-colors duration-200 flex items-center gap-3"
            onClick={(e) => {
              e.stopPropagation();
              handleOptionClick("share", "context");
            }}
          >
            <Share className="w-4 h-4" />
            <span>Share</span>
          </button>
          <button
            className="w-full px-4 py-2 text-left text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] transition-colors duration-200 flex items-center gap-3"
            onClick={(e) => {
              e.stopPropagation();
              handleOptionClick("copy-link", "context");
            }}
          >
            <Copy className="w-4 h-4" />
            <span>Copy Link</span>
          </button>
        </div>
      </div>
    )}
  </div>
</div>
<div className="w-full flex justify-center mt-5">
        {contextMenuOption && (
              <div className="bg-[--md-sys-color-success-container] text-[--md-sys-color-on-success-container] p-4 rounded flex items-center gap-3">
                <CheckCircle className="w-4 h-4" />
                <span>
                  {getActionDescription(contextMenuOption, "context")} completed
                  successfully!
                </span>
              </div>
            )}
      </div>`}
                />
              </div>
            </div>
          </Accordion>
        </Card>
      </section>

      {/* User Profile Menu */}
      <section className="space-y-6">
        <Card className="p-8 border border-[--md-sys-color-outline-variant]">
          <div className="space-y-6">
            <SectionHeader
              title="User Profile Menu"
              description="Complete user profile and settings with comprehensive account management options."
            />
            <div className="flex items-center gap-4 p-6 bg-[--md-sys-color-surface-container] rounded-xl">
              <div className="relative">
                <Button
                  ref={userMenuButtonRef}
                  variant="text"
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center justify-between w-full p-2 group"
                  aria-label="Open user menu"
                  aria-expanded={showUserMenu}
                  aria-controls="user-menu"
                >
                  <div className="flex items-center gap-3">
                    <Avatar
                      size="md"
                      className="ring-2 ring-[--md-sys-color-primary]"
                    >
                      <User className="w-5 h-5" />
                    </Avatar>
                    <div className="text-left">
                      <p className="text-body-large font-medium text-[--md-sys-color-on-surface] group-hover:text-[--md-sys-color-primary]">
                        John Smith
                      </p>
                      <div className="flex items-center gap-2">
                        <p className="text-body-small text-[--md-sys-color-on-surface-variant] group-hover:text-[--md-sys-color-primary]">
                          Gold Member
                        </p>
                      </div>
                    </div>
                  </div>
                  <ChevronDown className="w-5 h-5 ml-2 text-[--md-sys-color-on-surface-variant] group-hover:text-[--md-sys-color-primary]" />
                </Button>

                {showUserMenu && (
                  <Menu
                    open={showUserMenu}
                    onClose={() => setShowUserMenu(false)}
                    anchorEl={userMenuButtonRef.current}
                    options={[
                      {
                        label: "My Profile",
                        value: "profile",
                        leftIcon: <User className="w-4 h-4" />,
                        onClick: () => handleOptionClick("profile", "user"),
                      },
                      {
                        label: "Account Settings",
                        value: "settings",
                        leftIcon: <Settings className="w-4 h-4" />,
                        onClick: () => handleOptionClick("settings", "user"),
                      },
                      {
                        label: "Loyalty Dashboard",
                        value: "dashboard",
                        leftIcon: <BarChart3 className="w-4 h-4" />,
                        onClick: () => handleOptionClick("dashboard", "user"),
                      },
                      {
                        label: "Help & Support",
                        value: "help",
                        leftIcon: <Shield className="w-4 h-4" />,
                        onClick: () => handleOptionClick("help", "user"),
                      },
                      {
                        label: "Sign Out",
                        value: "logout",
                        leftIcon: <LogOut className="w-4 h-4" />,
                        onClick: () => handleOptionClick("logout", "user"),
                      },
                    ]}
                  />
                )}
              </div>
            </div>

            {userMenuOption && (
              <div className="bg-[--md-sys-color-success-container] text-[--md-sys-color-on-success-container] p-4 rounded flex items-center gap-3">
                <CheckCircle className="w-4 h-4" />
                <span>
                  {getActionDescription(userMenuOption, "user")} completed
                  successfully!
                </span>
              </div>
            )}
          </div>
          <Accordion
            title="Show Code"
            variant="code"
            defaultExpanded={false}
            className="mt-4"
          >
            <div className="space-y-4">
              <div>
                <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add these imports at the top of your <code>App.tsx</code>{" "}
                  page:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`import { useState, useRef } from 'react';
import { Button, Avatar, Menu } from '@lm-org/rds';
import { ChevronDown, User, Settings, BarChart3, Shield, LogOut, CheckCircle } from 'lucide-react';`}
                />
              </div>
              <div>
                <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add this code above the &apos;return&apos; statement in{" "}
                  <code>App.tsx</code> page:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`const [showUserMenu, setShowUserMenu] = useState(false);
const [userMenuOption, setUserMenuOption] = useState<string | null>(null);
const userMenuButtonRef = useRef<HTMLButtonElement>(null);

const getActionDescription = (action: string, menuType: string) => {
    const actionMap: Record<string, Record<string, string>> = {
      basic: {
        view: "View Profile",
        edit: "Edit Member",
        message: "Send Message",
        award: "Award Points",
        share: "Share Profile",
        archive: "Archive Member",
      },
      nested: {
        profile: "Profile Settings",
        points: "Points & Rewards",
        benefits: "Tier Benefits",
        history: "Redemption History",
        rules: "Program Rules",
        notifications: "Notifications",
        privacy: "Privacy & Security",
      },
      context: {
        favorite: "Add to Favorites",
        bookmark: "Bookmark",
        share: "Share",
        "copy-link": "Copy Link",
      },
      user: {
        profile: "My Profile",
        settings: "Account Settings",
        dashboard: "Loyalty Dashboard",
        help: "Help & Support",
        logout: "Sign Out",
      },
    };

    return actionMap[menuType]?.[action] || action;
  };

const handleOptionClick = (option: string, menuType: 'basic' | 'nested' | 'context' | 'user' = 'basic') => {
  switch (menuType) {
    case 'user':
      setUserMenuOption(option);
      setShowUserMenu(false);
      break;
    default:
      console.log('Option clicked:', option);
  }
};`}
                />
              </div>
              <div>
                <div className="mb-1 mt-3 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add this code inside your page, between the{" "}
                  <code>&lt;ThemeProvider&gt;</code> tags:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`<div className="flex items-center gap-4 p-6 justify-center rounded-xl">
  <div className="relative">
    <Button
      ref={userMenuButtonRef}
      variant="text"
      onClick={() => setShowUserMenu(!showUserMenu)}
      className="flex items-center justify-between w-full p-2"
      aria-label="Open user menu"
      aria-expanded={showUserMenu}
      aria-controls="user-menu"
    >
      <div className="flex items-center gap-3">
        <Avatar
          size="md"
          className="ring-2 ring-[--md-sys-color-primary]"
        >
          <User className="w-5 h-5" />
        </Avatar>
        <div className="text-left">
          <p className="text-body-large font-medium text-[--md-sys-color-on-surface]">
            John Smith
          </p>
          <div className="flex items-center gap-2">
            <p className="text-body-small text-[--md-sys-color-on-surface-variant]">
              Gold Member
            </p>
          </div>
        </div>
      </div>
      <ChevronDown className="w-5 h-5 ml-2 text-[--md-sys-color-on-surface-variant]" />
    </Button>
 
    <Menu
      open={showUserMenu}
      onClose={() => setShowUserMenu(false)}
      anchorEl={userMenuButtonRef.current}
      options={[
        {
          label: 'My Profile',
          value: 'profile',
          leftIcon: <User className="w-4 h-4" />,
          onClick: () => handleOptionClick('profile', 'user')
        },
        {
          label: 'Account Settings',
          value: 'settings',
          leftIcon: <Settings className="w-4 h-4" />,
          onClick: () => handleOptionClick('settings', 'user')
        },
        {
          label: 'Loyalty Dashboard',
          value: 'dashboard',
          leftIcon: <BarChart3 className="w-4 h-4" />,
          onClick: () => handleOptionClick('dashboard', 'user')
        },
        {
          label: 'Help & Support',
          value: 'help',
          leftIcon: <Shield className="w-4 h-4" />,
          onClick: () => handleOptionClick('help', 'user')
        },
        {
          label: 'Sign Out',
          value: 'logout',
          leftIcon: <LogOut className="w-4 h-4" />,
          onClick: () => handleOptionClick('logout', 'user')
        }
      ]}
    />
  </div>
</div>
<div className="w-full flex justify-center mt-5">
  {userMenuOption && (
    <div className="bg-[--md-sys-color-success-container] text-[--md-sys-color-on-success-container] p-4 rounded flex items-center gap-3">
      <CheckCircle className="w-4 h-4" />
      <span>
        {getActionDescription(userMenuOption, "user")} completed
        successfully!
      </span>
    </div>
  )}
</div>`}
                />
              </div>
            </div>
          </Accordion>
        </Card>
      </section>

      {/* Best Practices */}

      <section id="best-practices" className="mb-12">
        <SectionHeader
          title="Best Practices"
          description="Guidelines for implementing menus with proper accessibility and user experience."
        />
        <BestPractices
          doItems={[
            { text: "Use clear, concise menu labels" },
            { text: "Include relevant icons for better recognition" },
            { text: "Provide immediate visual feedback" },
            { text: "Group related actions logically" },
            { text: "Support keyboard navigation" },
            { text: "Use consistent menu positioning" },
            { text: "Implement proper ARIA attributes" },
          ]}
          dontItems={[
            { text: "Overcrowd menus with too many options" },
            { text: "Use menus for primary navigation" },
            { text: "Create deeply nested hierarchies" },
            { text: "Mix destructive and constructive actions" },
            { text: "Use vague or unclear labels" },
            { text: "Forget mobile touch target sizes" },
            { text: "Ignore accessibility requirements" },
          ]}
        />
      </section>

      {/* Accessibility */}
      <section id="accessibility" className="mb-12">
        <AccessibilitySection
          componentName="Menu"
          keyboardShortcuts={[
            { key: "Enter", description: "Activate menu item" },
            { key: "Space", description: "Activate menu item" },
            { key: "Arrow Keys", description: "Navigate menu items" },
            { key: "Escape", description: "Close menu" },
            { key: "Tab", description: "Move focus to next element" },
          ]}
          ariaLabels={[
            "Use aria-expanded for menu trigger state",
            'Include aria-haspopup="menu" on trigger',
            'Use role="menu" for menu container',
            "Include aria-labelledby to link menu to trigger",
          ]}
          screenReaderFeatures={[
            "Menu state and content are announced",
            "Navigation instructions are provided",
            "Selection states are communicated",
          ]}
          additionalNotes={[
            "Ensure minimum 48px touch targets for mobile",
            "Provide clear focus indicators",
            "Support both mouse and keyboard interaction",
          ]}
        />
      </section>

      <PageNavigation
        previousPage={{
          title: "Text Inputs",
          path: "/docs/components/form-controls/text-inputs",
        }}
        nextPage={{
          title: "Progress Indicators",
          path: "/docs/components/progress-indicators",
        }}
      />
    </div>
  );
};

export default Menus;
