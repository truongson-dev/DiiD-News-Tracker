const eventRepository = require('../repositories/EventRepository');
const sessionRepository = require('../repositories/SessionRepository');
const aiService = require('./AIService');
const sseService = require('./SSEService');

class EventService {
  async processEvents(eventsList) {
    let processedCount = 0;
    let duplicateCount = 0;

    for (const evt of eventsList) {
      if (!evt.event_id || !evt.session_id || !evt.event_type || !evt.url) {
        continue;
      }

      const domainName = evt.domain || new URL(evt.url).hostname;
      evt.domain = domainName;

      try {
        await eventRepository.insert(evt);
        processedCount++;

        // Sync to Session
        const existingSession = await sessionRepository.findById(evt.session_id);

        if (!existingSession) {
          const summary = aiService.summarize(evt.title, evt.content);
          const category = aiService.classify(evt.url, evt.title, evt.content);

          await sessionRepository.create({
            session_id: evt.session_id,
            url: evt.url,
            domain: domainName,
            title: evt.title || 'Bài báo không tiêu đề',
            content: evt.content || '',
            ai_summary: summary,
            ai_category: category,
            start_time: evt.timestamp || Date.now(),
            end_time: evt.timestamp || Date.now(),
            status: evt.event_type === 'PAGE_LEAVE' ? 'COMPLETED' : 'ACTIVE',
            total_active_time_ms: evt.active_duration_ms || 0
          });
        } else {
          await sessionRepository.update(
            evt.session_id,
            evt.active_duration_ms || 0,
            evt.timestamp || Date.now(),
            evt.event_type
          );
        }

        // Broadcast realtime update
        sseService.broadcast('NEW_EVENT', { event: evt, sessionId: evt.session_id });
      } catch (err) {
        if (err.message && err.message.includes('UNIQUE constraint failed')) {
          duplicateCount++;
        } else {
          console.error('[EventService] Lỗi xử lý event:', err.message);
        }
      }
    }

    return {
      received: eventsList.length,
      processed: processedCount,
      duplicates_ignored: duplicateCount
    };
  }
}

module.exports = new EventService();
