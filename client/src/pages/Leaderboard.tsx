import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Trophy, Medal, Award, Crown, Star, TrendingUp, Users } from "lucide-react";

const tierColors: Record<string, { bg: string; text: string; border: string }> = {
  bronze: { bg: "bg-amber-100", text: "text-amber-800", border: "border-amber-300" },
  silver: { bg: "bg-slate-100", text: "text-slate-700", border: "border-slate-300" },
  gold: { bg: "bg-yellow-100", text: "text-yellow-800", border: "border-yellow-400" },
  platinum: { bg: "bg-purple-100", text: "text-purple-800", border: "border-purple-400" },
};

const rankIcons = [
  { icon: Crown, color: "text-yellow-500" },
  { icon: Medal, color: "text-slate-400" },
  { icon: Award, color: "text-amber-600" },
];

export default function Leaderboard() {
  const { data: leaderboard, isLoading } = trpc.referrals.getLeaderboard.useQuery({ limit: 20 });

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-primary/10 via-background to-primary/5 py-16">
        <div className="container">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Trophy className="h-4 w-4" />
              Top Referrers
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Referral <span className="text-primary">Leaderboard</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8">
              Our top ambassadors who are spreading the word about Pine Script algorithms.
              Join the program and earn rewards for every referral!
            </p>
            <Link href="/referrals">
              <span className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors cursor-pointer">
                <Users className="h-5 w-5" />
                Join Referral Program
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* Leaderboard Section */}
      <div className="container py-12">
        <div className="max-w-4xl mx-auto">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-yellow-100 rounded-lg">
                    <Trophy className="h-6 w-6 text-yellow-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Top Referrer</p>
                    <p className="text-xl font-bold">
                      {leaderboard?.[0]?.userName || "—"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-primary/10 rounded-lg">
                    <TrendingUp className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Referrals</p>
                    <p className="text-xl font-bold">
                      {leaderboard?.reduce((sum, r) => sum + r.totalReferrals, 0) || 0}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-green-100 rounded-lg">
                    <Star className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Active Referrers</p>
                    <p className="text-xl font-bold">
                      {leaderboard?.length || 0}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Leaderboard Table */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-primary" />
                Top Referrers
              </CardTitle>
              <CardDescription>
                Users ranked by total successful referrals
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="flex items-center gap-4">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <Skeleton className="h-6 flex-1" />
                    </div>
                  ))}
                </div>
              ) : !leaderboard || leaderboard.length === 0 ? (
                <div className="text-center py-12">
                  <Trophy className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Referrers Yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Be the first to join our referral program and claim the top spot!
                  </p>
                  <Link href="/referrals">
                    <span className="text-primary hover:underline cursor-pointer">
                      Start Referring →
                    </span>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {leaderboard.map((entry, index) => {
                    const tierStyle = tierColors[entry.tier] || tierColors.bronze;
                    const RankIcon = rankIcons[index]?.icon || null;
                    const rankColor = rankIcons[index]?.color || "text-muted-foreground";

                    return (
                      <div
                        key={entry.rank}
                        className={`flex items-center gap-4 p-4 rounded-lg border ${
                          index < 3 ? "bg-muted/50" : ""
                        } ${index === 0 ? "border-yellow-300 bg-yellow-50/50" : ""}`}
                      >
                        {/* Rank */}
                        <div className="w-12 flex justify-center">
                          {RankIcon ? (
                            <RankIcon className={`h-8 w-8 ${rankColor}`} />
                          ) : (
                            <span className="text-2xl font-bold text-muted-foreground">
                              {entry.rank}
                            </span>
                          )}
                        </div>

                        {/* User Info */}
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">{entry.userName}</span>
                            <Badge
                              variant="outline"
                              className={`${tierStyle.bg} ${tierStyle.text} ${tierStyle.border} capitalize`}
                            >
                              {entry.tier}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            ${entry.totalEarnings.toFixed(2)} earned
                          </p>
                        </div>

                        {/* Referral Count */}
                        <div className="text-right">
                          <p className="text-2xl font-bold text-primary">
                            {entry.totalReferrals}
                          </p>
                          <p className="text-xs text-muted-foreground">referrals</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Tier Benefits */}
          <div className="mt-12">
            <h2 className="text-2xl font-bold mb-6 text-center">Tier Benefits</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {Object.entries(tierColors).map(([tier, style]) => {
                const benefits: Record<string, { referrals: string; reward: string; discount: string }> = {
                  bronze: { referrals: "0-2", reward: "10%", discount: "15%" },
                  silver: { referrals: "3-5", reward: "15%", discount: "18%" },
                  gold: { referrals: "6-9", reward: "20%", discount: "20%" },
                  platinum: { referrals: "10+", reward: "25%", discount: "25%" },
                };
                const benefit = benefits[tier];

                return (
                  <Card key={tier} className={`${style.border} border-2`}>
                    <CardHeader className="pb-2">
                      <CardTitle className={`capitalize ${style.text}`}>{tier}</CardTitle>
                      <CardDescription>{benefit.referrals} referrals</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ul className="text-sm space-y-2">
                        <li className="flex justify-between">
                          <span className="text-muted-foreground">Your Reward:</span>
                          <span className="font-medium">{benefit.reward}</span>
                        </li>
                        <li className="flex justify-between">
                          <span className="text-muted-foreground">Friend Gets:</span>
                          <span className="font-medium">{benefit.discount}</span>
                        </li>
                      </ul>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
