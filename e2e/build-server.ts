import {createReadStream, existsSync, statSync} from 'node:fs';
import {createServer} from 'node:http';
import {extname, join, normalize} from 'node:path';

/** Serves the build like GitHub Pages does. */
const BASE_PATH = '/angular-sudoku/';
const DIRECTORY = 'dist/browser';
const CONTENT_TYPES: Partial<Record<string, string>> = {
    '.css': 'text/css',
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.webmanifest': 'application/manifest+json',
};

createServer((request, response) => {
    const {pathname} = new URL(request.url ?? '', 'http://localhost');
    const file = join(DIRECTORY, normalize(pathname.replace(BASE_PATH, '/')), pathname.endsWith('/') ? 'index.html' : '');
    if (!pathname.startsWith(BASE_PATH) || !existsSync(file) || !statSync(file).isFile()) {
        response.writeHead(404).end();

        return;
    }

    response.setHeader('content-type', CONTENT_TYPES[extname(file)] ?? 'application/octet-stream');
    createReadStream(file).pipe(response);
}).listen(4201);
