import { Component } from 'react'

export default class FooterCredits extends Component {
    render() {
        return (
            <footer className="text-center text-xs">
                MP4MP3 v{import.meta.env.VITE_APP_VERSION}{' '}
                <a
                    className="link"
                    href="https://github.com/lostmypillow/mp4mp3"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub Repository"
                >
                    GitHub
                </a>
                <br />
                Made by LostMyPillow (Johnny)
            </footer>
        )
    }
}
