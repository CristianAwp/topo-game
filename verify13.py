from playwright.sync_api import Page, expect, sync_playwright
import time

def test_topo_game(page: Page):
    page.on("console", lambda msg: print(f"Browser console: {msg.text}"))
    page.goto("http://localhost:5173/")
    
    page.wait_for_selector("canvas")
    
    page.click("#instructions")
    time.sleep(1) 
    
    # Select Theodolite
    page.keyboard.press("4")
    time.sleep(0.5)

    # Place
    page.mouse.click(0, 0)
    time.sleep(1)

    # Interact
    page.mouse.move(0, -200) # look up a bit
    time.sleep(0.5)
    page.keyboard.press("e")
    time.sleep(1)

if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        page.set_viewport_size({"width": 1280, "height": 720})
        try:
            test_topo_game(page)
        finally:
            browser.close()
