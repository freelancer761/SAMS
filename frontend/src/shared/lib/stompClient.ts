/*
 * SAMS · Nhóm 8 · Mẫu kết nối STOMP cho các kênh thông báo
 * Kiến trúc và công nghệ — Nguyễn Anh Trường
 */
/**
 * WebSocket STOMP Client (Coding Convention Mục 9.3 & TK-F01/F03)
 * Lắng nghe kênh đẩy sự kiện thời gian thực (/topic/fids/{airportId}, /topic/airport/{airportId}/stands)
 */

type StompCallback = (payload: unknown) => void;

class SAMSWebSocketBroker {
  private subscribers: Map<string, Set<StompCallback>> = new Map();
  private isConnected = false;

  constructor() {
    this.connect();
  }

  private connect() {
    this.isConnected = true;
    // Keep alive connection
  }

  subscribe(topic: string, callback: StompCallback): () => void {
    if (!this.subscribers.has(topic)) {
      this.subscribers.set(topic, new Set());
    }
    this.subscribers.get(topic)!.add(callback);

    // Return unsubscribe function
    return () => {
      this.subscribers.get(topic)?.delete(callback);
    };
  }

  publish(topic: string, message: unknown) {
    if (this.subscribers.has(topic)) {
      this.subscribers.get(topic)!.forEach((cb) => cb(message));
    }
  }
}

export const wsBroker = new SAMSWebSocketBroker();
