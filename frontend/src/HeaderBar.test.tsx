import { describe, it, expect } from 'vitest'
import { renderToString } from 'react-dom/server'
import HeaderBar from './HeaderBar.js'

describe('HeaderBar Component', () => {
    it('should render the app title correctly', () => {
        const html = renderToString(<HeaderBar />)
        expect(html).toContain('MP4 to MP3 轉檔')
    })
})
