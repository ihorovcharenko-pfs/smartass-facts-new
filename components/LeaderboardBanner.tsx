'use client'

import { useEffect, useState } from 'react'
import { submitDailyScore, fetchDailyRank, type DailyRankResponse } from '../services/clientService'
import { getSessionToken } from '../utils/localStorage'
import '../styles/LeaderboardBanner.scss'

interface LeaderboardBannerProps {
  score: number
  total: number
  poolDate: string
}

const MIN_PLAYERS = 10

function LeaderboardBanner({ score, total, poolDate }: LeaderboardBannerProps) {
  const [rank, setRank] = useState<DailyRankResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const run = async () => {
      const token = getSessionToken()
      // Try submitting (upserts — safe to call even if already submitted)
      let result = await submitDailyScore(token, score, poolDate)
      // If submit fails (e.g. already played), fall back to rank fetch
      if (!result) {
        result = await fetchDailyRank(token, poolDate)
      }
      setRank(result)
      setLoading(false)
    }
    run()
  }, [score, poolDate])

  if (loading) {
    return (
      <div className="lb-banner lb-banner--loading">
        <div className="lb-banner__skeleton" />
      </div>
    )
  }

  if (!rank) return null

  // A ranking means nothing with only a handful of players
  const showRank = rank.totalPlayers >= MIN_PLAYERS
  // rankPercentile counts players at or below this score, including this one, so add one place back
  const pct = Math.min(100, Math.round(100 - rank.rankPercentile + 100 / rank.totalPlayers))
  const emoji = pct <= 10 ? '🏆' : pct <= 25 ? '🎯' : pct <= 50 ? '👏' : '💪'

  return (
    <div className="lb-banner">
      <div className="lb-banner__score">
        You scored <strong>{score}/{total}</strong>
      </div>
      {showRank && (
        <div className="lb-banner__rank">
          {emoji} You're in the top <strong>{pct}%</strong> of players today
          <span className="lb-banner__total"> (out of {rank.totalPlayers.toLocaleString()})</span>
        </div>
      )}
    </div>
  )
}

export default LeaderboardBanner
