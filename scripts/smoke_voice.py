"""Check automatic Mandarin replies and manual replay at a mobile viewport."""
import argparse
import json
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

def run(page, url, live, revision):
    # Disable system TTS, but run the real on-device Mandarin engine and Web Audio.
    page.add_init_script("""
    window.spokenReplies = [];
    Object.defineProperty(window, "DecompressionStream", { value: undefined });
    Object.defineProperty(window, "speechSynthesis", { value: undefined });
    Object.defineProperty(window, "SpeechSynthesisUtterance", { value: undefined });
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      const result = start.apply(this, args);
      const samples = this.buffer.getChannelData(0);
      window.spokenReplies.push({
        duration: this.buffer.duration,
        audible: samples.some(sample => Math.abs(sample) > 0.01),
        running: this.context.state === "running"
      });
      return result;
    };
    """)
    if not live:
        page.route("**/api/chat/health", lambda route: route.fulfill(
            json={"chat": True, "voice": False, "online": True}
        ))
        events = [{"type": "delta", "text": "可以先找个地方歇脚。"},
                  {"type": "done", "places": [], "voice": False}]
        page.route("**/api/chat", lambda route: route.fulfill(
            content_type="application/x-ndjson",
            body="".join(json.dumps(event, ensure_ascii=False) + "\n" for event in events)
        ))
    page.goto(url, wait_until="domcontentloaded")
    if revision:
        expect(page.locator('meta[name="xiaowu-revision"]')).to_have_attribute("content", revision)
    expect(page.locator("#chat-offline")).to_contain_text("在线问答")
    toggle = page.locator("#voice-auto")
    expect(toggle).to_have_attribute("aria-pressed", "true")
    expect(page.locator("#read-latest")).to_be_hidden()
    page.locator("#chat-input").fill("你好")
    page.locator("#btn-send-msg").click()
    greeting = page.locator(".chat-answer").last
    expect(greeting.locator(":scope > .chat-answer-audio:first-child [data-read-reply]")).to_be_visible()
    expect(page.locator("#read-latest")).to_be_visible()
    page.wait_for_function("window.spokenReplies.length > 0")
    page.evaluate("window.spokenReplies.length = 0")

    def ask(question):
        page.locator("#chat-input").fill(question)
        with page.expect_response(lambda r: r.url.endswith("/api/chat") and r.request.method == "POST",
                                  timeout=35000) as result:
            page.locator("#btn-send-msg").click()
        assert result.value.ok, result.value.status
        expect(page.locator("#btn-stop-chat")).to_be_hidden(timeout=16000)
        return page.locator(".chat-answer").last.locator("[data-read-reply]")

    first = ask("武汉有什么好玩的")
    expect(first).to_be_visible()
    page.wait_for_function("window.spokenReplies.length > 0")
    assert page.evaluate(
        "window.spokenReplies[0].running && window.spokenReplies[0].audible "
        "&& window.spokenReplies[0].duration > 0.5"
    )
    toggle.click()
    expect(toggle).to_have_attribute("aria-pressed", "false")
    page.evaluate("window.spokenReplies.length = 0")
    replay = ask("如果一直下雨，只保留一个室内选项呢？")
    expect(replay).to_be_visible()
    assert page.evaluate("window.spokenReplies.length") == 0
    page.locator("#read-latest").click()
    page.wait_for_function("window.spokenReplies.length > 0")
    expect(replay).to_have_attribute("aria-pressed", "true")
    replay.click()
    expect(replay).to_have_attribute("aria-pressed", "false")
    page.reload(wait_until="domcontentloaded")
    expect(toggle).to_have_attribute("aria-pressed", "false")
    print("PASS: greeting and live answer controls, audio without system speech or browser gzip, persistent preference")

def check_button_without_audio(page, url):
    page.add_init_script("""
    for (const key of ['speechSynthesis', 'SpeechSynthesisUtterance', 'AudioContext', 'webkitAudioContext']) {
      Object.defineProperty(window, key, { value: undefined });
    }
    """)
    page.goto(url, wait_until="domcontentloaded")
    page.locator("#chat-input").fill("你好")
    page.locator("#btn-send-msg").click()
    answer = page.locator(".chat-answer").last
    expect(answer.locator(":scope > .chat-answer-audio:first-child [data-read-reply]")).to_be_visible()
    latest = page.locator("#read-latest")
    expect(latest).to_be_visible()
    latest.click()
    expect(page.locator("#read-latest-status")).to_contain_text("不支持播放")
    print("PASS: manual controls and visible compatibility message without audio APIs")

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

        check_button_without_audio(browser.new_page(viewport={"width": 360, "height": 780}, is_mobile=True, has_touch=True), args.url)
