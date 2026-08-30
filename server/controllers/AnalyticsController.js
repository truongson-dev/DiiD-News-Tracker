const sessionRepository = require('../repositories/SessionRepository');
const db = require('../database/db');

class AnalyticsController {
  async getPreferences(req, res) {
    try {
      const preferencesData = await sessionRepository.getPreferences();
      return res.json(preferencesData);
    } catch (err) {
      return res.status(500).json({ error: 'Lỗi lấy phân tích sở thích: ' + err.message });
    }
  }

  async getBehaviorProfile(req, res) {
    try {
      // === DIMENSION 1: TAB FOCUS (chuyển tab) ===
      const [focusRows] = await db.query(`
        SELECT
          COUNT(DISTINCT session_id)                                           AS total_sessions,
          SUM(CASE WHEN event_type = 'PAGE_INACTIVE' THEN 1 ELSE 0 END)       AS inactive_count,
          SUM(CASE WHEN event_type = 'PAGE_ACTIVE'   THEN 1 ELSE 0 END)       AS active_count
        FROM events
      `);
      const totalSessions = parseInt(focusRows[0].total_sessions || 0);
      const inactiveCount = parseInt(focusRows[0].inactive_count || 0);
      const avgInactive   = totalSessions > 0 ? inactiveCount / totalSessions : 0;

      let focusProfile = 'UNKNOWN';
      let focusScore   = 0;
      if (totalSessions > 0) {
        if      (avgInactive >= 2)    { focusProfile = 'DISTRACTED'; focusScore = Math.max(20, 100 - avgInactive * 18); }
        else if (avgInactive >= 1)    { focusProfile = 'NORMAL';     focusScore = Math.max(55, 100 - avgInactive * 12); }
        else                          { focusProfile = 'FOCUSED';    focusScore = Math.min(98, 90 + (1 - avgInactive) * 8); }
      }

      // === DIMENSION 2: READING DEPTH (độ sâu đọc bài) ===
      const [depthRows] = await db.query(`
        SELECT
          AVG(total_active_time_ms)                          AS avg_read_ms,
          COUNT(CASE WHEN total_active_time_ms > 30000 THEN 1 END)  AS deep_reads,
          COUNT(CASE WHEN total_active_time_ms BETWEEN 5000 AND 30000 THEN 1 END) AS mid_reads,
          COUNT(CASE WHEN total_active_time_ms < 5000  THEN 1 END)  AS skim_reads,
          COUNT(*)                                           AS total
        FROM sessions
        WHERE status = 'COMPLETED'
      `);
      const avgReadMs  = parseFloat(depthRows[0].avg_read_ms || 0);
      const deepReads  = parseInt(depthRows[0].deep_reads    || 0);
      const midReads   = parseInt(depthRows[0].mid_reads     || 0);
      const skimReads  = parseInt(depthRows[0].skim_reads    || 0);
      const totalCompleted = parseInt(depthRows[0].total     || 1);

      let depthProfile = 'UNKNOWN';
      let depthScore   = 0;
      const deepRatio = deepReads / totalCompleted;
      if (totalCompleted > 0) {
        if      (deepRatio >= 0.4)  { depthProfile = 'DEEP_READER';    depthScore = Math.min(98, 70 + deepRatio * 70); }
        else if (deepRatio >= 0.15) { depthProfile = 'BALANCED';       depthScore = Math.min(80, 50 + deepRatio * 80); }
        else                        { depthProfile = 'SKIMMER';        depthScore = Math.max(20, deepRatio * 120); }
      }

      // === DIMENSION 3: LOYALTY (trung thành trang báo) ===
      const [loyalRows] = await db.query(`
        SELECT domain, COUNT(*) AS cnt
        FROM sessions
        GROUP BY domain
        ORDER BY cnt DESC
        LIMIT 10
      `);
      const totalReadings  = loyalRows.reduce((s, r) => s + parseInt(r.cnt), 0);
      const topDomain      = loyalRows[0] || null;
      const topDomainShare = topDomain ? parseInt(topDomain.cnt) / Math.max(totalReadings, 1) : 0;
      const domainCount    = loyalRows.length;

      let loyalProfile = 'UNKNOWN';
      let loyalScore   = 0;
      if (totalReadings > 0) {
        if      (topDomainShare >= 0.7)  { loyalProfile = 'LOYAL';     loyalScore = Math.min(95, topDomainShare * 100); }
        else if (topDomainShare >= 0.4)  { loyalProfile = 'MODERATE';  loyalScore = Math.min(75, topDomainShare * 120); }
        else                             { loyalProfile = 'EXPLORER';  loyalScore = Math.min(60, (1 - topDomainShare) * 70); }
      }

      // === DIMENSION 4: TOPIC DIVERSITY (đa dạng chủ đề) ===
      const [topicRows] = await db.query(`
        SELECT ai_category, COUNT(*) AS cnt
        FROM sessions
        WHERE ai_category IS NOT NULL AND ai_category != ''
        GROUP BY ai_category
        ORDER BY cnt DESC
        LIMIT 20
      `);
      const uniqueTopics   = topicRows.length;
      const totalTopicRead = topicRows.reduce((s, r) => s + parseInt(r.cnt), 0);
      const topTopicShare  = topicRows[0] ? parseInt(topicRows[0].cnt) / Math.max(totalTopicRead, 1) : 0;
      // Shannon entropy-like diversity score (higher = more diverse)
      let topicDiversity = 0;
      topicRows.forEach(r => {
        const p = parseInt(r.cnt) / Math.max(totalTopicRead, 1);
        if (p > 0) topicDiversity -= p * Math.log2(p);
      });
      const maxEntropy = Math.log2(Math.max(uniqueTopics, 1));
      const diversityRatio = maxEntropy > 0 ? topicDiversity / maxEntropy : 0;

      let topicProfile = 'UNKNOWN';
      let topicScore   = 0;
      if (uniqueTopics > 0) {
        if      (diversityRatio >= 0.75)  { topicProfile = 'DIVERSE';     topicScore = Math.round(diversityRatio * 100); }
        else if (diversityRatio >= 0.4)   { topicProfile = 'MIXED';       topicScore = Math.round(diversityRatio * 100); }
        else                              { topicProfile = 'SPECIALIST';  topicScore = Math.round(topTopicShare * 100); }
      }

      // === DIMENSION 5: SESSION EFFICIENCY (hiệu quả phiên đọc) ===
      const [effRows] = await db.query(`
        SELECT
          COUNT(*)                                                       AS total,
          COUNT(CASE WHEN status = 'COMPLETED' THEN 1 END)              AS completed,
          AVG(CASE WHEN status = 'COMPLETED' THEN total_active_time_ms END) AS avg_active,
          AVG(CASE WHEN status = 'COMPLETED' THEN total_inactive_time_ms END) AS avg_inactive_time
        FROM sessions
      `);
      const totalAll       = parseInt(effRows[0].total      || 0);
      const completedAll   = parseInt(effRows[0].completed  || 0);
      const avgActiveSec   = parseFloat(effRows[0].avg_active || 0) / 1000;
      const avgInactiveMs  = parseFloat(effRows[0].avg_inactive_time || 0);
      const completionRate = totalAll > 0 ? completedAll / totalAll : 0;
      // efficiency = active_time / (active + inactive) ratio
      const avgTotalMs    = parseFloat(effRows[0].avg_active || 0) + avgInactiveMs;
      const efficiencyRatio = avgTotalMs > 0 ? parseFloat(effRows[0].avg_active || 0) / avgTotalMs : 0.5;

      let effProfile = 'UNKNOWN';
      let effScore   = 0;
      if (totalAll > 0) {
        const combined = (completionRate * 0.5) + (efficiencyRatio * 0.5);
        if      (combined >= 0.7)  { effProfile = 'EFFICIENT';   effScore = Math.round(combined * 100); }
        else if (combined >= 0.4)  { effProfile = 'AVERAGE';     effScore = Math.round(combined * 100); }
        else                       { effProfile = 'INEFFICIENT'; effScore = Math.round(combined * 100); }
      }

      // === OVERALL SCORE ===
      const overallScore = totalSessions === 0 ? 0 : Math.round(
        (focusScore * 0.25) + (depthScore * 0.30) + (loyalScore * 0.15) +
        (topicScore * 0.15) + (effScore   * 0.15)
      );

      return res.json({
        overall_score: overallScore,
        total_sessions: totalSessions,
        dimensions: {
          focus: {
            profile: focusProfile,
            score: Math.round(focusScore),
            avg_inactive_per_session: parseFloat(avgInactive.toFixed(2)),
            total_tab_switches: inactiveCount
          },
          depth: {
            profile: depthProfile,
            score: Math.round(depthScore),
            avg_read_seconds: parseFloat((avgReadMs / 1000).toFixed(1)),
            deep_reads: deepReads,
            mid_reads: midReads,
            skim_reads: skimReads,
            total_completed: totalCompleted,
            deep_ratio: parseFloat(deepRatio.toFixed(2))
          },
          loyalty: {
            profile: loyalProfile,
            score: Math.round(loyalScore),
            top_domain: topDomain ? topDomain.domain : null,
            top_domain_share: parseFloat((topDomainShare * 100).toFixed(1)),
            domain_count: domainCount
          },
          topic: {
            profile: topicProfile,
            score: Math.round(topicScore),
            unique_topics: uniqueTopics,
            top_topic: topicRows[0] ? topicRows[0].ai_category : null,
            top_topic_share: parseFloat((topTopicShare * 100).toFixed(1)),
            diversity_ratio: parseFloat(diversityRatio.toFixed(2))
          },
          efficiency: {
            profile: effProfile,
            score: Math.round(effScore),
            completion_rate: parseFloat((completionRate * 100).toFixed(1)),
            avg_active_seconds: parseFloat(avgActiveSec.toFixed(1)),
            efficiency_ratio: parseFloat((efficiencyRatio * 100).toFixed(1))
          }
        }
      });
    } catch (err) {
      return res.status(500).json({ error: 'Lỗi lấy phân tích hành vi: ' + err.message });
    }
  }
}

module.exports = new AnalyticsController();
