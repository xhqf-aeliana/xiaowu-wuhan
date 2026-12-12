"""Run the mobile reception smoke test on a built file or an HTTPS deployment.

Install Playwright with pip, then run python -m playwright install chromium.
Use --browser PATH to use an existing Chromium-based browser executable.
"""
import argparse
from pathlib import Path
import re
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


def run(page, url, revision):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    document = page.goto(url, wait_until="domcontentloaded", timeout=40000)
    if revision:
        assert document and document.ok, "Expected a successful HTTP deployment"
        deploy = page.locator('meta[name="xiaowu-revision"]').get_attribute("content")
        assert deploy and deploy.startswith(revision), f"Production revision {deploy!r}, expected {revision}"
        assert len(document.body()) < 330_000, "Hosted homepage exceeded its HTML size budget"
        print("Deployment:", deploy, "| HTML:", len(document.body()), "bytes")

    form = page.locator("#chat-form")
    entry = form.locator("textarea")
    answers = page.locator(".chat-answer")

    def answer(pattern):
        last = answers.last
        expect(last).to_contain_text(re.compile(pattern), timeout=12000)
        expect(last).not_to_contain_text("单文件可查看")
        return last

    def ask(question, pattern):
        entry.fill(question)
        page.locator("#btn-send-msg").click()
        return answer(pattern)

    def chip(turn, label):
        return turn.get_by_role("group", name="接着问").get_by_role("button", name=label, exact=True)

    ask("你好", "我是小武")
    who = ask("你是谁啊", "武汉城市接待员")
    chip(who, "武汉有什么好玩的？").press("Enter")
    ideas = answer("第一次逛武汉")
    expect(ideas).to_be_focused()
    expect(ideas.locator(".chat-place-link")).to_have_count(3)
    chip(ideas, "第二个怎么去？").tap()
    directions = answer("梨园站")
    expect(directions.locator("h3")).to_contain_text("东湖听涛")
    expect(entry).not_to_be_focused()

    ask("武汉有什么好玩的", "第一次逛武汉")
    ambiguous = ask("门票多少钱", "你问的是哪一处")
    chip(ambiguous, "黄鹤楼公园").tap()
    answer("日游成人票")
    ask("湖北省博物馆周一开放吗", "周一闭馆")

    plan = ask("安排武汉两天行程，带长辈去东湖，2027-01-04", "2027-01-04 周一")
    plan_turn = plan.locator("..").get_attribute("data-turn")
    original = page.locator(f'.chat-turn[data-turn="{plan_turn}"] .chat-answer')
    expect(plan).to_contain_text("2027-01-05")
    chip(plan, "改成半天").tap()
    changed = answer("已调整：武汉半日路书")
    expect(changed).to_contain_text("2027-01-04 周一")
    expect(changed).not_to_contain_text("2027-01-05")

    original.get_by_role("button", name="复制这份路书").tap()
    copied = page.evaluate("window.__smokeClipboard")
    assert "2027-01-05" in copied and "收藏地点" not in copied
    if urlsplit(url).scheme == "https":
        assert urlsplit(url).netloc in copied and "#map?" in copied
    changed.get_by_role("button", name="复制这份路书").tap()
    copied = page.evaluate("window.__smokeClipboard")
    assert "武汉半日路书" in copied and "2027-01-05" not in copied

    original.get_by_text("第 2 天站点").tap()
    page.wait_for_url(re.compile(r"#map\?(?:stops|place)="))
    page.locator("#scenic-return-chat").tap()
    expect(changed).to_be_visible(timeout=12000)
    page.locator("#reset-chat").click()
    expect(answers).to_have_count(0)
    expect(page.locator("#chat-prompts")).to_be_visible()
    assert not errors, errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", help="HTTPS site to test; default is local dist/index.html")
    parser.add_argument("--browser", help="Optional Chromium or Edge executable path")
    parser.add_argument("--expect-revision", help="Required deploy revision or prefix; also checks HTML size")
    args = parser.parse_args()
    if args.url and urlsplit(args.url).scheme not in ("http", "https"):
        parser.error("--url must be HTTP(S)")
    if args.expect_revision and (not args.url or not re.fullmatch(r"[0-9a-fA-F]{7,40}", args.expect_revision)):
        parser.error("--expect-revision requires --url and a 7-to-40 character Git SHA")
    page_file = Path(__file__).resolve().parents[1] / "dist" / "index.html"
    if not args.url and not page_file.is_file():
        parser.error("Build the guide first: python scripts/build.py")

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=args.browser)
        page = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        # Capture explicit copy actions without overwriting the person running the test's clipboard.
        page.add_init_script(
            "Object.defineProperty(navigator, 'clipboard', {"
            "  value: {writeText: async text => { window.__smokeClipboard = text; }}"
            "});"
        )
        run(page, args.url or page_file.as_uri(), (args.expect_revision or "").lower())
        browser.close()
    print("PASS: mobile chat, contextual follow-ups, itinerary edits, copy, map and reset")


if __name__ == "__main__":
    main()
