import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

async function verifierSource() {
  return readFile(new URL('../scripts/verify-quest-board.py', import.meta.url), 'utf8');
}

test('Quest Board transport-loss wait uses Playwright keyword-only arg', async () => {
  const source = await verifierSource();
  const journeyStart = source.indexOf('def run_commons_transport_loss_recovery');
  assert.notEqual(journeyStart, -1, 'transport-loss recovery journey must exist');

  const callStart = source.indexOf('page.wait_for_function("""expected => {', journeyStart);
  assert.notEqual(callStart, -1, 'pending-action wait must exist');
  const callEnd = source.indexOf('page.unroute(route_pattern, lose_first_commons_response)', callStart);
  assert.notEqual(callEnd, -1, 'pending-action wait must end before route cleanup');

  const call = source.slice(callStart, callEnd);
  assert.match(call, /arg\s*=\s*message_text/, 'Playwright expects the function argument as the keyword-only arg parameter');
  assert.doesNotMatch(call, /""",\s*message_text\s*,/, 'do not pass the wait argument positionally');
});

test('Quest Board response-loss proxy forwards outside Playwright and aborts once', async () => {
  const source = await verifierSource();
  const start = source.indexOf('    def lose_first_commons_response(route):');
  const end = source.indexOf('    def capture_exact_retry(route):', start);
  assert.ok(start >= 0 && end > start, 'response-loss route handler must exist');
  const handler = source.slice(start, end);

  assert.match(handler, /urllib\.request\.Request/, 'forward the committed action with an independent HTTP client');
  assert.match(handler, /urllib\.error\.HTTPError/, 'retain non-2xx response details');
  assert.doesNotMatch(handler, /page\.context\.request\.post/, 'do not re-enter Playwright routing from its route callback');
  assert.equal([...handler.matchAll(/route\.abort\('failed'\)/g)].length, 1, 'the original route may be aborted only once');
});

test('Quest Board response-loss proxy captures the real page origin after navigation', async () => {
  const source = await verifierSource();
  const journeyStart = source.indexOf('def run_commons_transport_loss_recovery');
  assert.notEqual(journeyStart, -1, 'transport-loss recovery journey must exist');

  const journey = source.slice(journeyStart);
  const navigation = journey.indexOf("page.goto(url, wait_until='networkidle')");
  const originCapture = journey.indexOf("origin = page.evaluate('location.origin')");
  assert.ok(navigation >= 0, 'recovery journey must navigate before sending requests');
  assert.ok(originCapture > navigation,
    'do not capture location.origin from about:blank; the forwarded POST must use the loaded app origin');
});

test('Quest Board response-loss journey classifies only the exact opaque artifact-frame sandbox denial', async () => {
  const source = await verifierSource();
  const start = source.indexOf('def run_commons_transport_loss_recovery');
  const end = source.indexOf('\\ndef open_source_analyst_workbench', start);
  assert.ok(start >= 0 && end > start, 'complete response-loss journey must exist');
  const journey = source.slice(start, end);

  assert.match(journey, /new_cdp_session\\(page\\)/, 'capture browser frame identity independently');
  assert.match(journey, /Runtime\\.exceptionThrown/, 'retain the actual exception execution context');
  assert.match(journey, /artifact_frame_ids/, 'identify the exact artifact frame');
  assert.match(journey, /frameParentId/, 'bind the expected exception to the page child frame');
  assert.match(journey, /allow-same-origin/, 'recognize only the exact sandbox denial');
  assert.match(journey, /unexpected_cdp_errors/, 'fail on errors outside the isolated artifact frame');
  assert.match(journey, /artifact_sandbox_probe == \\{'origin': 'null', 'serviceWorkerAccess': 'SecurityError'\\}/,
    'prove the artifact remains opaque rather than weakening its sandbox');
  assert.match(journey, /result\\['pageErrors'\\] = unexpected_page_errors/,
    'report unexpected page errors separately from retained sandbox-boundary events');
  assert.doesNotMatch(journey, /assert not errors,/, 'do not treat the expected sandbox denial as an unclassified app failure');
});
