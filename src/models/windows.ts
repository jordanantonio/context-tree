export const windows = [
  { name: "Claude 200K", capacity: 200000, rate: 3 },
  { name: "Claude 1M", capacity: 1000000, rate: 3 },
  { name: "GPT 128K", capacity: 128000, rate: 2.5 },
  { name: "GPT 256K", capacity: 256000, rate: 2.5 },
  { name: "Gemini 1M", capacity: 1000000, rate: 1.25 },
  { name: "Gemini 2M", capacity: 2000000, rate: 1.25 },
];
export function usage(tokens: number, target: (typeof windows)[number]) {
  return {
    fill: (tokens / target.capacity) * 100,
    remaining: target.capacity - tokens,
    cost: (tokens * target.rate) / 1e6,
  };
}
