"""Verify that public Mandarin navigation plays the original Dylan clip."""
import argparse
import hashlib
import json
from pathlib import Path
from playwright.sync_api import expect, sync_playwright


def run(page, url, live, revision):
    # A capable system synthesizer is deliberately installed to catch unwanted fallbacks.
    page.add_init_script("""
    window.systemSpeeches = 0;
    Object.defineProperty(window, "SpeechSynthesisUtterance", { value: class {} });
    Object.defineProperty(window, "speechSynthesis", { value: {
      getVoices: () => [], cancel: () => {}, speak: () => { window.systemSpeeches++; }
    }});
    window.guidePlayed = [];
    document.addEventListener('playing', event => {
      if (event.target instanceof HTMLAudioElement) window.guidePlayed.push(event.target.currentSrc);
    }, true);
    const audio = window.Audio;
    window.Audio = function (...args) {
      const player = new audio(...args);
      player.addEventListener('playing', () => window.guidePlayed.push(player.currentSrc));
      return player;
    };
    """)
    if not live:
        page.route("**/api/chat/health", lambda route: route.fulfill(
            json={"chat": True, "voice": False, "online": True}
        ))
        events = [{"type": "delta", "text": "可以先考虑能坐下来休息的地方。"},
                  {"type": "done", "places": [], "voice": False}]
        page.route("**/api/chat", lambda route: route.fulfill(
            content_type="application/x-ndjson",
            body="".join(json.dumps(event, ensure_ascii=False) + "\n" for event in events)
        ))

    page.goto(url, wait_until="domcontentloaded")
    if revision:
        expect(page.locator('meta[name="xiaowu-revision"]')).to_have_attribute("content", revision)
    expect(page.locator("#chat-offline")).to_contain_text("在线问答")

    def submit(text):
        page.locator("#chat-input").fill(text)
        page.locator("#btn-send-msg").click()

    submit("武汉有什么好玩的")
    expect(page.locator(".chat-answer").last.locator(":scope > .chat-answer-audio [data-read-reply]")).to_be_visible()
    page.wait_for_function("window.guidePlayed.some(src => src.endsWith('/audio/wuhan.mp3'))")
    source = page.evaluate("window.guidePlayed.find(src => src.endsWith('/audio/wuhan.mp3'))")
    expected = Path(__file__).resolve().parents[1] / "assets/audio/wuhan.mp3"
    response = page.request.get(source)
    assert response.ok and hashlib.sha256(response.body()).digest() == hashlib.sha256(expected.read_bytes()).digest()
    page.locator("#read-latest").click()
    expect(page.locator("#read-latest")).to_have_attribute("aria-pressed", "false")

    with page.expect_response(lambda r: r.url.endswith("/api/chat") and r.request.method == "POST",
                              timeout=35000) as live_response:
        submit("拖着行李下火车，想带小朋友少走路找个地方歇脚，有什么建议？")
    assert live_response.value.ok
    expect(page.locator("#read-latest")).to_be_visible(timeout=20000)
    page.locator("#read-latest").click()
    expect(page.locator("#read-latest-status")).to_contain_text("没有小武原声")
    assert page.evaluate("window.systemSpeeches") == 0
    print("PASS: original Dylan file autoplay, visible replay, no substitute voice on live text")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", required=True)
    parser.add_argument("--browser", type=Path)
    parser.add_argument("--live", action="store_true")
    parser.add_argument("--revision")
    args = parser.parse_args()
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=args.browser)
        page = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        run(page, args.url, args.live, args.revision)
