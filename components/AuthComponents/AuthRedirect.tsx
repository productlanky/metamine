"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth"; 
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase/firebase";

export default function AuthRedirect({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Firebase's real-time observer
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          // Fetch the user's role/labels from Firestore
          const userDoc = await getDoc(doc(db, "users", user.uid));
          const userData = userDoc.data();
          
          const isAdmin = userData?.role === "admin" || userData?.isAdmin === true;

          router.replace(isAdmin ? "/admin-Dashboard-Panel" : "/dashboard");
        } catch (err) {
          console.error("Error fetching user data:", err);
          setLoading(false);
        }
      } else {
        // No user → stay on login/signup page
        setLoading(false);
      }
    });

    return () => unsubscribe(); // Cleanup listener
  }, [router]);

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-brand-600" />
      </div>
    );
  }

  return <>{children}</>;
}