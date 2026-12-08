/**
 * Request and response types of a firebase-functions `onRequest` handler. Webhook handlers use
 * these rather than the `express` types: the objects come from firebase-functions, whose Express
 * version can differ from the one the API app runs on.
 */
export type { Request as HttpsRequest, Response as HttpsResponse } from 'firebase-functions/v2/https';
