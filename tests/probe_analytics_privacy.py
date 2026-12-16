"""Opt-in GA privacy release gate; all collection requests are blocked before transmission."""
import os
import unittest
from urllib.parse import unquote
from playwright.sync_api import sync_playwright

BASE = 'http://localhost:3210'
MARKERS = ['NAME_SENTINEL', 'COMPANY_SENTINEL', 'private@example.invalid', '5551239876', 'MESSAGE_SENTINEL']

class EnabledAnalyticsPrivacyProbe(unittest.TestCase):
    def test_direct_query_never_reaches_external_requests(self):
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=os.environ.get('TEST_CHROME', r'C:\Program Files\Google\Chrome\Application\chrome.exe'), headless=True)
            context = browser.new_context()
            captures = []
            def guard(route):
                req = route.request
                if req.url.startswith(BASE): return route.continue_()
                data = unquote(unquote(req.url + ' ' + (req.post_data or '') + ' ' + str(req.headers)))
                captures.append(data)
                # The tag script itself contains no synthetic data. Block it if that changes.
                if req.url.startswith('https://www.googletagmanager.com/gtag/js') and not any(m in data for m in MARKERS):
                    return route.continue_()
                return route.abort()
            context.route('**/*', guard)
            page = context.new_page()
            page.goto(BASE + '/start-a-project?productName=NAME_SENTINEL&email=private%40example.invalid&phone=5551239876&company=COMPANY_SENTINEL&message=MESSAGE_SENTINEL', wait_until='domcontentloaded')
            page.wait_for_timeout(10000)
            self.assertTrue(any('/g/collect' in req for req in captures), 'No collection request observed; result is inconclusive')
            self.assertFalse(any(marker in req for req in captures for marker in MARKERS), 'Synthetic marker appeared in an intercepted third-party request')
            browser.close()

if __name__ == '__main__': unittest.main(verbosity=2)
