"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/AdminComponent/Navbar";
import Loading from "@/components/ui/Loading";

// --- FIREBASE IMPORTS ---
import { auth, db } from "@/lib/firebase/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const [checking, setChecking] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        // 🔐 1. Listen for auth state changes
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (!user) {
                // Not logged in
                router.push("/signin");
                return;
            }

            try {
                // 📄 2. Load profile from Firestore (Point Read)
                const userDocRef = doc(db, "users", user.uid);
                const userDocSnap = await getDoc(userDocRef);

                if (!userDocSnap.exists()) {
                    // Profile document missing
                    router.push("/signin");
                    return;
                }

                const userData = userDocSnap.data();
                
                // 🛡️ 3. Check for admin role
                // In Firestore, we typically use a 'role' field instead of Appwrite's 'labels' array
                // Example: { role: "admin" } or { isAdmin: true }
                const adminCheck = userData.role === "admin" || userData.isAdmin === true;
                
                setIsAdmin(adminCheck);

                // 🔹 Redirect based on admin role
                if (!adminCheck) {
                    router.push("/404"); // Send non-admins to 404 to hide the admin route
                }
            } catch (err) {
                console.error("Auth check failed:", err);
                router.push("/signin");
            } finally {
                setChecking(false);
            }
        });

        // Cleanup listener on unmount
        return () => unsubscribe();
    }, [router]);

    // 🌀 Show loading while verifying user
    if (checking) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <Loading />
            </div>
        );
    }

    // 🎉 If user is valid, render admin layout
    if (isAdmin) {
        return (
            <>
                <Navbar />
                <main className="flex flex-col min-h-screen">{children}</main>
            </>
        );
    }

    // Return null if not checking and not admin (router will handle redirect)
    return null;
}