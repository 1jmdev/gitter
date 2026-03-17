import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export function RepoCardSkeleton() {
    return (
        <Card className="gap-3 py-3">
            <CardHeader className="pb-0">
                <div className="flex items-center justify-between">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-5 w-16 rounded-full" />
                </div>
                <Skeleton className="h-3 w-full mt-1" />
                <Skeleton className="h-3 w-3/4" />
            </CardHeader>
            <CardContent>
                <div className="flex gap-4">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-3 w-12" />
                    <Skeleton className="h-3 w-12" />
                </div>
            </CardContent>
        </Card>
    )
}

export function PageSpinner() {
    return (
        <div className="flex items-center justify-center py-24">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-foreground" />
        </div>
    )
}
