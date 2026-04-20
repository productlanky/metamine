"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggleButton } from "@/components/common/ThemeToggleButton";
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import {
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
} from "@/components/ui/sidebar";

// --- FIREBASE IMPORTS ---
import { auth, db } from "@/lib/firebase/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import Loading from "@/components/ui/Loading";
import Script from "next/script";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const [checking, setChecking] = useState(true);

    const segments = pathname?.split("/").filter(Boolean) || [];

    /* --------------------------
       🔒 FIREBASE AUTH & SUSPENSION CHECK
       -------------------------- */
    useEffect(() => {
        // Use the observer to ensure the session is valid
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (!user) {
                router.push("/signin");
                return;
            }

            try {
                // Point Read: Fetch user profile directly using UID
                const userDocRef = doc(db, "users", user.uid);
                const userDoc = await getDoc(userDocRef);

                if (!userDoc.exists()) {
                    router.push("/signin");
                    return;
                }

                const profile = userDoc.data();
                const status = profile.status?.toLowerCase() || "active";

                if (status === "suspended") {
                    router.push("/suspended");
                    return;
                }

            } catch (err) {
                console.error("Firebase access check failed:", err);
                router.push("/signin");
            } finally {
                setChecking(false);
            }
        });

        return () => unsubscribe();
    }, [router]);

    if (checking) {
        return <Loading />;
    }

    /* --------------------------
       🧭 Breadcrumb Generator (No changes needed)
       -------------------------- */
    const buildBreadcrumbs = () =>
        segments.map((segment, index) => {
            const href = "/" + segments.slice(0, index + 1).join("/");
            const isLast = index === segments.length - 1;
            const label = segment.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

            return isLast ? (
                <BreadcrumbItem key={href}>
                    <BreadcrumbPage>{label}</BreadcrumbPage>
                </BreadcrumbItem>
            ) : (
                <BreadcrumbItem key={href}>
                    <BreadcrumbLink href={href}>{label}</BreadcrumbLink>
                    <BreadcrumbSeparator />
                </BreadcrumbItem>
            );
        });

    return (
        <>
            <SidebarProvider>
                <AppSidebar />
                <SidebarInset>
                    <header className="flex sticky top-0 h-14 shrink-0 items-center gap-2 px-4 bg-background z-50 border-b">
                        <SidebarTrigger className="-ml-1" />
                        <Separator orientation="vertical" className="mx-2 h-5" />
                        <Breadcrumb>
                            <BreadcrumbList>
                                {segments.length === 0 ? (
                                    <BreadcrumbItem>
                                        <BreadcrumbPage>Dashboard</BreadcrumbPage>
                                    </BreadcrumbItem>
                                ) : (
                                    buildBreadcrumbs()
                                )}
                            </BreadcrumbList>
                        </Breadcrumb>
                        <div className="ml-auto flex items-center">
                            <ThemeToggleButton />
                        </div>
                    </header>

                    <div className="flex flex-1 flex-col gap-4 p-4 bg-linear-to-br from-gray-50 to-gray-200 dark:from-black dark:to-gray-900">
                        {children}
                    </div>
                </SidebarInset>
            </SidebarProvider>
            <Script
                id="smartsupp-live-chat"
                strategy="afterInteractive"
                dangerouslySetInnerHTML={{
                    __html: `
      var _smartsupp = _smartsupp || {};
      _smartsupp.key = 'b9f009a8f7aa2b44f7a794d33774b131b9a34a91';
      window.smartsupp||(function(d) {
        var s,c,o=smartsupp=function(){ o._.push(arguments)};
        o._=[];
        s=d.getElementsByTagName('script')[0];
        c=d.createElement('script');
        c.type='text/javascript';
        c.charset='utf-8';
        c.async=true;
        c.src='https://www.smartsuppchat.com/loader.js?';
        s.parentNode.insertBefore(c,s);
      })(document);
    `,
                }}
            />
        </>
    );
}