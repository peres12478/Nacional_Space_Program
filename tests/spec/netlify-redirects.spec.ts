import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {redirects}=require('../../scripts/netlify-redirects.cjs');
test('API proxy takes precedence over Angular history fallback',()=>{
 assert.equal(redirects('https://backend.example.test/'),'/api/* https://backend.example.test/api/:splat 200!\n/* /index.html 200\n');
});
test('Netlify build rejects missing or incorrect backend origins',()=>{
 for(const url of [undefined,'http://localhost:4200','https://backend.example.test/api','https://user:secret@backend.example.test','https://backend.example.test/?x=1','https://127.0.0.1'])assert.throws(()=>redirects(url));
});
