import { type ChangeEvent, useCallback, useEffect, useState } from 'react'
import FooterCredits from './FooterCredits.tsx'
import HeaderBar from './HeaderBar.tsx'
import UploadButton from './components/UploadButton.tsx'
import MainLayout from './layouts/MainLayout.tsx'
import UploadLayout from './layouts/UploadLayout.tsx'
import { DownloadList } from './components/DownloadList.tsx'

function App() {
    const [downloadList, setDownloadList] = useState<File[]>([])

    const handleFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
        if (event.target.files) {
            const file = event.target.files[0]
            const MAX_SIZE_BYTES = 10 * 1024 * 1024 // 10MB

            if (
                import.meta.env.VITE_IS_AWS === 'true' &&
                file.size > MAX_SIZE_BYTES
            ) {
                alert(
                    'File size exceeds the 10MB limit.\n\n' +
                        'Hire me to unlock unlimited file size.\n' +
                        'Visit lostmypillow.com for my resume and contact details.'
                )
                event.target.value = '' // Reset input so user can re-select if needed
                return
            }
            setDownloadList((prevItems) => [...prevItems, file])
            event.target.value = ''
        }
    }

    return (
        <>
            <MainLayout>
                <HeaderBar>
                    {' '}
                    
                </HeaderBar>
<UploadButton handleFileSelect={handleFileSelect} />
                <UploadLayout>
                    <DownloadList downloadList={downloadList} />

                    <FooterCredits />
                </UploadLayout>
            </MainLayout>
        </>
    )
}

export default App
