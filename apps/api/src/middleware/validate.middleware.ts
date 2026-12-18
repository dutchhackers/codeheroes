import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';

/**
 * The returned middleware is generic over the route parameters so that a route using it keeps the
 * parameter types Express infers from its path, instead of falling back to `ParamsDictionary`.
 */
export function validate(schema: ZodSchema) {
  return <P>(req: Request<P>, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = result.error.issues.map((e) => ({
        path: e.path.join('.'),
        message: e.message,
      }));
      res.status(400).json({ error: 'Validation failed', details: errors });
      return;
    }
    req.body = result.data;
    next();
  };
}
