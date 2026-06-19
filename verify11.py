from playwright.sync_api import Page, expect, sync_playwright
import time

def test_topo_game(page: Page):
    page.goto("http://localhost:5173/")
    
    page.wait_for_selector("canvas")
    
    page.click("#instructions")
    time.sleep(1) 
    
    # Select Nail
    page.keyboard.press("1")
    time.sleep(0.5)

    # Place nail
    page.mouse.click(0, 0)
    time.sleep(1)

    # Select Nivela
    page.keyboard.press("5")
    time.sleep(0.5)

    # Place nivela nearby
    page.mouse.click(0, 0)
    time.sleep(1)

    # Select Mira
    page.keyboard.press("6")
    time.sleep(0.5)
    page.mouse.move(0, -100)
    page.mouse.click(0, 0)
    time.sleep(1)

    page.screenshot(path="/home/jules/verification/mira_nivela.png")

if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        page.set_viewport_size({"width": 1280, "height": 720})
        try:
            test_topo_game(page)
        finally:
            browser.close()
