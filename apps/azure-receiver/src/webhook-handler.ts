import type { Request, Response } from 'firebase-functions/v2/https';
import { processWebhook } from '@codeheroes/integrations';

export async function processAzureWebhook(req: Request, res: Response): Promise<void> {
  return processWebhook({
    req,
    res,
    provider: 'azure',
    secret: process.env.WEBHOOK_SECRET,
  });
}
