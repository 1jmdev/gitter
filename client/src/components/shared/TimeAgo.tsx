import { formatDistanceToNow } from "date-fns"

interface TimeAgoProps {
    date: string
    className?: string
}

export function TimeAgo({ date, className }: TimeAgoProps) {
    const formatted = formatDistanceToNow(new Date(date), { addSuffix: true })
    return (
        <time
            dateTime={date}
            title={new Date(date).toLocaleString()}
            className={className}
        >
            {formatted}
        </time>
    )
}
