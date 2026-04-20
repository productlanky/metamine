"use client"

import * as React from "react"
import { Hexagon } from "lucide-react" 
import { useEffect, useState } from "react"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"

// Icons
import { GrTransaction } from "react-icons/gr";
import { VscReferences } from "react-icons/vsc";
import { TbLayoutDashboardFilled } from "react-icons/tb";
import { SiAfterpay, SiBasicattentiontoken, SiWebmoney } from "react-icons/si";
import { IconType } from "react-icons/lib";
import { PiFilmScriptFill, PiRankingFill, PiScrollFill } from "react-icons/pi";
import { IoSettings } from "react-icons/io5";
import { FaLocationDot } from "react-icons/fa6";
import { RiSecurePaymentFill } from "react-icons/ri";

// --- FIREBASE IMPORTS ---
import { auth, db } from "@/lib/firebase/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

import { companyName } from "@/lib/data/info";
import Image from "next/image"

type NavItem = {
  name: string;
  icon: IconType;
  path: string; 
};

// Updated paths to match dashboard structure
const navItems: NavItem[] = [
  {
    icon: TbLayoutDashboardFilled,
    name: "Dashboard",
    path: "/dashboard",
  },
  // {
  //   icon: FaLocationDot,
  //   name: "Tracking",
  //   path: "/tracking"
  // },
  {
    icon: SiWebmoney,
    name: "Investments",
    path: "/investments",
  },
  {
    icon: PiFilmScriptFill,
    name: "Investments Logs",
    path: "/logs",
  },
  {
    icon: SiBasicattentiontoken,
    name: "Shares",
    path: "/shares", 
  },
  {
    icon: PiScrollFill,
    name: "Shares Logs",
    path: "/sharelogs",
  },
  {
    icon: GrTransaction,
    name: "Transactions",
    path: "/transactions",
  },
  {
    icon: SiAfterpay,
    name: "Deposit",
    path: "/deposit",
  },
  {
    icon: RiSecurePaymentFill,
    name: "Withdrawal",
    path: "/withdraw",
  },
  {
    icon: PiRankingFill,
    name: "Ranks",
    path: "/rank", 
  },
  {
    icon: VscReferences,
    name: "Referrals",
    path: "/referral",
  },
  {
    icon: IoSettings,
    name: "Account settings",
    path: "/profile",
  },
];

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  // State for the user
  const [user, setUser] = useState({
    name: "User",
    email: "user@example.com",
    avatar: "",
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listen for Firebase Auth state changes
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          // Fetch the user's profile from Firestore to get their first/last name and custom avatar
          const userDocRef = doc(db, "users", firebaseUser.uid);
          const userDocSnap = await getDoc(userDocRef);

          let displayName = firebaseUser.displayName || "Trader";
          let avatarUrl = firebaseUser.photoURL || `https://ui-avatars.com/api/?name=${displayName}&background=random&color=fff`;

          if (userDocSnap.exists()) {
            const data = userDocSnap.data();
            displayName = data.firstName ? `${data.firstName} ${data.lastName || ""}`.trim() : displayName;
            
            // If they uploaded a KYC photo or profile picture to Cloudinary, use it
            if (data.photo_url) {
              avatarUrl = data.photo_url;
            } else {
              // Update generic avatar with their actual name if photo_url is missing
              avatarUrl = `https://ui-avatars.com/api/?name=${displayName}&background=random&color=fff`;
            }
          }

          setUser({
            name: displayName,
            email: firebaseUser.email || "user@example.com",
            avatar: avatarUrl, 
          });
        } catch (error) {
          console.error("Failed to fetch sidebar user profile:", error);
        }
      } else {
        // Reset state if logged out
        setUser({
          name: "User",
          email: "user@example.com",
          avatar: "",
        });
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="p-4 flex-row items-center">
        <Image
          src="/images/icon/logos.png" // Ensure this path is correct
          alt="Logo"
          height={48}
          width={48}
          className="h-10 w-auto"
          priority
        />
        <div className="grid flex-1 text-left text-sm leading-tight">
          <span className="truncate font-bold text-base">{companyName}</span>
          <span className="truncate text-xs text-muted-foreground">Dashboard</span>
        </div>
      </SidebarHeader>

      <SidebarContent className="p-3">
        <NavMain items={navItems} />
      </SidebarContent>

      <SidebarFooter className="p-4">
        {loading ? (
          <div className="flex items-center gap-3 p-2">
            <div className="h-8 w-8 rounded-lg bg-gray-200 dark:bg-white/10 animate-pulse" />
            <div className="flex-1 space-y-1">
              <div className="h-3 w-20 rounded bg-gray-200 dark:bg-white/10 animate-pulse" />
              <div className="h-2 w-28 rounded bg-gray-200 dark:bg-white/10 animate-pulse" />
            </div>
          </div>
        ) : (
          <NavUser user={user} />
        )}
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}