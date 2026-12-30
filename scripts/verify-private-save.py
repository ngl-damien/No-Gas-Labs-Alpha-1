"""Exercise private save status and recovery in a real Chromium session."""
import argparse
import json

from playwright.sync_api import expect, sync_playwright


WORLD = "ngl.common-ground.v2"
STORAGE_FAULTS = """
(() => {
  const { getItem, setItem } = Storage.prototype;
  const world = 'ngl.common-ground.v2';
  window.privateSaveFault = null;
  Storage.prototype.getItem = function(key) {
    if (key === world && window.privateSaveFault === 'read') {
      throw new DOMException('Storage denied', 'SecurityError');
    }
    return getItem.call(this, key);
  };
  Storage.prototype.setItem = function(key, value) {
    if (key === world && window.privateSaveFault === 'write') {
      throw new DOMException('Storage quota reached', 'QuotaExceededError');
    }
    return setItem.call(this, key, value);
  };
})();
"""


def enter(page, url):
    page.goto(url)
    page.wait_for_function(
        "() => typeof document.querySelector('#start-private')?.onclick === 'function'"
    )
    page.locator("#start-private").click()
    expect(page.locator("#mode-label")).to_contain_text("Private world")


def import_world(page, envelope):
    if not page.locator("#import-world").is_visible():
        page.locator("#journal-button").click()
    page.locator("#import-world").set_input_files({
        "name": "world.json",
        "mimeType": "application/json",
        "buffer": json.dumps(envelope).encode(),
    })


def export_world(page):
    with page.expect_download() as downloaded:
        page.locator("#export-world").click()
    return json.loads(downloaded.value.path().read_text())


def exercise(browser, url, width):
    with browser.new_context(
        viewport={"width": width, "height": 844}, has_touch=True, is_mobile=True
    ) as context:
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.add_init_script(STORAGE_FAULTS)
        enter(page, url)
        label = page.locator("#mode-label")
        status = page.locator("#private-save-status")
        expect(label).to_contain_text("not saved yet")
        page.locator("#journal-button").click()
        expect(status).to_contain_text("No world save yet")
        envelope = export_world(page)

        page.evaluate("window.privateSaveFault = 'write'")
        import_world(page, envelope)
        expect(label).to_contain_text("last change not saved")
        expect(status).to_contain_text("the last change was not saved")
        assert page.evaluate("(key) => localStorage.getItem(key)", WORLD) is None

        page.evaluate("window.privateSaveFault = null")
        import_world(page, envelope)
        expect(label).to_contain_text("saved on this device")
        saved = page.evaluate("(key) => localStorage.getItem(key)", WORLD)
        assert saved and json.loads(saved)["id"] == envelope["world"]["id"]
        enter(page, url)
        expect(label).to_contain_text("saved on this device")
        assert page.evaluate("(key) => localStorage.getItem(key)", WORLD) == saved

        page.locator("#make-button").click()
        title = f"Mobile save receipt {width}"
        page.locator("#command-input").fill(title)
        page.locator("#recipe-select").select_option("comic")
        if page.locator("#creation-title").count():
            page.locator("#creation-title").fill(title)
        page.locator("#draft-button").click()
        page.locator("#publish-button").click()
        expect(page.locator("#creation-count")).to_have_text("1")
        expect(page.locator("#xp-count")).to_have_text("100")
        saved = page.evaluate("(key) => localStorage.getItem(key)", WORLD)
        enter(page, url)
        expect(page.locator("#xp-count")).to_have_text("100")
        expect(page.locator("#creation-count")).to_have_text("1")
        assert page.evaluate("(key) => localStorage.getItem(key)", WORLD) == saved

        page.evaluate("""({key,saved,position}) => {
            localStorage.setItem(key + '.backup', JSON.stringify({
              schema: 'ngl.private-backup.v1', world: JSON.parse(saved), playerPosition: position
            }));
            localStorage.setItem(key, 'unreadable');
        }""", {"key": WORLD, "saved": saved, "position": envelope["playerPosition"]})
        page.add_init_script("window.addEventListener('DOMContentLoaded', () => { window.privateSaveFault = 'write'; });")
        enter(page, url)
        expect(label).to_contain_text("backup open, not saved")
        expect(page.locator("#toast")).to_contain_text("could not save it")
        assert page.evaluate("(key) => localStorage.getItem(key)", WORLD) == "unreadable"
        page.locator("#journal-button").click()
        expect(status).to_contain_text("opened from backup")
        exported = export_world(page)
        assert exported["world"] == json.loads(saved)
        assert exported["world"]["creations"][0]["title"] == title
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert not errors, errors

    with browser.new_context(viewport={"width": width, "height": 844}) as context:
        page = context.new_page()
        page.add_init_script(STORAGE_FAULTS.replace("privateSaveFault = null", "privateSaveFault = 'read'"))
        enter(page, url)
        expect(page.locator("#mode-label")).to_contain_text("storage unavailable")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", required=True, help="Local Alpha-1 server URL")
    parser.add_argument("--chromium-executable")
    args = parser.parse_args()
    with sync_playwright() as playwright:
        with playwright.chromium.launch(executable_path=args.chromium_executable) as browser:
            for width in (320, 390):
                exercise(browser, args.url, width)
                print(f"{width}px: empty / failed write / retry / publish + reload / backup export / denied read passed")


if __name__ == "__main__":
    main()
