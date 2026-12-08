import { useEffect } from 'react'

export const usePageTitle = (title: string) => {
    useEffect(() => {
        const previousTitle = document.title
        document.title = `${title} | MSSP`

        return () => {
            document.title = previousTitle
        }
    }, [title])
}
