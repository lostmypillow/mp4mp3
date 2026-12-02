import type { ReactNode } from "react";

export default function MainLayout({children}: {children: ReactNode}) {
    return(
        <div className="flex flex-col items-start w-screen h-screen">
        {children}
        </div>
    )
}