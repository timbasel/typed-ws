export interface Events {
  register: (name: string) => void;
  ping: (id: number) => void;
}

export async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
