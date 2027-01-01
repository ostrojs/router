import { describe, test, expect, beforeEach, afterEach, jest } from "@jest/globals";
import Router from '../src/router';

const run = (router: any, url: string, method = 'GET') => {
    const runner = router.handle();
    const res: any = { send: jest.fn() };
    const req = { url, method, headers: { host: 'localhost' } };
    return new Promise<any>((resolve, reject) => {
        runner(req, res, (err?: any) => (err ? reject(err) : resolve(res)));
    }).then(() => res, () => res);
};

describe('Router fallback()', () => {
    let router: any;

    beforeEach(() => {
        Router.clear();
        router = new Router({});
    });

    afterEach(() => {
        Router.clear();
    });

    test('handles requests that no other route matched', async () => {
        const fallback = jest.fn(({ response }: any) => { response.body = 'custom 404'; });
        router.get('/known', () => {});
        router.fallback(fallback);

        const res = await run(router, '/nothing/here');

        expect(fallback).toHaveBeenCalledTimes(1);
        expect(res.body).toBe('custom 404');
    });

    test('does not override explicitly registered routes', async () => {
        const known = jest.fn(({ response }: any) => { response.body = 'known'; });
        const fallback = jest.fn();
        // Registered before and after the fallback: both must still win over it.
        router.get('/before', known);
        router.fallback(fallback);
        router.post('/after', known);

        expect((await run(router, '/before')).body).toBe('known');
        expect((await run(router, '/after', 'POST')).body).toBe('known');
        expect(fallback).not.toHaveBeenCalled();
    });

    test('matches any HTTP verb', async () => {
        const fallback = jest.fn(({ response }: any) => { response.body = 'fallback'; });
        router.fallback(fallback);

        for (const method of ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']) {
            expect((await run(router, '/missing', method)).body).toBe('fallback');
        }
    });

    test('accepts a controller string', async () => {
        router.namespace(__dirname).fallback('fixtures/mockController::index');
        const res = await run(router, '/nowhere');
        expect(res.send).not.toHaveBeenCalled();
    });

    test('uses the last registered fallback', async () => {
        const first = jest.fn();
        const second = jest.fn(({ response }: any) => { response.body = 'second'; });
        router.fallback(first);
        router.fallback(second);

        const res = await run(router, '/missing');

        expect(first).not.toHaveBeenCalled();
        expect(res.body).toBe('second');
    });

    test('without a fallback, unmatched requests still produce the default 404 response', async () => {
        router.get('/known', () => {});
        const res = await run(router, '/missing');
        expect(res.send).toHaveBeenCalled();
    });
});
