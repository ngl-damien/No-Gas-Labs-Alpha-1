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

test('Quest Board response-loss proxy forwards independently and resolves each Route exactly once', async () => {
  const source = await verifierSource();
  const resolverStart = source.indexOf('    def resolve_route_once(route, resolution):');
  const handlerStart = source.indexOf('    def lose_first_commons_response(route):');
  const retryStart = source.indexOf('    def capture_exact_retry(route):', handlerStart);
  assert.ok(resolverStart >= 0 && handlerStart > resolverStart && retryStart > handlerStart,
    'one shared route resolver and both route handlers must exist');
  const resolver = source.slice(resolverStart, handlerStart);
  const handler = source.slice(handlerStart, retryStart);

  assert.match(handler, /urllib\.request\.Request/, 'forward the committed action with an independent HTTP client');
  assert.match(handler, /urllib\.error\.HTTPError/, 'retain non-2xx response details');
  assert.doesNotMatch(handler, /page\.context\.request\.post/, 'do not re-enter Playwright routing from its route callback');
  assert.match(handler, /nonlocal deliberately_dropped_request/, 'track the one deliberately dropped request explicitly');
  assert.match(handler, /deliberately_dropped_request is not None/, 'later matching requests must continue rather than be dropped');
  assert.doesNotMatch(handler, /route\.(?:abort|continue_)\(/, 'route handlers must use the one-shot resolver');
  assert.equal([...resolver.matchAll(/route\.abort\('failed'\)/g)].length, 1, 'the resolver has one abort path');
  assert.equal([...resolver.matchAll(/route\.continue_\(\)/g)].length, 1, 'the resolver has one continue path');
  assert.match(resolver, /any\(route is resolved for resolved in resolved_routes\)/,
    'the same Route object cannot be resolved twice');
  assert.match(source, /assert len\(\{attempt\['routeId'\] for attempt in route_resolution_attempts\}\)/,
    'the hosted journey asserts unique per-Route resolution');
});

test('Quest Board same-request recovery returns the existing idempotent result', async () => {
  const source = await verifierSource();
  const start = source.indexOf('def run_commons_transport_loss_recovery');
  const end = source.indexOf('def open_source_analyst_workbench', start);
  assert.ok(start >= 0 && end > start, 'complete Commons response-loss journey must exist');
  const journey = source.slice(start, end);
  assert.match(journey, /page\.expect_response\(is_exact_retry_response/);
  assert.match(journey, /retry_response_payload\.get\('idempotentReplay'\) is True/);
  assert.match(journey, /retry_response_payload\.get\('result', \{\}\)\.get\('messageId'\) == message_id/);
  assert.match(journey, /assert retained_after_retry\['revision'\] == committed\['revision'\]/,
    'retry must not append a duplicate event');
  assert.match(journey, /assert retained_after_retry\['matches'\] == committed\['matches'\]/,
    'retry must preserve the original event and message identities');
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
  const end = source.indexOf('def open_source_analyst_workbench', start);
  assert.ok(start >= 0 && end > start, 'complete response-loss journey must exist');
  const journey = source.slice(start, end);

  assert.ok(journey.includes('context.new_cdp_session(page)'), 'capture browser frame identity independently');
  assert.ok(journey.includes('Runtime.exceptionThrown'), 'retain the actual exception execution context');
  assert.ok(journey.includes('artifact_frame_ids'), 'identify the exact artifact frame');
  assert.ok(journey.includes('frameParentId'), 'bind the expected exception to the page child frame');
  assert.ok(journey.includes("Service worker is disabled because the context is sandboxed and lacks the 'allow-same-origin' flag."),
    'recognize only the exact sandbox denial');
  assert.ok(journey.includes('unexpected_cdp_errors'), 'fail on errors outside the isolated artifact frame');
  assert.ok(journey.includes("artifact_sandbox_probe == {'origin': 'null', 'serviceWorkerAccess': 'SecurityError'}"),
    'prove the artifact remains opaque rather than weakening its sandbox');
  assert.ok(journey.includes("result['pageErrors'] = unexpected_page_errors"),
    'report unexpected page errors separately from retained sandbox-boundary events');
  assert.ok(!journey.includes('assert not errors,'), 'do not treat the expected sandbox denial as an unclassified app failure');
});
