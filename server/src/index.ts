import { createServer } from 'node:http';
import { createApp } from './app/createApp.js';

const port = Number(process.env.PORT ?? 4000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535.');
}

const yoga = createApp();
const server = createServer((request, response) => {
    void yoga(request, response);
});
server.listen(port, () => {
    console.info(
        `GraphQL server listening at http://localhost:${port}/graphql`,
    );
});
