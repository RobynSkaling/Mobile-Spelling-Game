import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  addChild,
  canAddChild,
  ChildInput,
  createEmptyFamily,
  createParentPin,
  duplicateNameError,
  FamilyState,
  getActiveChild,
  getAge,
  getChildFormStatus,
  getGateDestination,
  getLaunchRoute,
  hasParentPin,
  isValidPin,
  makeAdultChallenge,
  MAX_CHILDREN,
  migrateLegacyProfile,
  removeChild,
  setActiveChild,
  suggestAvatar,
  updateChild,
  validateChildInput,
  verifyPin,
} from './family-logic';

const YEAR = 2026;
const kid = (name: string, overrides: Partial<ChildInput> = {}): ChildInput => ({
  name,
  avatar: '🦊',
  birthMonth: 5,
  birthYear: 2019,
  ...overrides,
});

function familyWith(names: string[]): FamilyState {
  let family = createEmptyFamily();
  names.forEach((name, index) => {
    const result = addChild(family, kid(name), { id: `c${index}`, createdAt: index, currentYear: YEAR });
    assert.ok(result.family, result.error ?? '');
    family = result.family;
  });
  return family;
}

describe('parent PIN', () => {
  it('accepts exactly four digits', () => {
    assert.equal(isValidPin('1234'), true);
    for (const bad of ['123', '12345', 'abcd', '12 4', '']) {
      assert.equal(isValidPin(bad), false, bad);
    }
  });

  it('stores a salted hash, never the PIN itself, and verifies only the right PIN', () => {
    const parent = createParentPin('4821', 'salt-a');
    assert.equal(hasParentPin(parent), true);
    assert.ok(!JSON.stringify(parent).includes('4821'));
    assert.equal(verifyPin(parent, '4821'), true);
    assert.equal(verifyPin(parent, '4822'), false);
  });

  it('uses the salt, so the same PIN hashes differently per device', () => {
    assert.notEqual(createParentPin('1111', 'salt-a').pinHash, createParentPin('1111', 'salt-b').pinHash);
  });

  it('never verifies when no PIN has been set', () => {
    assert.equal(verifyPin(createEmptyFamily().parent, '0000'), false);
  });

  it('refuses to create an invalid PIN', () => {
    assert.throws(() => createParentPin('12', 'salt'));
  });
});

describe('makeAdultChallenge', () => {
  it('produces a multi-step question whose answer matches', () => {
    let seed = 0.1;
    const random = () => (seed = (seed * 9301 + 0.49297) % 1);
    for (let i = 0; i < 20; i++) {
      const { question, answer } = makeAdultChallenge(random);
      const [, a, b, c] = question.match(/^\((\d+) × (\d+)\) \+ (\d+)$/)!.map(Number);
      assert.equal(answer, a * b + c);
      assert.ok(a >= 6 && b >= 6 && c >= 11, question);
    }
  });
});

describe('getAge', () => {
  it('counts whole years, with the birthday counted from the start of the birth month', () => {
    assert.equal(getAge(5, 2019, { year: 2026, month: 4 }), 6);
    assert.equal(getAge(5, 2019, { year: 2026, month: 5 }), 7);
    assert.equal(getAge(5, 2019, { year: 2026, month: 12 }), 7);
  });

  it('is null when the birth month or year is unknown (migrated profile)', () => {
    assert.equal(getAge(null, 2019, { year: 2026, month: 1 }), null);
    assert.equal(getAge(3, null, { year: 2026, month: 1 }), null);
  });
});

describe('addChild', () => {
  it('adds a child, trims the name, and makes the first child active', () => {
    const result = addChild(createEmptyFamily(), kid('  Hoots '), { id: 'c0', createdAt: 1, currentYear: YEAR });
    assert.ok(result.family);
    assert.equal(result.family.children[0].name, 'Hoots');
    assert.equal(result.family.activeChildId, 'c0');
  });

  it('keeps the current active child when adding a sibling', () => {
    assert.equal(familyWith(['A', 'B']).activeChildId, 'c0');
  });

  it(`refuses a child beyond MAX_CHILDREN (${MAX_CHILDREN})`, () => {
    const full = familyWith(Array.from({ length: MAX_CHILDREN }, (_, i) => `Kid${i}`));
    const result = addChild(full, kid('One More'), { id: 'x', createdAt: 0, currentYear: YEAR });
    assert.equal(result.family, null);
    assert.match(result.error!, /up to 6/);
  });

  it('validates name, birth month, and birth year', () => {
    const meta = { id: 'x', createdAt: 0, currentYear: YEAR };
    assert.match(addChild(createEmptyFamily(), kid('   '), meta).error!, /name/);
    assert.match(addChild(createEmptyFamily(), kid('A', { birthMonth: 13 }), meta).error!, /month/);
    assert.match(addChild(createEmptyFamily(), kid('A', { birthYear: YEAR }), meta).error!, /year/);
    assert.match(addChild(createEmptyFamily(), kid('A', { birthYear: 1990 }), meta).error!, /year/);
  });
});

describe('getChildFormStatus', () => {
  it('is not ready, and asks for both, when name and month are empty', () => {
    assert.deepEqual(getChildFormStatus({ name: '', birthMonth: null }), {
      ready: false,
      missing: ['name', 'birthMonth'],
      hint: 'Add a name and birth month to continue.',
    });
  });

  it('treats a name of only spaces as missing', () => {
    assert.deepEqual(getChildFormStatus({ name: '   ', birthMonth: 4 }).missing, ['name']);
  });

  it('asks for just the name or just the month when one is filled in', () => {
    assert.equal(getChildFormStatus({ name: '', birthMonth: 4 }).hint, 'Add a name to continue.');
    assert.equal(getChildFormStatus({ name: 'Ava', birthMonth: null }).hint, 'Choose a birth month to continue.');
  });

  it('is ready with no hint when name and month are valid', () => {
    assert.deepEqual(getChildFormStatus({ name: ' Ava ', birthMonth: 12 }), { ready: true, missing: [], hint: null });
  });

  it('asks for a shorter name when the name is too long, not for a name', () => {
    assert.equal(getChildFormStatus({ name: 'x'.repeat(30), birthMonth: 2 }).hint, 'Use a shorter name (24 letters or fewer).');
    assert.equal(
      getChildFormStatus({ name: 'x'.repeat(30), birthMonth: null }).hint,
      'Use a shorter name (24 letters or fewer) and choose a birth month.',
    );
  });

  it('rejects an out-of-range month or an over-long name', () => {
    assert.deepEqual(getChildFormStatus({ name: 'Ava', birthMonth: 13 }).missing, ['birthMonth']);
    assert.deepEqual(getChildFormStatus({ name: 'x'.repeat(25), birthMonth: 1 }).missing, ['name']);
  });

  it('agrees with validateChildInput on what is ready', () => {
    const year = 2026;
    for (const input of [
      { name: '', birthMonth: 3 },
      { name: 'Max', birthMonth: 3 },
      { name: 'Max', birthMonth: 0 },
    ]) {
      const ready = getChildFormStatus(input).ready;
      const valid = validateChildInput({ ...input, avatar: '🐝', birthYear: year - 6 }, year) === null;
      assert.equal(ready, valid, JSON.stringify(input));
    }
  });
});

describe('duplicate names', () => {
  const meta = (id: string) => ({ id, createdAt: 0, currentYear: 2026 });
  const input = (name: string): ChildInput => ({ name, avatar: '🐝', birthMonth: 3, birthYear: 2019 });
  const withAva = () => {
    const result = addChild(createEmptyFamily(), input('Ava'), meta('a'));
    assert.ok(result.family);
    return result.family;
  };

  it('rejects adding a second child with the same name, ignoring case and spaces', () => {
    const result = addChild(withAva(), input('  ava '), meta('b'));
    assert.equal(result.family, null);
    assert.equal(result.error, "There's already a child called Ava. Try a nickname!");
  });

  it('lets a child keep their own name when edited, but not take a sibling\'s', () => {
    const two = addChild(withAva(), input('Ben'), meta('b')).family;
    assert.ok(two);
    assert.equal(updateChild(two, 'a', input('Ava'), 2026).error, null);
    assert.equal(updateChild(two, 'b', input('AVA'), 2026).error, "There's already a child called Ava. Try a nickname!");
  });

  it('treats names that differ only in spacing as the same', () => {
    const roseFamily = addChild(createEmptyFamily(), input('Ava Rose'), meta('a')).family;
    assert.ok(roseFamily);
    assert.notEqual(addChild(roseFamily, input('ava   rose'), meta('b')).error, null);
  });

  it('still lets a family with an older same-name pair edit them without renaming', () => {
    const twins: FamilyState = {
      ...createEmptyFamily(),
      children: [
        { id: 'a', name: 'Sam', avatar: '🐝', birthMonth: 3, birthYear: 2019, createdAt: 0 },
        { id: 'b', name: 'Sam', avatar: '🦊', birthMonth: 3, birthYear: 2019, createdAt: 0 },
      ],
      activeChildId: 'a',
    };
    assert.equal(updateChild(twins, 'b', { ...input('Sam'), avatar: '🐸' }, 2026).error, null);
  });

  it('reports the name clash without touching other validation', () => {
    assert.equal(duplicateNameError([], 'Ava'), null);
    assert.equal(addChild(withAva(), input(''), meta('b')).error, 'Please enter a name.');
  });
});

describe('canAddChild', () => {
  it('allows adding until the family has MAX_CHILDREN', () => {
    const child = (id: string) => ({ id, name: id, avatar: '🐝', birthMonth: 1, birthYear: 2019, createdAt: 0 });
    assert.equal(canAddChild({ children: [] }), true);
    assert.equal(canAddChild({ children: Array.from({ length: MAX_CHILDREN - 1 }, (_, i) => child(`c${i}`)) }), true);
    assert.equal(canAddChild({ children: Array.from({ length: MAX_CHILDREN }, (_, i) => child(`c${i}`)) }), false);
  });
});

describe('updateChild', () => {
  it('changes only the named child', () => {
    const result = updateChild(familyWith(['A', 'B']), 'c1', kid('Bea', { avatar: '🐸', birthMonth: 9 }), YEAR);
    assert.ok(result.family);
    assert.equal(result.family.children[0].name, 'A');
    assert.deepEqual(
      { name: result.family.children[1].name, avatar: result.family.children[1].avatar, month: result.family.children[1].birthMonth },
      { name: 'Bea', avatar: '🐸', month: 9 },
    );
  });

  it('reports an unknown child id', () => {
    assert.match(updateChild(familyWith(['A']), 'nope', kid('A'), YEAR).error!, /could not be found/);
  });
});

describe('removeChild', () => {
  it('removes a child and moves "active" to the first remaining child if needed', () => {
    const result = removeChild(familyWith(['A', 'B', 'C']), 'c0');
    assert.ok(result.family);
    assert.deepEqual(result.family.children.map((c) => c.id), ['c1', 'c2']);
    assert.equal(result.family.activeChildId, 'c1');
  });

  it('keeps the active child when someone else is removed', () => {
    const result = removeChild(familyWith(['A', 'B']), 'c1');
    assert.equal(result.family!.activeChildId, 'c0');
  });

  it('refuses to remove the only child', () => {
    const result = removeChild(familyWith(['A']), 'c0');
    assert.equal(result.family, null);
    assert.match(result.error!, /at least one child/);
  });
});

describe('active child', () => {
  it('switches to a known child and ignores an unknown id', () => {
    const family = familyWith(['A', 'B']);
    assert.equal(getActiveChild(setActiveChild(family, 'c1'))!.name, 'B');
    assert.equal(setActiveChild(family, 'nope').activeChildId, 'c0');
  });
});

describe('suggestAvatar', () => {
  const options = ['🐧', '🐺', '🦊'];

  it('picks the first avatar no sibling is using', () => {
    assert.equal(suggestAvatar([], options), '🐧');
    assert.equal(suggestAvatar([{ avatar: '🐧' }], options), '🐺');
    assert.equal(suggestAvatar([{ avatar: '🐧' }, { avatar: '🐺' }], options), '🦊');
  });

  it('falls back to the first avatar when all are taken', () => {
    assert.equal(suggestAvatar(options.map((avatar) => ({ avatar })), options), '🐧');
  });
});

describe('getLaunchRoute', () => {
  it('opens setup with no children, Home with one, and "Who\'s playing?" with two or more', () => {
    assert.equal(getLaunchRoute(createEmptyFamily()), '/parent-setup');
    assert.equal(getLaunchRoute(familyWith(['A'])), '/home');
    assert.equal(getLaunchRoute(familyWith(['A', 'B'])), '/whos-playing');
  });
});

describe('getGateDestination', () => {
  it('forwards to known parent-only screens, with or without a query string', () => {
    assert.equal(getGateDestination('/parent'), '/parent');
    assert.equal(getGateDestination('/children'), '/children');
    assert.equal(getGateDestination('/child-edit?id=c1'), '/child-edit?id=c1');
    assert.equal(getGateDestination('/unlock'), '/unlock'); // Epic 36's Family unlock
  });

  it('falls back to Parent View for anything missing, unknown, or crafted', () => {
    for (const bad of [undefined, '', '/home', '/play', 'https://example.com', '//evil.example', '/parentX', '/children-evil']) {
      assert.equal(getGateDestination(bad), '/parent', String(bad));
    }
  });
});

describe('migrateLegacyProfile', () => {
  it('turns the old single profile into the first, active child, keeping its id and leaving no PIN set', () => {
    const family = migrateLegacyProfile({ id: 'player-1', name: 'Hoots', avatar: '🦉' }, 5);
    assert.equal(family.children.length, 1);
    assert.deepEqual(family.children[0], {
      id: 'player-1',
      name: 'Hoots',
      avatar: '🦉',
      birthMonth: null,
      birthYear: null,
      createdAt: 5,
    });
    assert.equal(family.activeChildId, 'player-1');
    assert.equal(hasParentPin(family.parent), false);
    assert.equal(getLaunchRoute(family), '/home');
  });
});
