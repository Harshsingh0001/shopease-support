import React from "react";
import {
  Shirt,
  Activity,
  Layers,
  Sparkles,
  Shield,
  Heart,
  Watch,
  Headphones,
  Footprints,
  Glasses,
  Home,
  Tag,
  Laptop,
  Briefcase,
} from "lucide-react";

export type StorefrontIconName =
  | "shirt"
  | "activity"
  | "layers"
  | "sparkles"
  | "shield"
  | "heart"
  | "watch"
  | "headphones"
  | "footprints"
  | "glasses"
  | "home"
  | "tag"
  | "laptop"
  | "briefcase";

interface DepartmentIconProps {
  name: StorefrontIconName;
  className?: string;
}

export const DepartmentIcon: React.FC<DepartmentIconProps> = ({
  name,
  className = "w-5 h-5",
}) => {
  const props = { className, strokeWidth: 1.5 };

  switch (name) {
    case "shirt":
      return <Shirt {...props} />;
    case "activity":
      return <Activity {...props} />;
    case "layers":
      return <Layers {...props} />;
    case "sparkles":
      return <Sparkles {...props} />;
    case "shield":
      return <Shield {...props} />;
    case "heart":
      return <Heart {...props} />;
    case "watch":
      return <Watch {...props} />;
    case "headphones":
      return <Headphones {...props} />;
    case "footprints":
      return <Footprints {...props} />;
    case "glasses":
      return <Glasses {...props} />;
    case "home":
      return <Home {...props} />;
    case "tag":
      return <Tag {...props} />;
    case "laptop":
      return <Laptop {...props} />;
    case "briefcase":
      return <Briefcase {...props} />;
    default:
      return <Tag {...props} />;
  }
};
