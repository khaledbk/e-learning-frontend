let correlationId: string | null = null;

function generateCorrelationId(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).slice(2, 10);

  return `web-${timestamp}-${random}`;
}

export function getCorrelationId(): string {
  if (!correlationId) {
    correlationId = generateCorrelationId();
  }

  return correlationId;
}
