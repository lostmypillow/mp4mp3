import type { ReactNode } from "react";

export default function UploadLayout({children}: {children: ReactNode}) {
    return(
        <div className="p-4 w-full h-full flex flex-col items-center justify-between">
        {children}
        </div>
    )
}