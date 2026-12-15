"""Safe-mode browser checks. All third-party and inquiry requests are intercepted."""
import json
import os
import unittest
from urllib.parse import unquote
from playwright.sync_api import sync_playwright

BASE = 'http://localhost:3212'
MARKERS = ['NAME_SENTINEL', 'COMPANY_SENTINEL', 'private@example.invalid', '5551239876', 'MESSAGE_SENTINEL']

class SafeModeTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.p = sync_playwright().start()
        cls.browser = cls.p.chromium.launch(executable_path=os.environ.get('TEST_CHROME', r'C:\Program Files\Google\Chrome\Application\chrome.exe'), headless=True)

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.p.stop()

    def setUp(self):
        self.context = self.browser.new_context()
        self.page = self.context.new_page()
        self.external = []
        self.status = 200
        def guard(route):
            req = route.request
            if req.url.startswith(BASE + '/api/inquiries'):
                return route.fulfill(status=self.status, content_type='application/json', body=json.dumps({'success': self.status == 200}))
            if req.url.startswith(BASE):
                return route.continue_()
            self.external.append(unquote(unquote(req.url + ' ' + (req.post_data or '') + ' ' + str(req.headers))))
            return route.abort()
        self.context.route('**/*', guard)

    def tearDown(self):
        self.context.close()

    def check_no_tracking(self):
        self.page.wait_for_timeout(1000)
        self.assertFalse(any(any(host in req for host in ['googletagmanager.com', 'google-analytics.com', 'clarity.ms', 'google.com/g/collect']) for req in self.external))
        self.assertFalse(any(marker in req for marker in MARKERS for req in self.external))

    def test_direct_parameters_refresh_and_history(self):
        self.page.goto(BASE + '/start-a-project?productName=NAME_SENTINEL&email=private%40example.invalid&phone=5551239876&company=COMPANY_SENTINEL&message=MESSAGE_SENTINEL', wait_until='domcontentloaded')
        self.assertEqual(self.page.get_by_label('Product / Packaging Interest').input_value(), '')
        self.page.reload(wait_until='domcontentloaded')
        self.page.get_by_role('link', name='About', exact=True).first.click()
        self.page.wait_for_url('**/about')
        self.page.evaluate('history.back()')
        self.page.wait_for_url('**/start-a-project?**')
        self.page.evaluate('history.forward()')
        self.page.wait_for_url('**/about')
        self.check_no_tracking()

    def test_product_client_navigation_and_component_prefill(self):
        self.page.goto(BASE + '/products/ghk-cu-capsule-cream', wait_until='domcontentloaded')
        link = self.page.locator('a[href*="/start-a-project?"]').first
        href = link.get_attribute('href')
        self.assertIn('product=ghk-cu-capsule-cream', href)
        self.assertNotIn('productName=', href)
        self.assertNotIn('productCode=', href)
        link.click()
        self.page.wait_for_url('**/start-a-project?**')
        self.assertEqual(self.page.get_by_label('Product / System Name').input_value(), 'GHK-Cu Capsule Cream')
        self.page.reload(wait_until='domcontentloaded')
        self.assertEqual(self.page.get_by_label('Product / System Name').input_value(), 'GHK-Cu Capsule Cream')
        self.page.goto(BASE + '/components/vials', wait_until='domcontentloaded')
        self.page.locator('a[href*="component=vials"]').first.click()
        self.assertEqual(self.page.get_by_label('Product / Packaging Interest').input_value(), 'Vials')
        self.check_no_tracking()

    def test_three_inquiry_types_and_failure(self):
        for kind in ['start-project', 'samples', 'customize']:
            self.page.goto(BASE + '/start-a-project?product=pdrn-recovery-ampoule&inquiryType=' + kind, wait_until='domcontentloaded')
            self.page.wait_for_timeout(1000)  # Let React hydrate before synthetic typing.
            for label, value in [('Full Name', 'NAME_SENTINEL'), ('Company', 'COMPANY_SENTINEL'), ('Work Email', 'private@example.invalid'), ('Country / Region', 'Testland')]:
                self.page.get_by_label(label, exact=True).fill(value)
            self.page.get_by_label('Phone / WhatsApp').fill('5551239876')
            if kind == 'start-project':
                self.page.get_by_label('Business Area').select_option(label='Skincare')
                self.page.get_by_label('Message / Project Details').fill('MESSAGE_SENTINEL')
            else:
                self.page.get_by_label('Project Details' if kind == 'samples' else 'Notes').fill('MESSAGE_SENTINEL')
                if kind == 'customize': self.page.get_by_label('Formula', exact=True).check(force=True)
            self.page.locator('input[type="checkbox"]').last.check()
            self.page.locator('button[type="submit"]').click()
            self.page.get_by_text('Your inquiry has been received.', exact=False).wait_for(timeout=10000)
        self.status = 502
        self.page.goto(BASE + '/start-a-project', wait_until='domcontentloaded')
        self.page.wait_for_timeout(1000)
        for label, value in [('Full Name', 'NAME_SENTINEL'), ('Company', 'COMPANY_SENTINEL'), ('Work Email', 'private@example.invalid'), ('Country / Region', 'Testland')]:
            self.page.get_by_label(label, exact=True).fill(value)
        self.page.get_by_label('Business Area').select_option(label='Skincare')
        self.page.get_by_label('Message / Project Details').fill('MESSAGE_SENTINEL')
        self.page.locator('input[type="checkbox"]').last.check()
        self.page.locator('button[type="submit"]').click()
        self.page.locator('form p[role=alert]').wait_for(timeout=10000)
        self.check_no_tracking()

if __name__ == '__main__': unittest.main(verbosity=2)
