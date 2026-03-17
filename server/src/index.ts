import { Hono } from "hono"

const app = new Hono()

app.get("/api", (c) => {
    return c.json({
        message: "Hello from backend",
    })
})

export default app
