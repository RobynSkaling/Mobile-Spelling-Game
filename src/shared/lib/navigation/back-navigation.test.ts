import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { canExitApp, getBackAction, ROUTES_WITH_BACK_RULES } from './back-navigation';

describe('getBackAction', () => {
  it('has nowhere to go back to from Home or first-time setup', () => {
    assert.deepEqual(getBackAction('/home'), { kind: 'exit' });
    assert.deepEqual(getBackAction('/parent-setup'), { kind: 'exit' });
  });

  it('sends games, lists, instructions, the final test and Parent View back Home', () => {
    for (const route of ['/play', '/bee-line', '/final-test', '/lists', '/instructions', '/parent', '/parent-gate', '/whos-playing']) {
      assert.deepEqual(getBackAction(route), { kind: 'route', href: '/home' }, route);
    }
  });

  it('steps back one level inside nested areas', () => {
    assert.deepEqual(getBackAction('/list-editor'), { kind: 'route', href: '/lists' });
    assert.deepEqual(getBackAction('/children'), { kind: 'route', href: '/parent' });
    assert.deepEqual(getBackAction('/child-edit'), { kind: 'route', href: '/children' });
  });

  it('ignores a trailing slash or query string', () => {
    assert.deepEqual(getBackAction('/list-editor/'), { kind: 'route', href: '/lists' });
    assert.deepEqual(getBackAction('/child-edit?id=abc'), { kind: 'route', href: '/children' });
  });

  it('falls back to Home for an unknown route', () => {
    assert.deepEqual(getBackAction('/nowhere'), { kind: 'route', href: '/home' });
  });

  it('covers every route file in app/ except the launch redirects', () => {
    const appDir = join(__dirname, '..', '..', '..', '..', 'app');
    const routes = readdirSync(appDir)
      .filter((file) => file.endsWith('.tsx') && !file.startsWith('_'))
      .map((file) => `/${file.replace(/\.tsx$/, '')}`)
      .filter((route) => route !== '/index' && route !== '/profile');
    for (const route of routes) {
      assert.ok(ROUTES_WITH_BACK_RULES.includes(route), `${route} has no back rule`);
    }
  });
});

describe('canExitApp', () => {
  it('is Android only', () => {
    assert.equal(canExitApp('android'), true);
    assert.equal(canExitApp('ios'), false);
    assert.equal(canExitApp('web'), false);
  });
});
