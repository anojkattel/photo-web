import { Injectable, OnModuleInit } from '@nestjs/common';
import { randomBytes } from 'crypto';
import { promises as fs } from 'fs';
import { join } from 'path';

export interface AdminSession {
  id: string;
  adminId: string;
  createdAt: string;
  expiresAt: string;
}

@Injectable()
export class SessionService implements OnModuleInit {
  private readonly dataDirectory = join(process.cwd(), 'data');

  private readonly sessionFile = join(this.dataDirectory, 'sessions.json');

  private queue: Promise<void> = Promise.resolve();

  async onModuleInit() {
    await fs.mkdir(this.dataDirectory, {
      recursive: true,
    });

    try {
      await fs.access(this.sessionFile);
    } catch {
      await fs.writeFile(this.sessionFile, '[]', 'utf8');
    }
  }

  private async readSessions(): Promise<AdminSession[]> {
    try {
      const data = await fs.readFile(this.sessionFile, 'utf8');

      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  private async updateSessions<T>(
    callback: (sessions: AdminSession[]) => {
      sessions: AdminSession[];
      result: T;
    },
  ): Promise<T> {
    let result: T;

    const operation = this.queue.then(async () => {
      const sessions = await this.readSessions();

      const updated = callback(sessions);

      const tempFile = `${this.sessionFile}.tmp`;

      await fs.writeFile(
        tempFile,
        JSON.stringify(updated.sessions, null, 2),
        'utf8',
      );

      await fs.rename(tempFile, this.sessionFile);

      result = updated.result;
    });

    this.queue = operation.catch(() => undefined);

    await operation;

    return result!;
  }

  async createSession(adminId: string, rememberMe: boolean): Promise<string> {
    const sessionId = randomBytes(32).toString('hex');
    const now = Date.now();

    const session: AdminSession = {
      id: sessionId,
      adminId,
      createdAt: new Date(now).toString(),
      expiresAt: new Date(
        now + (rememberMe ? 7 * 24 * 60 * 60 * 1000 : 60 * 1000),
      ).toString(),
    };

    await this.updateSessions((sessions) => {
      const activeSessions = sessions.filter(
        (item) => new Date(item.expiresAt).getTime() > now,
      );

      return {
        sessions: [...activeSessions, session],
        result: undefined,
      };
    });

    return sessionId;
  }

  async validateSession(sessionId: string) {
    const sessions = await this.readSessions();

    const session = sessions.find((item) => item.id === sessionId);

    if (!session) {
      return null;
    }

    if (new Date(session.expiresAt).getTime() <= Date.now()) {
      await this.deleteSession(sessionId);
      return null;
    }

    return session;
  }

  async deleteSession(sessionId: string) {
    await this.updateSessions((sessions) => ({
      sessions: sessions.filter((item) => item.id !== sessionId),
      result: undefined,
    }));
  }
}
