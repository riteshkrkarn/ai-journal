/** A bounded, connection-local conversation. Calls are serialized by the socket. */
export class Conversation<T extends { ask(message: string): Promise<string> }> {
  private runner: T | undefined;
  private turns = 0;

  constructor(private readonly create: () => Promise<T>, private readonly maxTurns = 20) {}

  async ask(message: string): Promise<string> {
    if (!this.runner || this.turns >= this.maxTurns) {
      this.runner = await this.create();
      this.turns = 0;
    }
    const response = await this.runner.ask(message);
    this.turns++;
    return response;
  }
}
