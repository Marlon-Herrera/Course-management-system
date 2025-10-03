import { Injectable } from '@nestjs/common';

@Injectable()
export class DiversityCacheService {
  private cache = new Map<string, { value: number; meta: any; expiresAt: number }>();
  private ttlMs = 30 * 1000; // 30s

  get(key: string) {
    const e = this.cache.get(key);
    if (!e) return null;
    if (Date.now() > e.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    return e;
  }

  set(key: string, value: number, meta?: any) {
    this.cache.set(key, { value, meta, expiresAt: Date.now() + this.ttlMs });
  }

  del(key: string) { this.cache.delete(key); }
  clear() { this.cache.clear(); }
}
