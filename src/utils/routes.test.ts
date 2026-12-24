import test from 'node:test';
import assert from 'node:assert/strict';
import { GUIDE_ARTICLES } from '../data/guides';
import { resolveAppRoute } from './routes';

test('resolves root and static info routes with or without trailing slashes', () => {
  assert.equal(resolveAppRoute('/'), '/');
  assert.equal(resolveAppRoute(''), '/');
  assert.equal(resolveAppRoute('/guides'), '/guides');
  assert.equal(resolveAppRoute('/guides/'), '/guides');
  assert.equal(resolveAppRoute('/about'), '/about');
  assert.equal(resolveAppRoute('/privacy-policy/'), '/privacy-policy');
  assert.equal(resolveAppRoute('/terms-of-service'), '/terms-of-service');
  assert.equal(resolveAppRoute('/contact'), '/contact');
});

test('resolves all valid guide article slugs', () => {
  for (const article of GUIDE_ARTICLES) {
    assert.equal(resolveAppRoute(`/guides/${article.slug}`), `/guides/${article.slug}`);
  }
});

test('resolves unknown paths and invalid guide slugs to /404', () => {
  assert.equal(resolveAppRoute('/random-nonexistent-page'), '/404');
  assert.equal(resolveAppRoute('/about/extra'), '/404');
  assert.equal(resolveAppRoute('/guides/does-not-exist'), '/404');
  assert.equal(resolveAppRoute('/guides/how-to-create-a-professional-invoice/extra'), '/404');
});
