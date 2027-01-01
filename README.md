<div align="center">
  <h1>OstroJS Framework</h1>
  
</div>
<br />

<div align="center">
  <h3>OstroJS Router</h3>
  <p>Router Module for OstroJS</p>
</div>

<br />

<div align="center">

![][javascript-image] [![license-image]][license-url] [![nodejs-image]][npm-url]

</div>

<div align="center">
  <h3>
    <a href="https://ostrojs.com">
      Website
    </a>
   
  </h3>
</div>

## Register routes in TypeScript

The following examples use one OstroJS 2.x router. The handlers echo request data
so you can check the routes without setting up a database.

### HTTP methods and parameters

A colon introduces a parameter. The pattern in `:id([0-9]+)` accepts one or more
digits, so `GET /books/42` matches and `GET /books/new` does not. The matched
value is available as a string on `request.params`.

```ts
import Router from '@ostro/router';
import type { HttpContext, RouteRegistrar } from '@ostro/contracts/router';

const router = new Router();
const book = '/books/:id([0-9]+)';

router.get(book, ({ request, response }: HttpContext) => {
    response.json({ id: request.params?.id });
}).name('books.show');

router.post('/books', ({ request, response }: HttpContext) => {
    response.json({ title: request.input('title') }, 201);
});

router.put(book, ({ request, response }: HttpContext) => {
    response.json({ id: request.params?.id, title: request.input('title') });
});

router.delete(book, ({ request, response }: HttpContext) => {
    response.json({ removed: request.params?.id });
});
```

### Group routes under a prefix

Register a middleware alias before using it in a group. Here the group adds
`/api` to the path, `api.` to the route name and a cache header to responses
from the group. The four routes above keep their original paths and middleware.

```ts
router.namedMiddleware('no-store', ({ response }: HttpContext, next: () => void) => {
    response.header('Cache-Control', 'no-store');
    return next();
});

router.group({
    prefix: '/api',
    middleware: ['no-store'],
    namespace: 'controllers',
    name: 'api.',
}, (group: RouteRegistrar) => {
    group.get('/books/:id/chapters/:slug', 'chapters::show').name('chapters.show');
});
```

The `namespace` is the directory for controller modules. With the working
directory set to the compiled application root, `chapters::show` calls `show`
on the default export of `controllers/chapters.js`. Save this class in
`controllers/chapters.ts`.

```ts
import type { HttpContext } from '@ostro/contracts/router';

export default class Chapters {
    show({ request, response }: HttpContext) {
        response.json({ id: request.params?.id, slug: request.params?.slug });
    }
}
```

### Generate paths by name

After registering the routes, call `handle()` to build the route table and get
the request handler. Pass parameter values to `route()` in path order.
The router encodes them, so pass the original text.

```ts
const handle = router.handle();

router.route('books.show', 42); // '/books/42'
router.route('api.chapters.show', 42, 'first steps'); // '/api/books/42/chapters/first%20steps'
```

[javascript-image]: https://img.shields.io/badge/JS-javascript-green
[javascript-url]:  "javascript"

[nodejs-image]: https://img.shields.io/badge/node-%3E%3D%2012.0.0-green
[npm-url]: https://npmjs.org/package/@ostro/router "npm"

[license-image]: https://img.shields.io/github/license/ostrojs/router
[license-url]: LICENSE.md "license"