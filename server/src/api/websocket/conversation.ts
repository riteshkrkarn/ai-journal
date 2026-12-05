/** A bounded, connection-local conversation. Calls are serialized by the socket. */
export class Conversation<T extends { ask(message: string): Promise<string> }> {
  private runner: T | undefined;
  private turns = 0;
  private contextKey: string | undefined;

  constructor(private readonly create: () => Promise<T>, private readonly maxTurns = 20, private readonly key?: () => string) {}

  async ask(message: string): Promise<string> {
    const key = this.key?.();
    if (!this.runner || this.turns >= this.maxTurns || key !== this.contextKey) {
      this.runner = await this.create();
      this.turns = 0;
      this.contextKey = key;
    }
    const response = await this.runner.ask(message);
    this.turns++;
    return response;
  }
}
