import type { Request, Response } from 'firebase-functions/v2/https';
import { processWebhook } from '@codeheroes/integrations';

export async function processBitbucketWebhook(req: Request, res: Response): Promise<void> {
  return processWebhook({
    req,
    res,
    provider: 'bitbucket',
    secret: process.env.WEBHOOK_SECRET,
  });
}
