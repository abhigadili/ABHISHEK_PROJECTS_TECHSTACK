import React from "react";
import * as MdIcons from "react-icons/md"; // Import all icons from 'react-icons/md'
import * as FaIcons from "react-icons/fa"; // Import all icons from 'react-icons/fa'

interface DynamicIconProps {
  iconName: string; // Example: "MdArrowForwardIos"
  size?: number;
  className?: string;
}

const DynamicIcon: React.FC<DynamicIconProps> = ({ iconName, size = 24, className }) => {
  const IconComponent = (MdIcons as any)[iconName]; // Dynamically get the icon

  if (!IconComponent) {
    const FaIconComponent = (FaIcons as any)[iconName]; // Dynamically get the icon
    if(!FaIconComponent){
      return <span className="text-red-500">Icon not found</span>; // Fallback for incorrect names
    }
    return <FaIconComponent className={className} size={size} />;
  }

  return <IconComponent className={className} size={size} />;
};

export default DynamicIcon;