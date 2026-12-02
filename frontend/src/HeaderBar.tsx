import type { ReactNode } from 'react'

export default function HeaderBar({ children }: { children?: ReactNode }) {
    return (
        <header className="primary-container small-elevate w-full">
            <nav>
                <h6 className="max">MP4 to MP3 轉檔</h6>

              
                {children}
            </nav>
        </header>
    )
}

