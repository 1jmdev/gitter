import { useState } from "react"

import { Button } from "@/components/ui/button"

export function App() {
    const [message, setMessage] = useState("Ready")

    const callApi = async () => {
        try {
            const response = await fetch("/api")
            const data = (await response.json()) as { message: string }
            setMessage(data.message)
        } catch {
            setMessage("Request failed")
        }
    }

    return (
        <main className="flex min-h-svh items-center justify-center bg-background p-6 text-foreground">
            <div className="flex flex-col items-center gap-4">
                <Button onClick={() => void callApi()}>Call backend</Button>
                <p>{message}</p>
            </div>
        </main>
    )
}

export default App
