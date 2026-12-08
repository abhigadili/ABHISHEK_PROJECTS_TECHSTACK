import { Button } from "@lm-org/rds";
import { Bell, User } from "lucide-react";
import React from "react";

const HeaderContent: React.FC = () => {
  return (
    <>
      <div className="flex items-center gap-2 justify-end w-full">
        <Button size="icon" iconVariant="standard">
          <Bell className="w-4 h-4" />
        </Button>
        <div className="w-8 h-8 bg-[--md-sys-color-primary] rounded-full flex items-center justify-center">
          <User className="w-4 h-4 text-[--md-sys-color-on-primary]" />
        </div>
      </div>
    </>
  );
};

export default HeaderContent;
